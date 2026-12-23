/**
 * Automatically evaluates a student's quiz submission against the authoritative quiz document.
 * Never trusts client-computed scores.
 */
const evaluateQuiz = (quiz, submittedAnswers = []) => {
  const answerMap = new Map();
  if (Array.isArray(submittedAnswers)) {
    for (const entry of submittedAnswers) {
      if (entry && entry.questionId !== undefined) {
        const idx = Number(entry.selectedOptionIndex);
        answerMap.set(String(entry.questionId), Number.isInteger(idx) ? idx : -1);
      }
    }
  }

  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let unansweredQuestions = 0;
  let obtainedMarks = 0;
  let totalMarks = 0;

  const evaluatedAnswers = quiz.questions.map((question) => {
    const qId = String(question._id);
    const marks = Number(question.marks || 1);
    totalMarks += marks;

    const selected = answerMap.has(qId) ? answerMap.get(qId) : -1;
    let isCorrect = false;
    let marksObtained = 0;

    if (selected < 0 || selected > 3) {
      unansweredQuestions += 1;
    } else if (selected === Number(question.correctOptionIndex)) {
      correctAnswers += 1;
      isCorrect = true;
      marksObtained = marks;
      obtainedMarks += marks;
    } else {
      incorrectAnswers += 1;
    }

    return {
      questionId: question._id,
      selectedOptionIndex: selected >= 0 && selected <= 3 ? selected : -1,
      isCorrect,
      marksObtained,
    };
  });

  const percentage = totalMarks > 0 ? Number(((obtainedMarks / totalMarks) * 100).toFixed(2)) : 0;

  return {
    answers: evaluatedAnswers,
    totalQuestions: quiz.questions.length,
    correctAnswers,
    incorrectAnswers,
    unansweredQuestions,
    totalMarks,
    score: obtainedMarks,
    percentage,
  };
};

/**
 * Strips correctOptionIndex and explanation from quiz questions for safe student/public delivery.
 */
const sanitizeQuizForStudent = (quizDoc) => {
  const obj = typeof quizDoc.toObject === 'function' ? quizDoc.toObject() : { ...quizDoc };
  if (Array.isArray(obj.questions)) {
    obj.questions = obj.questions.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options,
      marks: q.marks,
      timeLimit: q.timeLimit,
    }));
  }
  return obj;
};

module.exports = { evaluateQuiz, sanitizeQuizForStudent };
