# Quizify — Making Learning Interactive Through Quizzes

> **Tagline:** *Learn Smarter. Play Better. Score Higher.*

Quizify is a complete, responsive, full-stack **MERN + Socket.IO** educational quiz platform featuring interactive MCQ assessments, automatic server-side evaluation, role-based dashboards (Student, Host, Administrator), rich analytics charts, and real-time multiplayer live quiz competitions.

---

## Tech Stack

### Frontend
- **React 18** with **Vite**
- **JavaScript (ES Modules)**
- **React Router DOM v6**
- **Axios** (with JWT interceptor & error normalization)
- **Tailwind CSS v3**
- **Lucide React** icons
- **Recharts** for dashboard visualizations
- **Socket.IO Client** for real-time live quiz rooms

### Backend
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose** (indexed schemas with references)
- **JWT (`jsonwebtoken`)** authentication & role-based authorization
- **bcryptjs** password hashing
- **express-validator** request validation
- **Socket.IO** real-time quiz competition engine

---

## Project Structure

```text
quizify/
├── backend/
│   ├── config/
│   │   ├── db.js                 # MongoDB connection
│   │   └── seed.js               # Demo users, quizzes & attempts seeder
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── attemptController.js
│   │   ├── authController.js
│   │   ├── liveGameController.js
│   │   └── quizController.js
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT protect, optionalAuth & authorize(roles)
│   │   ├── errorMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── LiveGame.js
│   │   ├── Quiz.js
│   │   ├── QuizAttempt.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── attemptRoutes.js
│   │   ├── authRoutes.js
│   │   ├── liveGameRoutes.js
│   │   └── quizRoutes.js
│   ├── sockets/
│   │   └── liveQuizSocket.js     # Server-managed timers, live scoring & leaderboard
│   ├── utils/
│   │   ├── evaluateQuiz.js       # Server-side grading & answer sanitization
│   │   ├── generatePin.js        # Unique 6-digit PIN generator
│   │   └── generateToken.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/           # Reusable UI, charts, quiz cards & editors
    │   ├── context/              # AuthContext & ToastContext
    │   ├── hooks/                # useDebounce
    │   ├── layouts/              # PublicLayout & DashboardLayout (sidebar)
    │   ├── pages/
    │   │   ├── public/           # Landing, Explore, About, Login, Register, Join Live
    │   │   ├── student/          # Dashboard, Browse, Detail, Attempt, Result, History, Profile
    │   │   ├── host/             # Dashboard, My Quizzes, Quiz Form, Results, Live Lobby & Room
    │   │   ├── admin/            # Dashboard, Manage Hosts, All Quizzes, Users Directory
    │   │   └── live/             # Real-time participant play page
    │   ├── services/             # Axios API & Socket.IO client
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Core Modules & Features

1. **Public Experience**
   - Modern SaaS landing page with live platform stats, features, how-it-works, featured quizzes, and CTA sections.
   - Explore Quizzes library with search and filtering by subject, category, and difficulty.
   - Direct Join Live Quiz page supporting 6-digit PIN entry or shareable invitation links (`/join/:pin`).

2. **Authentication & RBAC**
   - Student & Host registration, login/logout, profile updates, and password change.
   - Protected routes ensuring Students, Hosts, and Administrators only access authorized portals.
   - Correct answers and explanations are **never exposed** to students before quiz submission.

3. **Student Dashboard**
   - Total quizzes attempted, average score, best score, and completed quizzes.
   - Interactive Recharts score trend area chart and subject mastery bar chart.
   - Full quiz-taking interface with countdown timer, auto-submit on timeout, question navigation palette, instant evaluation, and detailed answer review with explanations.
   - Previous attempt history table.

4. **Host / Educator Dashboard**
   - Total quizzes created, unique participants, total attempts, and average student performance.
   - Dynamic quiz builder: add, edit, reorder, and remove MCQ questions with 4 options, correct answer selection, marks, live question timer, and explanations.
   - View student results and leaderboard for each quiz.

5. **Real-Time Live Quiz Competitions (Socket.IO)**
   - Hosts select any quiz, configure question timer & participation limit (unlimited, 1, or 2 attempts), and generate a unique 6-digit PIN + shareable invite link.
   - Students and guests join live rooms with a display name.
   - Server-managed countdown timer, automatic answer evaluation with speed & streak bonuses, duplicate submission prevention, automatic progression between questions, and live leaderboard updates.

6. **Administrator Dashboard**
   - Platform-wide counts (students, hosts, quizzes, attempts, live games) and Recharts analytics.
   - Create, activate/deactivate, and delete host accounts.
   - Monitor all platform quizzes and user directory.

---

## Getting Started

### Prerequisites
- **Node.js** v18+ (tested with Node v24)
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas URI)

### 1. Configure Environment Variables

**Backend (`backend/.env`):**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/quizify
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173
GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
NODE_ENV=development
```

**Frontend (`frontend/.env`):**
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
```

> Copy from `.env.example` in both folders if needed. For Google Sign-In, create an OAuth 2.0 Web Client ID in Google Cloud Console and add `http://localhost:5173` to **Authorized JavaScript origins**. For Gmail SMTP, generate a 16-character **App Password** (not your regular Gmail password). Never commit `.env` files to GitHub.

### 2. Install Dependencies

Open two terminals:

**Terminal 1 — Backend:**
```bash
cd quizify/backend
npm install
```

**Terminal 2 — Frontend:**
```bash
cd quizify/frontend
npm install
```

### 3. Seed Sample Data (Recommended)

With MongoDB running, populate realistic demo accounts, 6 quizzes across subjects, and sample attempts:
```bash
cd quizify/backend
npm run seed
```

#### Demo Credentials (after seeding)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@quizify.edu` | `password123` |
| **Host / Educator** | `host@quizify.edu` | `password123` |
| **Host / Educator 2** | `meera.host@quizify.edu` | `password123` |
| **Student** | `student@quizify.edu` | `password123` |

### 4. Run Locally

**Backend (port 5000):**
```bash
cd quizify/backend
npm run dev
```

**Frontend (port 5173):**
```bash
cd quizify/frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register Student or Host |
| `POST` | `/api/auth/login` | Public | Login & receive JWT |
| `POST` | `/api/auth/google` | Public | Student-only Google Sign-In / Registration (verifies Google ID token) |
| `POST` | `/api/auth/forgot-password` | Public | Email single-use password reset link (Student accounts only) |
| `POST` | `/api/auth/reset-password/:token` | Public | Validate token & reset Student password |
| `GET` | `/api/auth/me` | Private | Get logged-in user |
| `PUT` | `/api/auth/profile` | Private | Update profile / password |
| `GET` | `/api/quizzes/public-stats` | Public | Platform stats for landing page |
| `GET` | `/api/quizzes/filters` | Public | Distinct subjects & categories |
| `GET` | `/api/quizzes` | Public / Opt. Auth | Search & filter quizzes (no answers) |
| `GET` | `/api/quizzes/:id` | Public / Opt. Auth | Quiz detail (or `?mode=edit` for owner) |
| `GET` | `/api/quizzes/:id/leaderboard` | Public | Top performers for a quiz |
| `GET` | `/api/quizzes/my-quizzes` | Host / Admin | Host's created quizzes |
| `GET` | `/api/quizzes/host-dashboard` | Host / Admin | Host analytics & charts |
| `POST` | `/api/quizzes` | Host / Admin | Create quiz |
| `PUT` | `/api/quizzes/:id` | Host / Admin | Update quiz |
| `DELETE` | `/api/quizzes/:id` | Host / Admin | Delete quiz & attempts |
| `POST` | `/api/attempts` | Student | Submit & auto-evaluate quiz |
| `GET` | `/api/attempts/student-dashboard` | Student | Student KPIs & charts |
| `GET` | `/api/attempts/my-history` | Student | Student attempt history |
| `GET` | `/api/attempts/:id` | Owner / Host / Admin | Detailed result & explanations |
| `GET` | `/api/attempts/quiz/:quizId` | Host / Admin | All student results for a quiz |
| `POST` | `/api/live` | Host / Admin | Create live game & 6-digit PIN |
| `GET` | `/api/live/my-games` | Host / Admin | List host's live sessions |
| `GET` | `/api/live/pin/:pin` | Public | Validate PIN & preview lobby |
| `GET` | `/api/admin/stats` | Admin | Platform analytics & charts |
| `GET/POST` | `/api/admin/hosts` | Admin | List or create host accounts |
| `PATCH` | `/api/admin/hosts/:id/status` | Admin | Activate / deactivate host |
| `DELETE` | `/api/admin/hosts/:id` | Admin | Delete host & quizzes |
| `GET` | `/api/admin/users` | Admin | List all users |
| `GET` | `/api/admin/quizzes` | Admin | List all platform quizzes |

---

## License

Built for educational and demonstration purposes.
