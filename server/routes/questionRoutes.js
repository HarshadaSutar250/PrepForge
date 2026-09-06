const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getAllQuestions,
  getQuestionById
} = require("../controllers/questionController");

// Get all questions
router.get(
  "/",
  authMiddleware,
  getAllQuestions
);

// Get one question
router.get(
  "/:id",
  authMiddleware,
  getQuestionById
);

module.exports = router;