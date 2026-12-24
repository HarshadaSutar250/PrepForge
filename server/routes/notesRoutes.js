const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  getMyNotes,
  createNote,
  updateNote,
  deleteNote,
} = require("../controllers/notesController");

const router = express.Router();
router.use(authMiddleware);
router.get("/", getMyNotes);
router.post("/", createNote);
router.patch("/:id", updateNote);
router.delete("/:id", deleteNote);

module.exports = router;
