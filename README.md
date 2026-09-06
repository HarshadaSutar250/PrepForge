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

### 📊 Dashboard

The dashboard provides an overview of the user's preparation progress, including:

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
- View previously submitted answers

### 📈 Progress Tracking

PrepForge stores users' attempts and provides statistics such as:

- Number of questions attempted
- Total attempts
- Average score
- Individual question attempts

### 🗄️ Database Integration

The application uses PostgreSQL to store:

- User information
- Interview questions
- User attempts
- Scores
- Feedback
- Interview-related data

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
│   │   │   ├── Interview.jsx
│   │   │   └── Interview.css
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
│   │   └── questionController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   └── userModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── questionRoutes.js
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md