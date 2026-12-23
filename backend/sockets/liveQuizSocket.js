const jwt = require('jsonwebtoken');
const LiveGame = require('../models/LiveGame');
const User = require('../models/User');

// Active server-side timers keyed by game PIN
const activeTimers = new Map();

const clearGameTimers = (pin) => {
  const timers = activeTimers.get(pin);
  if (timers) {
    if (timers.interval) clearInterval(timers.interval);
    if (timers.nextTimeout) clearTimeout(timers.nextTimeout);
    activeTimers.delete(pin);
  }
};

const roomName = (pin) => `live:${pin}`;

const sanitizeParticipants = (participants = []) =>
  participants.map((p) => ({
    participantKey: p.participantKey,
    displayName: p.displayName,
    isGuest: p.isGuest,
    score: p.score,
    correctCount: p.correctCount,
    streak: p.streak,
    connected: p.connected,
    answeredCurrent: false,
  }));

const verifyToken = async (token) => {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'quizify_fallback_secret');
    return await User.findById(decoded.id).select('-password');
  } catch (_) {
    return null;
  }
};

const setupLiveQuizSocket = (io) => {
  const startQuestion = async (pin, questionIndex) => {
    clearGameTimers(pin);

    const game = await LiveGame.findOne({ pin }).populate('quiz');
    if (!game || !game.quiz) return;

    const questions = game.quiz.questions || [];
    if (questionIndex >= questions.length) {
      return finishGame(pin);
    }

    const q = questions[questionIndex];
    const duration = Math.min(120, Math.max(5, Number(q.timeLimit || game.questionDuration || 20)));
    const now = new Date();
    const endsAt = new Date(now.getTime() + duration * 1000);

    game.status = 'question';
    game.currentQuestionIndex = questionIndex;
    game.questionStartedAt = now;
    game.questionEndsAt = endsAt;
    if (!game.startedAt) game.startedAt = now;
    await game.save();

    // Broadcast question WITHOUT correct answer or explanation
    io.to(roomName(pin)).emit('game:question', {
      pin,
      questionIndex,
      totalQuestions: questions.length,
      questionText: q.questionText,
      options: q.options,
      marks: q.marks || 1,
      duration,
      endsAt: endsAt.toISOString(),
    });

    io.to(roomName(pin)).emit('host:answerProgress', {
      questionIndex,
      answeredCount: 0,
      totalParticipants: game.participants.length,
    });

    const timerObj = { interval: null, nextTimeout: null };
    activeTimers.set(pin, timerObj);

    timerObj.interval = setInterval(async () => {
      const remaining = Math.max(0, Math.ceil((endsAt.getTime() - Date.now()) / 1000));
      io.to(roomName(pin)).emit('game:tick', {
        questionIndex,
        remaining,
        duration,
      });

      if (remaining <= 0) {
        clearInterval(timerObj.interval);
        timerObj.interval = null;
        await revealQuestion(pin, questionIndex);
      }
    }, 1000);
  };

  const revealQuestion = async (pin, questionIndex) => {
    clearGameTimers(pin);

    const game = await LiveGame.findOne({ pin }).populate('quiz');
    if (!game || !game.quiz || game.status === 'completed') return;

    const q = game.quiz.questions[questionIndex];
    if (!q) return finishGame(pin);

    game.status = 'reveal';
    game.computeLeaderboard();
    await game.save();

    const optionCounts = [0, 0, 0, 0];
    let totalAnswered = 0;
    let correctAnswered = 0;

    for (const p of game.participants) {
      const ans = p.answers.find((a) => a.questionIndex === questionIndex);
      if (ans) {
        totalAnswered += 1;
        if (ans.selectedOptionIndex >= 0 && ans.selectedOptionIndex <= 3) {
          optionCounts[ans.selectedOptionIndex] += 1;
        }
        if (ans.isCorrect) correctAnswered += 1;
      }
    }

    const isLast = questionIndex >= game.quiz.questions.length - 1;

    io.to(roomName(pin)).emit('game:reveal', {
      pin,
      questionIndex,
      totalQuestions: game.quiz.questions.length,
      correctOptionIndex: q.correctOptionIndex,
      explanation: q.explanation || '',
      optionCounts,
      totalAnswered,
      correctAnswered,
      leaderboard: game.leaderboard,
      isLastQuestion: isLast,
      nextInSeconds: 5,
    });

    // Automatic question progression after 5 seconds
    const timerObj = { interval: null, nextTimeout: null };
    activeTimers.set(pin, timerObj);
    timerObj.nextTimeout = setTimeout(async () => {
      if (isLast) {
        await finishGame(pin);
      } else {
        await startQuestion(pin, questionIndex + 1);
      }
    }, 5000);
  };

  const finishGame = async (pin) => {
    clearGameTimers(pin);

    const game = await LiveGame.findOne({ pin }).populate('quiz', 'title subject questions');
    if (!game) return;

    game.status = 'completed';
    game.endedAt = new Date();
    game.computeLeaderboard();
    await game.save();

    io.to(roomName(pin)).emit('game:ended', {
      pin,
      quizTitle: game.quiz?.title || 'Live Quiz',
      totalQuestions: game.quiz?.questions?.length || 0,
      leaderboard: game.leaderboard,
      endedAt: game.endedAt,
    });
  };

  io.on('connection', (socket) => {
    // HOST joins their live room
    socket.on('host:join', async ({ pin, token }) => {
      try {
        const user = await verifyToken(token);
        if (!user) {
          return socket.emit('game:error', { message: 'Authentication required to host.' });
        }

        const game = await LiveGame.findOne({ pin }).populate('quiz');
        if (!game) {
          return socket.emit('game:error', { message: 'Live game not found.' });
        }

        if (String(game.host) !== String(user._id) && user.role !== 'admin') {
          return socket.emit('game:error', { message: 'Not authorized to control this game.' });
        }

        socket.join(roomName(pin));
        socket.data.pin = pin;
        socket.data.role = 'host';

        game.computeLeaderboard();
        const answeredCount =
          game.currentQuestionIndex >= 0
            ? game.participants.filter((p) =>
                p.answers.some((a) => a.questionIndex === game.currentQuestionIndex)
              ).length
            : 0;

        socket.emit('host:state', {
          pin: game.pin,
          status: game.status,
          attemptLimit: game.attemptLimit,
          questionDuration: game.questionDuration,
          currentQuestionIndex: game.currentQuestionIndex,
          totalQuestions: game.quiz?.questions?.length || 0,
          quizTitle: game.quiz?.title || '',
          participants: sanitizeParticipants(game.participants),
          leaderboard: game.leaderboard,
          answeredCount,
        });

        // If currently in active question, re-sync question view for refreshed host tab
        if (game.status === 'question' && game.currentQuestionIndex >= 0 && game.quiz?.questions[game.currentQuestionIndex]) {
          const q = game.quiz.questions[game.currentQuestionIndex];
          const remaining = game.questionEndsAt
            ? Math.max(0, Math.ceil((new Date(game.questionEndsAt).getTime() - Date.now()) / 1000))
            : 0;
          socket.emit('game:question', {
            pin,
            questionIndex: game.currentQuestionIndex,
            totalQuestions: game.quiz.questions.length,
            questionText: q.questionText,
            options: q.options,
            marks: q.marks || 1,
            duration: Math.min(120, Math.max(5, Number(q.timeLimit || game.questionDuration || 20))),
            endsAt: game.questionEndsAt ? new Date(game.questionEndsAt).toISOString() : null,
            remaining,
          });
        }
      } catch (err) {
        socket.emit('game:error', { message: 'Failed to join host room.' });
      }
    });

    // STUDENT / GUEST joins live game
    socket.on('player:join', async ({ pin, displayName, participantKey, token }) => {
      try {
        const cleanPin = String(pin || '').trim();
        const cleanName = String(displayName || '').trim().slice(0, 40);
        if (!/^\d{6}$/.test(cleanPin)) {
          return socket.emit('game:error', { message: 'Invalid 6-digit PIN.' });
        }
        if (!cleanName) {
          return socket.emit('game:error', { message: 'Please enter a display name.' });
        }

        const game = await LiveGame.findOne({ pin: cleanPin }).populate('quiz');
        if (!game) {
          return socket.emit('game:error', { message: 'Game session not found. Check your PIN.' });
        }

        const user = await verifyToken(token);
        const resolvedKey = user
          ? `user:${user._id}`
          : String(participantKey || `guest:${socket.id}`);

        let participant = game.participants.find((p) => p.participantKey === resolvedKey);

        if (game.status === 'completed') {
          socket.join(roomName(cleanPin));
          return socket.emit('game:ended', {
            pin: cleanPin,
            quizTitle: game.quiz?.title || 'Live Quiz',
            totalQuestions: game.quiz?.questions?.length || 0,
            leaderboard: game.leaderboard,
            endedAt: game.endedAt,
          });
        }

        if (participant) {
          // Enforce configurable participation limits for fresh re-entries when not connected
          if (!participant.connected && game.attemptLimit > 0 && participant.attemptsUsed > game.attemptLimit) {
            return socket.emit('game:error', {
              message: `Attempt limit reached (${game.attemptLimit}). You cannot re-enter this quiz.`,
            });
          }
          participant.connected = true;
          participant.socketId = socket.id;
          participant.displayName = cleanName || participant.displayName;
        } else {
          participant = {
            participantKey: resolvedKey,
            user: user ? user._id : null,
            displayName: cleanName,
            isGuest: !user,
            score: 0,
            correctCount: 0,
            streak: 0,
            connected: true,
            socketId: socket.id,
            attemptsUsed: 1,
            answers: [],
          };
          game.participants.push(participant);
        }

        game.computeLeaderboard();
        await game.save();

        socket.join(roomName(cleanPin));
        socket.data.pin = cleanPin;
        socket.data.role = 'player';
        socket.data.participantKey = resolvedKey;

        const savedParticipant = game.participants.find((p) => p.participantKey === resolvedKey);

        socket.emit('player:joined', {
          pin: cleanPin,
          participantKey: resolvedKey,
          displayName: savedParticipant.displayName,
          score: savedParticipant.score,
          correctCount: savedParticipant.correctCount,
          status: game.status,
          quizTitle: game.quiz?.title || '',
          totalQuestions: game.quiz?.questions?.length || 0,
          participantCount: game.participants.length,
          leaderboard: game.leaderboard,
        });

        // Notify everyone in room of updated lobby
        io.to(roomName(cleanPin)).emit('lobby:updated', {
          participantCount: game.participants.length,
          participants: sanitizeParticipants(game.participants),
        });

        // If joining mid-question, send current question safely
        if (game.status === 'question' && game.currentQuestionIndex >= 0 && game.quiz?.questions[game.currentQuestionIndex]) {
          const q = game.quiz.questions[game.currentQuestionIndex];
          const remaining = game.questionEndsAt
            ? Math.max(0, Math.ceil((new Date(game.questionEndsAt).getTime() - Date.now()) / 1000))
            : 0;
          const alreadyAnswered = savedParticipant.answers.some(
            (a) => a.questionIndex === game.currentQuestionIndex
          );
          socket.emit('game:question', {
            pin: cleanPin,
            questionIndex: game.currentQuestionIndex,
            totalQuestions: game.quiz.questions.length,
            questionText: q.questionText,
            options: q.options,
            marks: q.marks || 1,
            duration: Math.min(120, Math.max(5, Number(q.timeLimit || game.questionDuration || 20))),
            endsAt: game.questionEndsAt ? new Date(game.questionEndsAt).toISOString() : null,
            remaining,
            alreadyAnswered,
          });
        }
      } catch (err) {
        socket.emit('game:error', { message: 'Could not join live game.' });
      }
    });

    // HOST starts the live quiz
    socket.on('host:start', async ({ pin }) => {
      try {
        if (socket.data.role !== 'host' || socket.data.pin !== pin) {
          return socket.emit('game:error', { message: 'Only the host can start the quiz.' });
        }
        const game = await LiveGame.findOne({ pin });
        if (!game) return;
        if (game.status !== 'waiting') return;
        await startQuestion(pin, 0);
      } catch (err) {
        socket.emit('game:error', { message: 'Could not start game.' });
      }
    });

    // HOST reveals answer immediately
    socket.on('host:reveal', async ({ pin }) => {
      if (socket.data.role !== 'host' || socket.data.pin !== pin) return;
      const game = await LiveGame.findOne({ pin });
      if (!game || game.status !== 'question') return;
      await revealQuestion(pin, game.currentQuestionIndex);
    });

    // HOST advances to next question immediately
    socket.on('host:next', async ({ pin }) => {
      if (socket.data.role !== 'host' || socket.data.pin !== pin) return;
      const game = await LiveGame.findOne({ pin }).populate('quiz');
      if (!game || !game.quiz) return;
      const nextIdx = game.currentQuestionIndex + 1;
      if (nextIdx >= game.quiz.questions.length) {
        await finishGame(pin);
      } else {
        await startQuestion(pin, nextIdx);
      }
    });

    // HOST ends the quiz early
    socket.on('host:end', async ({ pin }) => {
      if (socket.data.role !== 'host' || socket.data.pin !== pin) return;
      await finishGame(pin);
    });

    // PLAYER submits answer for the active question
    socket.on('player:answer', async ({ pin, questionIndex, selectedOptionIndex }) => {
      try {
        const cleanPin = String(pin || socket.data.pin || '').trim();
        const participantKey = socket.data.participantKey;
        if (!participantKey) {
          return socket.emit('game:error', { message: 'Not registered in this game.' });
        }

        const game = await LiveGame.findOne({ pin: cleanPin }).populate('quiz');
        if (!game || !game.quiz) return;

        if (game.status !== 'question' || game.currentQuestionIndex !== Number(questionIndex)) {
          return socket.emit('player:answerAck', {
            accepted: false,
            message: 'Time is up for this question.',
          });
        }

        const participant = game.participants.find((p) => p.participantKey === participantKey);
        if (!participant) return;

        // Prevent duplicate submissions
        if (participant.answers.some((a) => a.questionIndex === Number(questionIndex))) {
          return socket.emit('player:answerAck', {
            accepted: false,
            message: 'You have already submitted an answer for this question.',
          });
        }

        const optionIdx = Number(selectedOptionIndex);
        if (!Number.isInteger(optionIdx) || optionIdx < 0 || optionIdx > 3) {
          return socket.emit('player:answerAck', { accepted: false, message: 'Invalid option selected.' });
        }

        const q = game.quiz.questions[game.currentQuestionIndex];
        const now = Date.now();
        const startedMs = game.questionStartedAt ? new Date(game.questionStartedAt).getTime() : now;
        const durationMs = Math.max(5000, Number(q.timeLimit || game.questionDuration || 20) * 1000);
        const responseTimeMs = Math.max(0, Math.min(durationMs, now - startedMs));

        const isCorrect = optionIdx === Number(q.correctOptionIndex);
        let pointsAwarded = 0;

        if (isCorrect) {
          const basePoints = (q.marks || 1) * 100;
          const speedRatio = Math.max(0, 1 - responseTimeMs / durationMs);
          const speedBonus = Math.round(basePoints * 0.5 * speedRatio);
          participant.streak = (participant.streak || 0) + 1;
          const streakBonus = Math.min(participant.streak - 1, 3) * 15;
          pointsAwarded = basePoints + speedBonus + streakBonus;
          participant.score += pointsAwarded;
          participant.correctCount += 1;
        } else {
          participant.streak = 0;
        }

        participant.answers.push({
          questionIndex: game.currentQuestionIndex,
          selectedOptionIndex: optionIdx,
          isCorrect,
          pointsAwarded,
          responseTimeMs,
          submittedAt: new Date(),
        });

        game.computeLeaderboard();
        await game.save();

        // Acknowledge participant (without revealing correct answer until reveal phase!)
        socket.emit('player:answerAck', {
          accepted: true,
          questionIndex: game.currentQuestionIndex,
          selectedOptionIndex: optionIdx,
        });

        const answeredCount = game.participants.filter((p) =>
          p.answers.some((a) => a.questionIndex === game.currentQuestionIndex)
        ).length;

        io.to(roomName(cleanPin)).emit('host:answerProgress', {
          questionIndex: game.currentQuestionIndex,
          answeredCount,
          totalParticipants: game.participants.length,
        });

        // Push real-time score & leaderboard updates
        io.to(roomName(cleanPin)).emit('game:leaderboard', {
          leaderboard: game.leaderboard,
        });

        // Auto-reveal if every connected participant has answered
        const connectedParticipants = game.participants.filter((p) => p.connected);
        if (
          connectedParticipants.length > 0 &&
          connectedParticipants.every((p) =>
            p.answers.some((a) => a.questionIndex === game.currentQuestionIndex)
          )
        ) {
          setTimeout(() => {
            revealQuestion(cleanPin, game.currentQuestionIndex);
          }, 500);
        }
      } catch (err) {
        socket.emit('game:error', { message: 'Failed to submit answer.' });
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      const { pin, role, participantKey } = socket.data || {};
      if (role === 'player' && pin && participantKey) {
        try {
          const game = await LiveGame.findOne({ pin });
          if (!game) return;
          const p = game.participants.find((item) => item.participantKey === participantKey);
          if (p && p.socketId === socket.id) {
            p.connected = false;
            await game.save();
            io.to(roomName(pin)).emit('lobby:updated', {
              participantCount: game.participants.length,
              participants: sanitizeParticipants(game.participants),
            });
          }
        } catch (_) {
          // ignore disconnect cleanup error
        }
      }
    });
  });
};

module.exports = setupLiveQuizSocket;
