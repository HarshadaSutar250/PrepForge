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
         (SELECT AVG(score)
          FROM attempts
          WHERE user_id = $1
            AND evaluation_status = 'evaluated') AS average_score,
         (SELECT COUNT(*)
          FROM attempts
          WHERE user_id = $1) AS total_attempts,
         (SELECT COUNT(*) FROM mcq_questions) AS total_mcq_questions,
         (SELECT COUNT(*) FROM mcq_attempts WHERE user_id = $1) AS mcq_attempts,
         (SELECT COUNT(*) FROM mcq_attempts
          WHERE user_id = $1 AND is_correct = TRUE) AS mcq_correct,
         (SELECT COUNT(*) FROM practice_attempts
          WHERE user_id = $1 AND practice_type = 'sql') AS sql_attempts,
         (SELECT COUNT(*) FROM practice_attempts
          WHERE user_id = $1 AND practice_type = 'coding') AS coding_attempts,
         (SELECT COUNT(*) FROM study_notes WHERE user_id = $1) AS study_notes`,
      [userId]
    );
    const stats = result.rows[0];

    res.status(200).json({
      totalQuestions: Number(stats.total_questions),
      questionsAttempted: Number(stats.questions_attempted),
      averageScore:
        stats.average_score === null
          ? null
          : Number(Number(stats.average_score).toFixed(2)),
      totalAttempts: Number(stats.total_attempts),
      totalMCQQuestions: Number(stats.total_mcq_questions),
      mcqAttempts: Number(stats.mcq_attempts),
      mcqCorrect: Number(stats.mcq_correct),
      sqlAttempts: Number(stats.sql_attempts),
      codingAttempts: Number(stats.coding_attempts),
      studyNotes: Number(stats.study_notes),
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