const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  getExercises,
  getMyPracticeAttempts,
  submitPracticeAttempt,
} = require("../controllers/practiceController");

const router = express.Router();
const validTypes = ["sql", "coding"];

router.use(authMiddleware);
router.param("type", (req, res, next, type) => {
  if (!validTypes.includes(type)) {
    return res.status(404).json({ message: "Practice module not found." });
  }
  next();
});
router.get("/:type", getExercises);
router.get("/:type/attempts", getMyPracticeAttempts);
router.post("/:type/attempts", submitPracticeAttempt);

module.exports = router;
