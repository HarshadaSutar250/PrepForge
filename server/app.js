const express = require("express");
const cors = require("cors");
require("./config/db");

const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const questionRoutes = require("./routes/questionRoutes");
const mcqRoutes = require("./routes/mcqRoutes");
const practiceRoutes = require("./routes/practiceRoutes");
const notesRoutes = require("./routes/notesRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("🚀 PrepForge Backend Running");
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/mcqs", mcqRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/notes", notesRoutes);

module.exports = app;