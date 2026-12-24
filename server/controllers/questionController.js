const pool = require("../config/db");
const { generateGeminiJson, evaluateInterviewAnswer } = require("../utils/gemini");

const generateQuestions = async (req, res) => {
  const subject =
    typeof req.body?.subject === "string" ? req.body.subject.trim() : "";
  const difficulty =
    typeof req.body?.difficulty === "string" ? req.body.difficulty.trim() : "Intermediate";
  const count = Number(req.body?.count) || 5;

  if (!subject) {
    return res.status(400).json({ message: "A subject is required." });
  }
  if (count < 1 || count > 10) {
    return res.status(400).json({ message: "Generate between 1 and 10 questions." });
  }

  try {
    const generated = await generateGeminiJson(
      `Generate ${count} technical interview questions for the subject "${subject}".
Difficulty: ${difficulty}.
Return a JSON object with a "questions" array.
Each item must contain exactly: title (string), description (string), difficulty (string), category (string).
Questions must be original, unambiguous, and suitable for a spoken technical interview.
Do not include markdown fences.`,
      0.7
    );

    const validQuestions = (generated.questions || [])
      .filter((item) =>
        item &&
        typeof item.title === "string" &&
        item.title.trim() &&
        typeof item.description === "string" &&
        item.description.trim()
      )
      .slice(0, count);

    if (validQuestions.length === 0) {
      throw new Error("Gemini did not return valid interview questions.");
    }

    const inserted = [];
    for (const item of validQuestions) {
      const result = await pool.query(
        `INSERT INTO questions (title, description, difficulty, category)
         VALUES ($1, $2, $3, $4)
         RETURNING id, title, description, difficulty, category, created_at`,
        [
          item.title.trim(),
          item.description.trim(),
          item.difficulty?.trim() || difficulty,
          item.category?.trim() || subject,
        ]
      );
      inserted.push(result.rows[0]);
    }

    res.status(201).json({
      message: `Generated ${inserted.length} ${subject} interview questions.`,
      questions: inserted,
    });
  } catch (error) {
    console.error("Gemini question generation error:", error);
    res.status(503).json({
      message: error.message || "Unable to generate interview questions.",
    });
  }
};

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
         a.evaluation_status,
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
    if (!Number.isInteger(Number(question_id)) || Number(question_id) <= 0) {
      return res.status(400).json({
        message: "A valid question ID is required"
      });
    }

    // Validate answer
    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(400).json({
        message: "Answer cannot be empty"
      });
    }
    if (answer.length > 20000) {
      return res.status(400).json({
        message: "Answer must be 20,000 characters or fewer"
      });
    }

    // Check whether question exists
    const questionResult = await pool.query(
      `SELECT id, title, description
       FROM questions
       WHERE id = $1`,
      [question_id]
    );

    if (questionResult.rows.length === 0) {
      return res.status(404).json({
        message: "Question not found"
      });
    }

    let score = 0;
    let feedback =
      "Saved successfully. Automated evaluation is not configured.";
    let evaluationStatus = "not_evaluated";

    try {
      if (process.env.GEMINI_API_KEY) {
        const evaluation = await evaluateInterviewAnswer(
          questionResult.rows[0],
          answer.trim()
        );
        const parsedScore = Number(evaluation.score);
        if (Number.isInteger(parsedScore) && parsedScore >= 0 && parsedScore <= 100) {
          score = parsedScore;
        }
        if (typeof evaluation.feedback === "string" && evaluation.feedback.trim()) {
          feedback = evaluation.feedback.trim();
        }
        evaluationStatus = "evaluated";
      }
    } catch (evaluationError) {
      console.error("Gemini interview evaluation error:", evaluationError);
      feedback =
        "Your answer was saved, but automated feedback could not be generated.";
    }

    // Save answer
    const result = await pool.query(
      `INSERT INTO attempts
       (user_id, question_id, answer, score, feedback, evaluation_status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, question_id, answer, score, evaluation_status,
                 feedback, created_at`,
      [
        user_id,
        question_id,
        answer.trim(),
        score,
        feedback,
        evaluationStatus
      ]
    );

    res.status(201).json({
      message:
        evaluationStatus === "evaluated"
          ? "Answer evaluated and saved."
          : "Answer saved.",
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
  getMyAnswer,
  generateQuestions
};