const pool = require("../config/db");

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM questions) AS total_questions,
         (SELECT COUNT(DISTINCT question_id)
          FROM attempts
          WHERE user_id = $1) AS questions_attempted,
         (SELECT COALESCE(AVG(score), 0)
          FROM attempts
          WHERE user_id = $1) AS average_score,
         (SELECT COUNT(*)
          FROM attempts
          WHERE user_id = $1) AS total_attempts`,
      [userId]
    );
    const stats = result.rows[0];

    res.status(200).json({
      totalQuestions: Number(stats.total_questions),
      questionsAttempted: Number(stats.questions_attempted),
      averageScore: Number(Number(stats.average_score).toFixed(2)),
      totalAttempts: Number(stats.total_attempts),
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      message: "Failed to fetch dashboard statistics",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboardStats
};