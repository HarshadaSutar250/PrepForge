const pool = require("../config/db");

const isValidNoteId = (id) =>
  typeof id === "string" &&
  /^\d+$/.test(id) &&
  BigInt(id) > 0n &&
  BigInt(id) <= 9223372036854775807n;

const getMyNotes = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, content, category, created_at, updated_at
       FROM study_notes
       WHERE user_id = $1
       ORDER BY updated_at DESC, id DESC`,
      [req.user.id]
    );
    res.status(200).json({ notes: result.rows });
  } catch (error) {
    console.error("Get study notes error:", error);
    res.status(500).json({ message: "Failed to fetch study notes" });
  }
};

const createNote = async (req, res) => {
  const body =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body
      : {};
  const { title, content, category } = body;
  if (typeof category !== "undefined" && typeof category !== "string") {
    return res.status(400).json({ message: "Category must be text." });
  }
  const normalizedTitle = typeof title === "string" ? title.trim() : "";
  const normalizedContent = typeof content === "string" ? content.trim() : "";
  const normalizedCategory =
    typeof category === "string" ? category.trim() : "";

  if (!normalizedTitle || normalizedTitle.length > 120) {
    return res.status(400).json({
      message: "A note title of 1 to 120 characters is required.",
    });
  }
  if (!normalizedContent || normalizedContent.length > 20000) {
    return res.status(400).json({
      message: "Note content must be between 1 and 20,000 characters.",
    });
  }
  if (normalizedCategory.length > 60) {
    return res.status(400).json({
      message: "Category must be 60 characters or fewer.",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO study_notes (user_id, title, content, category)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, content, category, created_at, updated_at`,
      [req.user.id, normalizedTitle, normalizedContent, normalizedCategory]
    );
    res.status(201).json({ note: result.rows[0] });
  } catch (error) {
    console.error("Create study note error:", error);
    res.status(500).json({ message: "Failed to save study note" });
  }
};

const updateNote = async (req, res) => {
  if (!isValidNoteId(req.params.id)) {
    return res.status(400).json({ message: "A valid note ID is required." });
  }

  const body =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body
      : {};
  const { title, content, category } = body;
  if (typeof category !== "undefined" && typeof category !== "string") {
    return res.status(400).json({ message: "Category must be text." });
  }
  const normalizedTitle = typeof title === "string" ? title.trim() : "";
  const normalizedContent = typeof content === "string" ? content.trim() : "";
  const normalizedCategory =
    typeof category === "string" ? category.trim() : "";

  if (!normalizedTitle || normalizedTitle.length > 120) {
    return res.status(400).json({
      message: "A note title of 1 to 120 characters is required.",
    });
  }
  if (!normalizedContent || normalizedContent.length > 20000) {
    return res.status(400).json({
      message: "Note content must be between 1 and 20,000 characters.",
    });
  }
  if (normalizedCategory.length > 60) {
    return res.status(400).json({
      message: "Category must be 60 characters or fewer.",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE study_notes
       SET title = $3, content = $4, category = $5, updated_at = NOW()
       WHERE id = $1 AND user_id = $2
       RETURNING id, title, content, category, created_at, updated_at`,
      [req.params.id, req.user.id, normalizedTitle, normalizedContent, normalizedCategory]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Study note not found." });
    }
    res.status(200).json({ note: result.rows[0] });
  } catch (error) {
    console.error("Update study note error:", error);
    res.status(500).json({ message: "Failed to update study note" });
  }
};

const deleteNote = async (req, res) => {
  if (!isValidNoteId(req.params.id)) {
    return res.status(400).json({ message: "A valid note ID is required." });
  }

  try {
    const result = await pool.query(
      "DELETE FROM study_notes WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Study note not found." });
    }
    res.status(200).json({ message: "Study note deleted." });
  } catch (error) {
    console.error("Delete study note error:", error);
    res.status(500).json({ message: "Failed to delete study note" });
  }
};

module.exports = { getMyNotes, createNote, updateNote, deleteNote };
