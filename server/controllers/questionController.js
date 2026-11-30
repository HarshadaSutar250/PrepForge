const pool = require("../config/db");

// =====================================================
// GET ALL QUESTIONS
// =====================================================

const getAllQuestions = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, difficulty, category, created_at
       FROM questions
       ORDER BY id ASC`
    );

    res.status(200).json({
      questions: result.rows
    });

  } catch (error) {
    console.error("Get questions error:", error);

    res.status(500).json({
      message: "Failed to fetch questions",
      error: error.message
    });
  }
};


// =====================================================
// GET ONE QUESTION BY ID
// =====================================================

const getQuestionById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT id, title, description, difficulty, category, created_at
       FROM questions
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Question not found"
      });
    }

    res.status(200).json({
      question: result.rows[0]
    });

  } catch (error) {
    console.error("Get question error:", error);

    res.status(500).json({
      message: "Failed to fetch question",
      error: error.message
    });
  }
};

const getMyAttempts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         a.id,
         a.question_id,
         q.title AS question_title,
         a.answer,
         a.score,
         a.feedback,
         a.created_at
       FROM attempts a
       JOIN questions q ON q.id = a.question_id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC, a.id DESC`,
      [req.user.id]
    );

    res.status(200).json({
      attempts: result.rows,
    });
  } catch (error) {
    console.error("Get interview attempts error:", error);

    res.status(500).json({
      message: "Failed to fetch interview attempt history",
    });
  }
};


// =====================================================
// SUBMIT ANSWER
// =====================================================

const submitAnswer = async (req, res) => {
  try {

    const { question_id, answer } = req.body;

    // Get logged-in user's ID from JWT
    const user_id = req.user.id;

    // Validate question ID
    if (!question_id) {
      return res.status(400).json({
        message: "Question ID is required"
      });
    }

    // Validate answer
    if (!answer || !answer.trim()) {
      return res.status(400).json({
        message: "Answer cannot be empty"
      });
    }

    // Check whether question exists
    const questionResult = await pool.query(
      `SELECT id
       FROM questions
       WHERE id = $1`,
      [question_id]
    );

    if (questionResult.rows.length === 0) {
      return res.status(404).json({
        message: "Question not found"
      });
    }

    // Save answer
    const result = await pool.query(
      `INSERT INTO attempts
       (user_id, question_id, answer, score, feedback)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, user_id, question_id, answer, score, feedback, created_at`,
      [
        user_id,
        question_id,
        answer.trim(),
        0,
        "Answer submitted successfully"
      ]
    );

    res.status(201).json({
      message: "Answer submitted successfully",
      attempt: result.rows[0]
    });

  } catch (error) {

    console.error("Submit answer error:", error);

    res.status(500).json({
      message: "Failed to submit answer",
      error: error.message
    });
  }
};


// =====================================================
// GET PREVIOUS ANSWER FOR A QUESTION
// =====================================================

const getMyAnswer = async (req, res) => {
  try {

    const { questionId } = req.params;

    const user_id = req.user.id;

    const result = await pool.query(
      `SELECT id, user_id, question_id, answer, score, feedback, created_at
       FROM attempts
       WHERE user_id = $1
       AND question_id = $2
       ORDER BY created_at DESC
       LIMIT 1`,
      [user_id, questionId]
    );

    if (result.rows.length === 0) {
      return res.status(200).json({
        attempt: null
      });
    }

    res.status(200).json({
      attempt: result.rows[0]
    });

  } catch (error) {

    console.error("Get answer error:", error);

    res.status(500).json({
      message: "Failed to fetch previous answer",
      error: error.message
    });
  }
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {
  getAllQuestions,
  getQuestionById,
  getMyAttempts,
  submitAnswer,
  getMyAnswer
};