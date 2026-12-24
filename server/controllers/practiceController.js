const pool = require("../config/db");
const { sqlExercises, codingChallenges } = require("../data/practiceExercises");

const contentByType = {
  sql: sqlExercises,
  coding: codingChallenges,
};

const getExercises = (req, res) => {
  res.status(200).json({
    exercises: contentByType[req.params.type],
    executionAvailable: false,
  });
};

const getMyPracticeAttempts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, exercise_slug, submission, evaluation_status, created_at
       FROM practice_attempts
       WHERE user_id = $1 AND practice_type = $2
       ORDER BY created_at DESC, id DESC`,
      [req.user.id, req.params.type]
    );

    res.status(200).json({ attempts: result.rows });
  } catch (error) {
    console.error("Get practice attempts error:", error);
    res.status(500).json({ message: "Failed to fetch practice history" });
  }
};

const submitPracticeAttempt = async (req, res) => {
  const body =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body
      : {};
  const { submission } = body;
  const exercise = contentByType[req.params.type]?.find(
    (item) => item.slug === body.exercise_slug
  );

  if (!exercise) {
    return res.status(400).json({ message: "Choose a valid practice exercise." });
  }

  if (
    typeof submission !== "string" ||
    !submission.trim() ||
    submission.length > 20000
  ) {
    return res.status(400).json({
      message: "Enter a submission between 1 and 20,000 characters.",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO practice_attempts
         (user_id, practice_type, exercise_slug, submission, evaluation_status)
       VALUES ($1, $2, $3, $4, 'not_executed')
       RETURNING id, exercise_slug, submission, evaluation_status, created_at`,
      [req.user.id, req.params.type, exercise.slug, submission.trim()]
    );

    res.status(201).json({
      message: "Submission saved. It was not executed or evaluated.",
      attempt: result.rows[0],
    });
  } catch (error) {
    console.error("Save practice attempt error:", error);
    res.status(500).json({ message: "Failed to save practice submission" });
  }
};

module.exports = {
  getExercises,
  getMyPracticeAttempts,
  submitPracticeAttempt,
};
