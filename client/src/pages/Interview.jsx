
import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import "./Interview.css";

function Interview() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [attempts, setAttempts] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");

  // Fetch questions when the page loads
  useEffect(() => {
    fetchQuestions();
    fetchAttemptHistory();
  }, []);

  const fetchQuestions = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("Please login again.");
        setLoading(false);
        return;
      }

      const response = await apiFetch(
        "http://localhost:5000/api/questions",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      console.log("Questions response:", data);

      if (!response.ok) {
        setMessage(data.message || "Unable to load questions");
        return;
      }

      setQuestions(data.questions || []);
    } catch (error) {
      console.error("Error loading questions:", error);
      setMessage("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAttemptHistory = async () => {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setHistoryError("Please sign in again to view your history.");
        return;
      }

      const response = await apiFetch(
        "http://localhost:5000/api/questions/attempts",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load interview history.");
      }

      setAttempts(data.attempts || []);
    } catch (error) {
      console.error("Interview history error:", error);
      setHistoryError(error.message || "Unable to load interview history.");
    } finally {
      setHistoryLoading(false);
    }
  };

  // Get unique categories dynamically
  const categories = [
    ...new Set(
      questions
        .map((question) => question.category)
        .filter((category) => category && category.trim())
    ),
  ].sort((a, b) => a.localeCompare(b));

  // Get unique difficulty levels dynamically
  const difficulties = [
    ...new Set(
      questions
        .map((question) => question.difficulty)
        .filter((difficulty) => difficulty && difficulty.trim())
    ),
  ].sort((a, b) => a.localeCompare(b));

  // Apply search, category and difficulty filters together
  const filteredQuestions = questions.filter((question) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !search ||
      (question.title || "").toLowerCase().includes(search) ||
      (question.description || "").toLowerCase().includes(search) ||
      (question.category || "").toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All" ||
      (question.category || "").toLowerCase() ===
        selectedCategory.toLowerCase();

    const matchesDifficulty =
      selectedDifficulty === "All" ||
      (question.difficulty || "").toLowerCase() ===
        selectedDifficulty.toLowerCase();

    return (
      matchesSearch &&
      matchesCategory &&
      matchesDifficulty
    );
  });

  // Clear all filters
  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setSelectedDifficulty("All");
  };

  // Check whether any filter is active
  const filtersApplied =
    searchTerm !== "" ||
    selectedCategory !== "All" ||
    selectedDifficulty !== "All";

  // Open a question and retrieve the user's previous answer
  const handleAnswerQuestion = async (question) => {
    setSelectedQuestion(question);
    setAnswer("");
    setSubmitted(false);
    setIsEditing(false);
    setMessage("");
    setLoadingAnswer(true);

    try {
      const token = localStorage.getItem("token");

      const response = await apiFetch(
        `http://localhost:5000/api/questions/${question.id}/answer`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      console.log("Previous answer:", data);

      if (!response.ok) {
        setMessage(
          data.message || "Unable to load previous answer"
        );
        return;
      }

      if (data.attempt) {
        setAnswer(data.attempt.answer || "");
        setSubmitted(true);
        setIsEditing(false);
      } else {
        setAnswer("");
        setSubmitted(false);
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Error loading answer:", error);
      setMessage("Unable to load previous answer.");
    } finally {
      setLoadingAnswer(false);
    }
  };

  // Close the selected question
  const handleCloseQuestion = () => {
    setSelectedQuestion(null);
    setAnswer("");
    setSubmitted(false);
    setIsEditing(false);
    setMessage("");
  };

  // Submit an answer
  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      setMessage("Please write an answer before submitting.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await apiFetch(
        "http://localhost:5000/api/questions/answer",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            question_id: selectedQuestion.id,
            answer: answer.trim(),
          }),
        }
      );

      const data = await response.json();

      console.log("Submit answer response:", data);

      if (!response.ok) {
        setMessage(data.message || "Failed to submit answer");
        return;
      }

      setSubmitted(true);
      setIsEditing(false);
      setMessage("Answer submitted successfully! 🎉");
      await fetchAttemptHistory();
    } catch (error) {
      console.error("Submit answer error:", error);
      setMessage("Unable to connect to server.");
    }
  };

  return (
    <div className="interview-page">

      {/* Header */}
      <div className="interview-header">
        <div>
          <h1>Interview Preparation</h1>
          <p>
            Practice commonly asked technical interview questions.
          </p>
        </div>

        <div className="interview-header-actions">
          <a className="back-button" href="/">
            ← Dashboard
          </a>
          <div className="question-count">
            {filteredQuestions.length} of {questions.length} Questions
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="loading">
          Loading questions...
        </div>
      )}

      {/* Error */}
      {message && !selectedQuestion && (
        <div className="error-message">
          {message}
        </div>
      )}

      {/* Question List */}
      {!loading && !selectedQuestion && questions.length > 0 && (
        <>

          {/* Search and Filters */}
          <div className="interview-filters">

            {/* Search */}
            <div className="search-box">
              <span className="search-icon">⌕</span>

              <input
                type="text"
                placeholder="Search questions, keywords or topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search interview questions"
              />
            </div>

            {/* Category Filter */}
            <select
              className="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            {/* Difficulty Filter */}
            <select
              className="category-filter"
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
            >
              <option value="All">All Difficulties</option>

              {difficulties.map((difficulty) => (
                <option key={difficulty} value={difficulty}>
                  {difficulty}
                </option>
              ))}
            </select>

            {/* Clear Filters */}
            <button
              type="button"
              className="clear-filters-button"
              onClick={handleClearFilters}
              disabled={!filtersApplied}
            >
              Clear Filters
            </button>
          </div>

          {/* Filter Result Count */}
          <p className="filter-result-count">
            Showing {filteredQuestions.length} of {questions.length} questions
          </p>

          {/* No Matching Questions */}
          {filteredQuestions.length === 0 && (
            <div className="empty-message">
              <h3>No matching questions found.</h3>

              <p>
                Try another search term or change your filters.
              </p>

              <button
                type="button"
                className="clear-filters-button"
                onClick={handleClearFilters}
              >
                Show All Questions
              </button>
            </div>
          )}

          {/* Filtered Questions */}
          {filteredQuestions.length > 0 && (
            <div className="questions-container">
              {filteredQuestions.map((question, index) => (
                <div
                  className="question-card"
                  key={question.id}
                >
                  <div className="question-top">
                    <span className="question-number">
                      Question {index + 1}
                    </span>

                    <span className="difficulty">
                      {question.difficulty}
                    </span>
                  </div>

                  <h2>{question.title}</h2>

                  <p className="question-description">
                    {question.description}
                  </p>

                  <div className="question-category">
                    {question.category}
                  </div>

                  <button
                    className="answer-button"
                    onClick={() => handleAnswerQuestion(question)}
                  >
                    Answer Question →
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* No Questions in Database */}
      {!loading && questions.length === 0 && !message && (
        <div className="empty-message">
          No questions available.
        </div>
      )}

      {/* Answer Screen */}
      {selectedQuestion && (
        <div className="answer-section">

          <button
            className="back-button"
            onClick={handleCloseQuestion}
          >
            ← Back to Questions
          </button>

          <div className="answer-card">

            <div className="question-top">
              <span className="question-number">
                Interview Question
              </span>

              <span className="difficulty">
                {selectedQuestion.difficulty}
              </span>
            </div>

            <h2>{selectedQuestion.title}</h2>

            <p className="question-description">
              {selectedQuestion.description}
            </p>

            <div className="question-category">
              {selectedQuestion.category}
            </div>

            {/* Loading Previous Answer */}
            {loadingAnswer ? (
              <div className="loading">
                Loading your previous answer...
              </div>
            ) : (
              <>
                <div className="answer-area">
                  <label htmlFor="answer">
                    Your Answer
                  </label>

                  <textarea
                    id="answer"
                    placeholder="Write your answer here..."
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    rows="8"
                    disabled={submitted && !isEditing}
                  />
                </div>

                {/* Submit Answer */}
                {(!submitted || isEditing) && (
                  <button
                    className="submit-answer-button"
                    onClick={handleSubmitAnswer}
                  >
                    {isEditing ? "Submit New Attempt →" : "Submit Answer →"}
                  </button>
                )}

                {/* Saved Answer */}
                {submitted && (
                  <div className="success-message">
                    <div>
                      🎉 Your answer is saved!
                    </div>

                    <p>
                      Your previous submissions remain in the history below.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(true);
                        setSubmitted(false);
                        setMessage("");
                      }}
                    >
                      Edit & Submit Another Attempt
                    </button>

                    <button type="button" onClick={handleCloseQuestion}>
                      Back to Questions
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Answer Messages */}
            {message && (
              <div className="message">
                {message}
              </div>
            )}

          </div>
        </div>
      )}

      <section className="attempt-history" aria-labelledby="attempt-history-heading">
        <div className="attempt-history-heading">
          <h2 id="attempt-history-heading">Your Interview Submissions</h2>
          <span>{attempts.length} saved</span>
        </div>

        {historyLoading && (
          <p className="attempt-history-state" role="status">
            Loading your submissions...
          </p>
        )}

        {historyError && (
          <div className="attempt-history-error" role="alert">
            <span>{historyError}</span>
            <button type="button" onClick={fetchAttemptHistory}>
              Retry
            </button>
          </div>
        )}

        {!historyLoading && !historyError && attempts.length === 0 && (
          <p className="attempt-history-state">
            You have not submitted an interview answer yet.
          </p>
        )}

        {attempts.length > 0 && (
          <div className="attempt-history-list">
            {attempts.map((attempt) => (
              <article className="attempt-history-item" key={attempt.id}>
                <h3>{attempt.question_title}</h3>
                <p className="attempt-answer">{attempt.answer}</p>
                <p>Score: {attempt.score ?? "Not scored"}</p>
                <p className="attempt-feedback">
                  <strong>Feedback:</strong>{" "}
                  {attempt.feedback || "No feedback provided."}
                </p>
                <time dateTime={attempt.created_at}>
                  {new Date(attempt.created_at).toLocaleString()}
                </time>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Interview;
