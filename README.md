# 🚀 PrepForge

PrepForge is a full-stack interview preparation platform designed to help students prepare for technical interviews in one place.

The platform provides interview questions, answer submission, authentication, performance tracking, and a personalized dashboard to help users monitor their preparation progress.

---

## 📌 About the Project

Preparing for technical interviews often requires using multiple platforms for coding questions, SQL, technical concepts, and interview practice.

**PrepForge** aims to bring these preparation activities together into a single platform.

Users can create an account, log in securely, access interview questions, submit their answers, receive scores and feedback, and track their preparation progress through the dashboard.

---

## ✨ Features

### 🔐 User Authentication

- User registration
- User login
- Password protection
- JWT-based authentication
- Protected API routes
- User-specific data access
- Profile viewing and name/email updates

### 📊 Dashboard

The dashboard loads live statistics from the backend, including:

- Total questions
- Questions attempted
- Average score
- Total attempts
- Navigation to different sections of the platform

### 📝 Interview Questions

Users can:

- View available interview questions
- View individual questions
- See question difficulty
- See question categories
- Submit answers
- View question, answer, feedback, and date for previous submissions
- Resubmit answers while preserving earlier attempts

### ✅ MCQ Practice

- Answer multiple-choice questions
- View previous attempts and scores
- Restore saved answers and progress after returning to the practice page

### 📈 Progress Tracking

PrepForge stores user-scoped attempts and provides statistics such as:

- Number of questions attempted
- Total attempts
- Average score
- Individual question attempts

### 🗄️ Database Integration

The application uses PostgreSQL to store:

- User information
- Interview questions
- Authenticated user attempts
- Scores
- Feedback
- Interview-related data

Apply incremental SQL migrations to the configured PrepForge database before
starting the server. The attempts relationship migration is
`server/migrations/001_attempts_foreign_keys.sql`; it validates existing rows
and does not delete data.

---

## 🛠️ Technologies Used

### Frontend

- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend

- Node.js
- Express.js
- REST APIs
- JWT Authentication

### Database

- PostgreSQL

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman
- pgAdmin

---

## 🏗️ Project Architecture

```text
PrepForge
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Dashboard.css
│   │   │   ├── MCQ.jsx
│   │   │   ├── MCQ.css
│   │   │   ├── Interview.jsx
│   │   │   └── Interview.css
│   │   │   ├── Register.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Profile.css
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── mcqController.js
│   │   └── questionController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   └── userModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── mcqRoutes.js
│   │   └── questionRoutes.js
│   ├── migrations/
│   │   └── 001_attempts_foreign_keys.sql
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md