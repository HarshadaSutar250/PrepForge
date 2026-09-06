const pool = require("../config/db");

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Total questions
    const totalQuestionsResult = await pool.query(
      `SELECT COUNT(*) AS count
       FROM questions`
    );

    // 2. Questions attempted by this user
    const attemptedResult = await pool.query(
      `SELECT COUNT(DISTINCT question_id) AS count
       FROM interviews
       WHERE user_id = $1`,
      [userId]
    );

    // 3. Average score
    const averageScoreResult = await pool.query(
      `SELECT COALESCE(AVG(score), 0) AS average
       FROM interviews
       WHERE user_id = $1`,
      [userId]
    );

    // 4. Total attempts
    const totalAttemptsResult = await pool.query(
      `SELECT COUNT(*) AS count
       FROM interviews
       WHERE user_id = $1`,
      [userId]
    );

    res.status(200).json({
      totalQuestions: Number(
        totalQuestionsResult.rows[0].count
      ),

      questionsAttempted: Number(
        attemptedResult.rows[0].count
      ),

      averageScore: Number(
        Number(
          averageScoreResult.rows[0].average
        ).toFixed(2)
      ),

      totalAttempts: Number(
        totalAttemptsResult.rows[0].count
      )
    });

  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      message: "Failed to fetch dashboard statistics",
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats
};