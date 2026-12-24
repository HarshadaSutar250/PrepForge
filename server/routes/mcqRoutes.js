const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getAllMCQs,
  getMyMCQAttempts,
  submitMCQAnswer,
  generateMCQs
} = require("../controllers/mcqController");

router.post("/generate", authMiddleware, generateMCQs);

// Get all MCQs
router.get(
  "/",
  authMiddleware,
  getAllMCQs
);

// Get the logged-in user's MCQ history
router.get(
  "/attempts",
  authMiddleware,
  getMyMCQAttempts
);

// Submit an MCQ answer
router.post(
  "/answer",
  authMiddleware,
  submitMCQAnswer
);

module.exports = router;