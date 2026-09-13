const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getAllMCQs,
  submitMCQAnswer
} = require("../controllers/mcqController");

// Get all MCQs
router.get(
  "/",
  authMiddleware,
  getAllMCQs
);

// Submit an MCQ answer
router.post(
  "/answer",
  authMiddleware,
  submitMCQAnswer
);

module.exports = router;