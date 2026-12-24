const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getAllQuestions,
  getQuestionById,
  getMyAttempts,
  submitAnswer,
  getMyAnswer,
  generateQuestions
} = require("../controllers/questionController");

router.post("/generate", authMiddleware, generateQuestions);

// Get all questions
router.get(
  "/",
  authMiddleware,
  getAllQuestions
);

router.get(
  "/attempts",
  authMiddleware,
  getMyAttempts
);

// Get one question
router.get(
  "/:id",
  authMiddleware,
  getQuestionById
);

// Get my previous answer for a question
router.get(
  "/:questionId/answer",
  authMiddleware,
  getMyAnswer
);

// Submit an answer
router.post(
  "/answer",
  authMiddleware,
  submitAnswer
);

module.exports = router;