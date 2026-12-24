const pool = require("../config/db");
const { generateGeminiJson } = require("../utils/gemini");

const generateMCQs = async (req, res) => {
  const subject =
    typeof req.body?.subject === "string" ? req.body.subject.trim() : "";
  const difficulty =
    typeof req.body?.difficulty === "string" ? req.body.difficulty.trim() : "Intermediate";
  const count = Number(req.body?.count) || 5;

  if (!subject) {
    return res.status(400).json({ message: "A subject is required." });
  }
  if (count < 1 || count > 10) {
    return res.status(400).json({ message: "Generate between 1 and 10 MCQs." });
  }

  try {
    const generated = await generateGeminiJson(
      `Generate ${count} original multiple-choice questions for "${subject}".
Difficulty: ${difficulty}.
Return a JSON object with an "mcqs" array.
Each item must contain exactly: question (string), option_a (string), option_b (string),
option_c (string), option_d (string), correct_option ("A" or "B" or "C" or "D"),
category (string), difficulty (string), explanation (string).
Use plausible distractors and keep one clearly correct answer.
Do not include markdown fences.`,
      0.7
    );

    const validMCQs = (generated.mcqs || [])
      .filter((item) =>
        item &&
        typeof item.question === "string" &&
        item.question.trim() &&
        ["A", "B", "C", "D"].includes(String(item.correct_option).toUpperCase()) &&
        ["option_a", "option_b", "option_c", "option_d"].every(
          (key) => typeof item[key] === "string" && item[key].trim()
        )
      )
      .slice(0, count);

    if (validMCQs.length === 0) {
      throw new Error("Gemini did not return valid MCQs.");
    }

    const inserted = [];
    for (const item of validMCQs) {
      const result = await pool.query(
        `INSERT INTO mcq_questions
         (question, option_a, option_b, option_c, option_d, correct_option,
          category, difficulty, explanation)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id, question, option_a, option_b, option_c, option_d,
                   correct_option, category, difficulty, explanation`,
        [
          item.question.trim(),
          item.option_a.trim(),
          item.option_b.trim(),
          item.option_c.trim(),
          item.option_d.trim(),
          String(item.correct_option).toUpperCase(),
          item.category?.trim() || subject,
          item.difficulty?.trim() || difficulty,
          item.explanation?.trim() || "",
        ]
      );
      inserted.push(result.rows[0]);
    }

    res.status(201).json({
      message: `Generated ${inserted.length} ${subject} MCQs.`,
      mcqs: inserted,
    });
  } catch (error) {
    console.error("Gemini MCQ generation error:", error);
    res.status(503).json({
      message: error.message || "Unable to generate MCQs.",
    });
  }
};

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

const getMyMCQAttempts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         ma.id,
         ma.question_id,
         mq.question,
         ma.selected_option,
         ma.is_correct,
         mq.correct_option,
         mq.explanation,
         ma.created_at
       FROM mcq_attempts ma
       JOIN mcq_questions mq ON mq.id = ma.question_id
       WHERE ma.user_id = $1
       ORDER BY ma.created_at DESC, ma.id DESC`,
      [req.user.id]
    );

    res.status(200).json({
      attempts: result.rows,
    });
  } catch (error) {
    console.error("Get MCQ attempts error:", error);

    res.status(500).json({
      message: "Failed to fetch MCQ attempt history",
    });
  }
};

// Submit MCQ answer
const submitMCQAnswer = async (req, res) => {
  try {
    const { question_id, selected_option } = req.body;
    const user_id = req.user.id;

    if (
      !Number.isInteger(Number(question_id)) ||
      Number(question_id) <= 0 ||
      typeof selected_option !== "string" ||
      !["A", "B", "C", "D"].includes(selected_option.toUpperCase())
    ) {
      return res.status(400).json({
        message: "A valid question ID and option (A, B, C, or D) are required",
      });
    }

    // Get correct answer
    const questionResult = await pool.query(
      `SELECT id, correct_option, explanation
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
    const explanation = questionResult.rows[0].explanation;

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
      explanation,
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
  getMyMCQAttempts,
  submitMCQAnswer,
  generateMCQs,
};