const pool = require("../config/db");

// Get all MCQ questions
const getAllMCQs = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        id,
        question,
        option_a,
        option_b,
        option_c,
        option_d,
        category,
        difficulty
       FROM mcq_questions
       ORDER BY id ASC`
    );

    res.status(200).json({
      mcqs: result.rows,
    });
  } catch (error) {
    console.error("Get MCQs error:", error);

    res.status(500).json({
      message: "Failed to fetch MCQs",
      error: error.message,
    });
  }
};

// Submit MCQ answer
const submitMCQAnswer = async (req, res) => {
  try {
    const { question_id, selected_option } = req.body;
    const user_id = req.user.id;

    if (!question_id || !selected_option) {
      return res.status(400).json({
        message: "Question ID and selected option are required",
      });
    }

    // Get correct answer
    const questionResult = await pool.query(
      `SELECT id, correct_option
       FROM mcq_questions
       WHERE id = $1`,
      [question_id]
    );

    if (questionResult.rows.length === 0) {
      return res.status(404).json({
        message: "MCQ not found",
      });
    }

    const correctOption = questionResult.rows[0].correct_option;

    const isCorrect =
      selected_option.toUpperCase() === correctOption.toUpperCase();

    // Save attempt
    const result = await pool.query(
      `INSERT INTO mcq_attempts
       (user_id, question_id, selected_option, is_correct)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, question_id, selected_option, is_correct, created_at`,
      [
        user_id,
        question_id,
        selected_option.toUpperCase(),
        isCorrect,
      ]
    );

    res.status(201).json({
      message: isCorrect ? "Correct answer! 🎉" : "Incorrect answer",
      isCorrect,
      correctOption,
      attempt: result.rows[0],
    });
  } catch (error) {
    console.error("Submit MCQ answer error:", error);

    res.status(500).json({
      message: "Failed to submit MCQ answer",
      error: error.message,
    });
  }
};

module.exports = {
  getAllMCQs,
  submitMCQAnswer,
};