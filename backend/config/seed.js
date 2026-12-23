require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const { evaluateQuiz } = require('../utils/evaluateQuiz');

const seedData = async () => {
  await connectDB();

  console.log('Clearing existing sample data...');
  await Promise.all([
    QuizAttempt.deleteMany({}),
    Quiz.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('Creating users...');
  const admin = await User.create({
    name: 'Dr. Aria Sharma',
    email: 'admin@quizify.edu',
    password: 'password123',
    role: 'admin',
    status: 'active',
    institution: 'Quizify Academic HQ',
    bio: 'Platform Administrator overseeing academic integrity and faculty hosts.',
  });

  const host1 = await User.create({
    name: 'Prof. Rohan Verma',
    email: 'host@quizify.edu',
    password: 'password123',
    role: 'host',
    status: 'active',
    institution: 'National Institute of Technology',
    bio: 'Computer Science professor specializing in Full-Stack Web Engineering & Data Structures.',
  });

  const host2 = await User.create({
    name: 'Dr. Meera Nair',
    email: 'meera.host@quizify.edu',
    password: 'password123',
    role: 'host',
    status: 'active',
    institution: 'Central Science Academy',
    bio: 'Physics & Quantitative Aptitude educator with 10+ years of teaching.',
  });

  const student1 = await User.create({
    name: 'Ananya Patel',
    email: 'student@quizify.edu',
    password: 'password123',
    role: 'student',
    status: 'active',
    institution: 'NIT Surathkal',
    bio: 'Final-year CS undergrad preparing for technical placements.',
  });

  const student2 = await User.create({
    name: 'Kabir Mehta',
    email: 'kabir@quizify.edu',
    password: 'password123',
    role: 'student',
    status: 'active',
    institution: 'IIT Delhi',
    bio: 'Curious learner passionate about algorithms and web architecture.',
  });

  const student3 = await User.create({
    name: 'Diya Reddy',
    email: 'diya@quizify.edu',
    password: 'password123',
    role: 'student',
    status: 'active',
    institution: 'BITS Pilani',
    bio: 'Data science enthusiast and competitive quizzer.',
  });

  console.log('Creating quizzes...');
  const quizzes = await Quiz.create([
    {
      title: 'JavaScript & React Fundamentals',
      description:
        'Test your understanding of modern ES6+ JavaScript features, React hooks, virtual DOM reconciliation, and state management best practices.',
      subject: 'Computer Science',
      category: 'Web Development',
      difficulty: 'Medium',
      duration: 10,
      attemptLimit: 0,
      createdBy: host1._id,
      questions: [
        {
          questionText: 'Which hook is primarily used to perform side effects such as data fetching in a React function component?',
          options: ['useState', 'useEffect', 'useMemo', 'useRef'],
          correctOptionIndex: 1,
          explanation: 'useEffect runs after render and is designed for side effects like API calls, subscriptions, and DOM updates.',
          marks: 2,
          timeLimit: 20,
        },
        {
          questionText: 'What does the spread operator (...) do when copying a shallow object in JavaScript?',
          options: [
            'Creates a deep clone of nested objects',
            'Deletes duplicate keys automatically',
            'Copies enumerable own properties into a new object',
            'Freezes the object against mutation',
          ],
          correctOptionIndex: 2,
          explanation: 'The object spread syntax performs a shallow copy of own enumerable properties into a new object literal.',
          marks: 2,
          timeLimit: 20,
        },
        {
          questionText: 'Why should items in a React list have a unique "key" prop?',
          options: [
            'To apply CSS styling automatically',
            'To help React identify which items changed, were added, or removed',
            'To encrypt list data during rendering',
            'To sort the array alphabetically',
          ],
          correctOptionIndex: 1,
          explanation: 'Keys give elements a stable identity during reconciliation so React can efficiently update only changed DOM nodes.',
          marks: 2,
          timeLimit: 18,
        },
        {
          questionText: 'Which array method returns a new array containing only elements that pass a test condition?',
          options: ['map()', 'forEach()', 'filter()', 'reduce()'],
          correctOptionIndex: 2,
          explanation: 'filter() creates a shallow copy of the portion of an array that satisfies the provided predicate function.',
          marks: 2,
          timeLimit: 15,
        },
        {
          questionText: 'What is the value of "typeof null" in JavaScript?',
          options: ['"null"', '"undefined"', '"object"', '"number"'],
          correctOptionIndex: 2,
          explanation: 'Due to a historic quirk in JavaScript’s first implementation, typeof null evaluates to "object".',
          marks: 2,
          timeLimit: 15,
        },
      ],
    },
    {
      title: 'Data Structures & Algorithms Sprint',
      description:
        'Evaluate your command of time complexities, binary trees, hashing, stacks, queues, and sorting strategies for interviews.',
      subject: 'Computer Science',
      category: 'Algorithms',
      difficulty: 'Hard',
      duration: 12,
      attemptLimit: 0,
      createdBy: host1._id,
      questions: [
        {
          questionText: 'What is the average-case time complexity of searching for a key in a balanced Binary Search Tree (BST)?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
          correctOptionIndex: 1,
          explanation: 'Each comparison eliminates roughly half the remaining nodes, yielding logarithmic O(log n) search time.',
          marks: 3,
          timeLimit: 20,
        },
        {
          questionText: 'Which data structure operates on the FIFO (First In, First Out) principle?',
          options: ['Stack', 'Queue', 'Binary Heap', 'Adjacency Matrix'],
          correctOptionIndex: 1,
          explanation: 'In a queue, elements are inserted at the rear and removed from the front, following FIFO ordering.',
          marks: 2,
          timeLimit: 15,
        },
        {
          questionText: 'Which sorting algorithm guarantees O(n log n) time complexity even in its worst case?',
          options: ['Quick Sort', 'Bubble Sort', 'Merge Sort', 'Insertion Sort'],
          correctOptionIndex: 2,
          explanation: 'Merge Sort always splits the array in half and merges in linear time, guaranteeing O(n log n) worst-case performance.',
          marks: 3,
          timeLimit: 22,
        },
        {
          questionText: 'Which traversal of a Binary Search Tree yields its node values in sorted ascending order?',
          options: ['Pre-order', 'Post-order', 'In-order', 'Level-order'],
          correctOptionIndex: 2,
          explanation: 'In-order traversal visits left subtree, root, then right subtree, producing sorted order for a BST.',
          marks: 2,
          timeLimit: 18,
        },
        {
          questionText: 'What is the space complexity of an iterative Binary Search algorithm?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
          correctOptionIndex: 0,
          explanation: 'Iterative binary search only uses a few pointer variables (low, high, mid), so it requires O(1) auxiliary space.',
          marks: 2,
          timeLimit: 18,
        },
      ],
    },
    {
      title: 'MongoDB & Node.js Backend Mastery',
      description:
        'A hands-on quiz covering RESTful API architecture, Express middleware, Mongoose schemas, JWT security, and MongoDB indexing.',
      subject: 'Computer Science',
      category: 'Backend Development',
      difficulty: 'Medium',
      duration: 10,
      attemptLimit: 0,
      createdBy: host1._id,
      questions: [
        {
          questionText: 'Which HTTP status code is most appropriate when a new resource is successfully created via POST?',
          options: ['200 OK', '201 Created', '204 No Content', '304 Not Modified'],
          correctOptionIndex: 1,
          explanation: '201 Created explicitly indicates the request succeeded and resulted in one or more new resources being created.',
          marks: 2,
          timeLimit: 15,
        },
        {
          questionText: 'What are the three Base64URL-encoded parts of a standard JWT (JSON Web Token)?',
          options: [
            'Header, Payload, Signature',
            'Username, Password, Salt',
            'Key, Value, Expiry',
            'Protocol, Domain, Token',
          ],
          correctOptionIndex: 0,
          explanation: 'A JWT consists of header.payload.signature separated by dots.',
          marks: 2,
          timeLimit: 20,
        },
        {
          questionText: 'In Mongoose, which method is commonly used to replace a referenced ObjectId with the actual document?',
          options: ['join()', 'merge()', 'populate()', 'embed()'],
          correctOptionIndex: 2,
          explanation: 'Mongoose populate() automatically fetches and substitutes referenced documents from another collection.',
          marks: 2,
          timeLimit: 18,
        },
        {
          questionText: 'Which Express middleware function passes control to the next middleware in the stack?',
          options: ['done()', 'next()', 'proceed()', 'forward()'],
          correctOptionIndex: 1,
          explanation: 'Calling next() hands execution to the next matching middleware or route handler.',
          marks: 2,
          timeLimit: 15,
        },
      ],
    },
    {
      title: 'Classical Mechanics Essentials',
      description:
        'Refresh Newton’s laws, kinematics, momentum, energy conservation, and circular motion with clear step-by-step explanations.',
      subject: 'Physics',
      category: 'Mechanics',
      difficulty: 'Easy',
      duration: 8,
      attemptLimit: 0,
      createdBy: host2._id,
      questions: [
        {
          questionText: 'What is the SI unit of force?',
          options: ['Joule', 'Watt', 'Newton', 'Pascal'],
          correctOptionIndex: 2,
          explanation: 'One Newton (N) equals 1 kg·m/s², the SI derived unit for force.',
          marks: 1,
          timeLimit: 15,
        },
        {
          questionText: 'If the net external force on an object is zero, its acceleration is:',
          options: ['Increasing', 'Zero', 'Constant and positive', 'Undefined'],
          correctOptionIndex: 1,
          explanation: 'By Newton’s second law (F = ma), zero net force implies zero acceleration.',
          marks: 2,
          timeLimit: 15,
        },
        {
          questionText: 'Which quantity is always conserved in an isolated elastic collision?',
          options: [
            'Kinetic energy only',
            'Momentum only',
            'Both kinetic energy and linear momentum',
            'Velocity of each object',
          ],
          correctOptionIndex: 2,
          explanation: 'Elastic collisions conserve both total linear momentum and total kinetic energy.',
          marks: 2,
          timeLimit: 20,
        },
        {
          questionText: 'Doubling the speed of a moving object multiplies its kinetic energy by a factor of:',
          options: ['2', '3', '4', '8'],
          correctOptionIndex: 2,
          explanation: 'Kinetic energy is KE = ½mv². Since speed is squared, doubling v increases KE by 2² = 4.',
          marks: 2,
          timeLimit: 18,
        },
      ],
    },
    {
      title: 'Quantitative Aptitude Quickfire',
      description:
        'Sharpen your mental math across percentages, ratios, probability, and number series for competitive exams.',
      subject: 'Mathematics',
      category: 'Aptitude',
      difficulty: 'Easy',
      duration: 8,
      attemptLimit: 0,
      createdBy: host2._id,
      questions: [
        {
          questionText: 'What is 25% of 240?',
          options: ['48', '50', '60', '72'],
          correctOptionIndex: 2,
          explanation: '25% is one-fourth, and 240 ÷ 4 = 60.',
          marks: 2,
          timeLimit: 15,
        },
        {
          questionText: 'What is the probability of rolling an even number on a fair six-sided die?',
          options: ['1/6', '1/3', '1/2', '2/3'],
          correctOptionIndex: 2,
          explanation: 'There are 3 even outcomes (2, 4, 6) out of 6 total outcomes, so 3/6 = 1/2.',
          marks: 2,
          timeLimit: 15,
        },
        {
          questionText: 'Find the next number in the sequence: 3, 6, 12, 24, ?',
          options: ['30', '36', '42', '48'],
          correctOptionIndex: 3,
          explanation: 'Each term is doubled: 24 × 2 = 48.',
          marks: 2,
          timeLimit: 15,
        },
        {
          questionText: 'If a train travels 180 km in 3 hours, what is its average speed?',
          options: ['45 km/h', '50 km/h', '60 km/h', '75 km/h'],
          correctOptionIndex: 2,
          explanation: 'Average speed = Distance ÷ Time = 180 ÷ 3 = 60 km/h.',
          marks: 2,
          timeLimit: 15,
        },
      ],
    },
    {
      title: 'Cloud Computing & DevOps Basics',
      description:
        'Explore containers, CI/CD pipelines, scalability models, IaaS vs PaaS vs SaaS, and cloud security essentials.',
      subject: 'Computer Science',
      category: 'Cloud & DevOps',
      difficulty: 'Medium',
      duration: 10,
      attemptLimit: 0,
      createdBy: host1._id,
      questions: [
        {
          questionText: 'Which service model provides virtualized computing resources such as VMs, storage, and networking?',
          options: ['SaaS', 'PaaS', 'IaaS', 'DaaS'],
          correctOptionIndex: 2,
          explanation: 'Infrastructure as a Service (IaaS) supplies fundamental compute, storage, and network infrastructure.',
          marks: 2,
          timeLimit: 18,
        },
        {
          questionText: 'What is the primary purpose of Docker containers?',
          options: [
            'To replace relational databases',
            'To package applications with their dependencies for consistent execution',
            'To write frontend CSS frameworks',
            'To increase monitor refresh rates',
          ],
          correctOptionIndex: 1,
          explanation: 'Containers bundle code, runtime, libraries, and configs so apps run consistently across environments.',
          marks: 2,
          timeLimit: 18,
        },
        {
          questionText: 'What does CI/CD stand for in modern DevOps?',
          options: [
            'Central Integration / Code Deployment',
            'Continuous Integration / Continuous Delivery',
            'Cloud Infrastructure / Container Design',
            'Compile Interface / Check Data',
          ],
          correctOptionIndex: 1,
          explanation: 'CI/CD automates integrating code changes, running tests, and reliably delivering/deploying software.',
          marks: 2,
          timeLimit: 15,
        },
      ],
    },
  ]);

  console.log('Creating realistic sample attempts...');
  const samplePlan = [
    { student: student1, quiz: quizzes[0], picks: [1, 2, 1, 2, 2], daysAgo: 5, timeTaken: 195 },
    { student: student1, quiz: quizzes[3], picks: [2, 1, 0, 2], daysAgo: 3, timeTaken: 140 },
    { student: student1, quiz: quizzes[4], picks: [2, 2, 3, 2], daysAgo: 2, timeTaken: 112 },
    { student: student1, quiz: quizzes[2], picks: [1, 0, 1, 1], daysAgo: 1, timeTaken: 210 },
    { student: student2, quiz: quizzes[0], picks: [1, 0, 1, 2, 2], daysAgo: 4, timeTaken: 225 },
    { student: student2, quiz: quizzes[1], picks: [1, 1, 2, 2, 0], daysAgo: 2, timeTaken: 310 },
    { student: student2, quiz: quizzes[5], picks: [2, 1, 1], daysAgo: 1, timeTaken: 160 },
    { student: student3, quiz: quizzes[0], picks: [1, 2, 1, 0, 2], daysAgo: 4, timeTaken: 205 },
    { student: student3, quiz: quizzes[4], picks: [2, 2, 3, 0], daysAgo: 3, timeTaken: 132 },
    { student: student3, quiz: quizzes[2], picks: [1, 0, 2, 1], daysAgo: 1, timeTaken: 185 },
  ];

  for (const plan of samplePlan) {
    const answers = plan.quiz.questions.map((q, i) => ({
      questionId: q._id,
      selectedOptionIndex: plan.picks[i] !== undefined ? plan.picks[i] : -1,
    }));
    const evaluation = evaluateQuiz(plan.quiz, answers);
    const completedAt = new Date();
    completedAt.setDate(completedAt.getDate() - plan.daysAgo);

    await QuizAttempt.create({
      student: plan.student._id,
      quiz: plan.quiz._id,
      ...evaluation,
      timeTaken: plan.timeTaken,
      completedAt,
    });

    await Quiz.findByIdAndUpdate(plan.quiz._id, { $inc: { attemptsCount: 1 } });
  }

  console.log('\nSeed completed successfully!');
  console.log('-------------------------------------------');
  console.log('Demo Accounts (password for all: password123)');
  console.log(`Admin:   ${admin.email}`);
  console.log(`Host:    ${host1.email}`);
  console.log(`Host 2:  ${host2.email}`);
  console.log(`Student: ${student1.email}`);
  console.log('-------------------------------------------');

  await mongoose.connection.close();
  process.exit(0);
};

seedData().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
