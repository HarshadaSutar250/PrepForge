import { useCallback, useEffect, useState } from "react";
import { API_BASE, apiFetch } from "../api";
import "./MCQ.css";

function MCQ() {
  const [mcqs, setMcqs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");
  const [result, setResult] = useState(null);
  const [answeredQuestions, setAnsweredQuestions] = useState({});
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState([]);
  const [historyError, setHistoryError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generatingMCQs, setGeneratingMCQs] = useState(false);
  const [generationSubject, setGenerationSubject] = useState("");
  const [generationDifficulty, setGenerationDifficulty] = useState("Intermediate");
  const [generationCount, setGenerationCount] = useState(5);

  const token = localStorage.getItem("token");

  const fetchAttempts = useCallback(async (questionList) => {
    setHistoryError("");

    try {
      const response = await apiFetch(
        `${API_BASE}/api/mcqs/attempts`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch MCQ history");
      }

      const loadedAttempts = data.attempts || [];
      const latestByQuestion = {};

      for (const attempt of loadedAttempts) {
        if (!latestByQuestion[attempt.question_id]) {
          latestByQuestion[attempt.question_id] = {
            selectedOption: attempt.selected_option,
            isCorrect: attempt.is_correct,
            correctOption: attempt.correct_option,
            explanation: attempt.explanation,
          };
        }
      }

      setAttempts(loadedAttempts);
      setAnsweredQuestions(latestByQuestion);
      setScore(
        Object.values(latestByQuestion).filter((attempt) => attempt.isCorrect)
          .length
      );

      const firstAnswer = questionList[0]
        ? latestByQuestion[questionList[0].id]
        : null;
      if (firstAnswer) {
        setSelectedOption(firstAnswer.selectedOption);
        setResult({
          type: firstAnswer.isCorrect ? "correct" : "incorrect",
          message: firstAnswer.isCorrect
            ? "Correct answer! 🎉"
            : "Incorrect answer ❌",
          correctOption: firstAnswer.correctOption,
          explanation: firstAnswer.explanation,
        });
      }
    } catch (requestError) {
      console.error("MCQ history fetch error:", requestError);
      setHistoryError(requestError.message || "Unable to load MCQ history.");
    }
  }, [token]);

  // =========================
  // FETCH MCQs
  // =========================

  useEffect(() => {
    const fetchMCQs = async () => {
      try {
        const response = await apiFetch(
          `${API_BASE}/api/mcqs`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch MCQs"
          );
        }

        const loadedQuestions = data.mcqs || [];
        setMcqs(loadedQuestions);
        await fetchAttempts(loadedQuestions);
      } catch (error) {
        console.error("MCQ fetch error:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMCQs();
  }, [fetchAttempts, token]);

  const handleGenerateMCQs = async () => {
    if (!generationSubject.trim()) {
      setError("Enter a subject before generating MCQs.");
      return;
    }

    setGeneratingMCQs(true);
    setError("");

    try {
      const response = await apiFetch(`${API_BASE}/api/mcqs/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: generationSubject.trim(),
          difficulty: generationDifficulty,
          count: Number(generationCount),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to generate MCQs.");
      }

      setMcqs((current) => [...(data.mcqs || []), ...current]);
      setCurrentIndex(0);
      setSelectedOption("");
      setResult(null);
    } catch (generationError) {
      console.error("Generate MCQ error:", generationError);
      setError(generationError.message || "Unable to generate MCQs.");
    } finally {
      setGeneratingMCQs(false);
    }
  };

  // =========================
  // SUBMIT ANSWER
  // =========================

  const handleSubmit = async () => {
    if (!selectedOption) {
      setResult({
        type: "warning",
        message: "Please select an option first.",
      });

      return;
    }

    // Prevent submitting the same question again
    if (answeredQuestions[mcqs[currentIndex].id]) {
      return;
    }

    try {
      const response = await apiFetch(
        `${API_BASE}/api/mcqs/answer`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            question_id: mcqs[currentIndex].id,
            selected_option: selectedOption,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to submit answer"
        );
      }

      // Save answered question
      setAnsweredQuestions((prev) => ({
        ...prev,
        [mcqs[currentIndex].id]: {
          selectedOption,
          isCorrect: data.isCorrect,
          correctOption: data.correctOption,
          explanation: data.explanation,
        },
      }));
      setAttempts((previousAttempts) => [
        {
          ...data.attempt,
          question: currentQuestion.question,
          correct_option: data.correctOption,
          explanation: data.explanation,
        },
        ...previousAttempts,
      ]);

      // Update score
      if (data.isCorrect) {
        setScore((prev) => prev + 1);
      }

      // Show result
      setResult({
        type: data.isCorrect ? "correct" : "incorrect",
        message: data.isCorrect
          ? "Correct answer! 🎉"
          : "Incorrect answer ❌",
        correctOption: data.correctOption,
        explanation: data.explanation,
      });

    } catch (error) {
      console.error("MCQ submit error:", error);

      setResult({
        type: "warning",
        message: error.message,
      });
    }
  };

  // =========================
  // NEXT QUESTION
  // =========================

  const handleNext = () => {
    if (currentIndex < mcqs.length - 1) {
      const nextIndex = currentIndex + 1;

      setCurrentIndex(nextIndex);

      const previousAnswer =
        answeredQuestions[mcqs[nextIndex].id];

      if (previousAnswer) {
        setSelectedOption(previousAnswer.selectedOption);

        setResult({
          type: previousAnswer.isCorrect
            ? "correct"
            : "incorrect",
          message: previousAnswer.isCorrect
            ? "Correct answer! 🎉"
            : "Incorrect answer ❌",
          correctOption: previousAnswer.correctOption,
          explanation: previousAnswer.explanation,
        });
      } else {
        setSelectedOption("");
        setResult(null);
      }
    }
  };

  // =========================
  // PREVIOUS QUESTION
  // =========================

  const handlePrevious = () => {
    if (currentIndex > 0) {
      const previousIndex = currentIndex - 1;

      setCurrentIndex(previousIndex);

      const previousAnswer =
        answeredQuestions[mcqs[previousIndex].id];

      if (previousAnswer) {
        setSelectedOption(previousAnswer.selectedOption);

        setResult({
          type: previousAnswer.isCorrect
            ? "correct"
            : "incorrect",
          message: previousAnswer.isCorrect
            ? "Correct answer! 🎉"
            : "Incorrect answer ❌",
          correctOption: previousAnswer.correctOption,
          explanation: previousAnswer.explanation,
        });
      } else {
        setSelectedOption("");
        setResult(null);
      }
    }
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className="mcq-page">
        <div className="mcq-container">
          <p className="loading-text">
            Loading MCQs...
          </p>
        </div>
      </div>
    );
  }

  // =========================
  // ERROR
  // =========================

  if (error) {
    return (
      <div className="mcq-page">
        <div className="mcq-container">

          <div className="error-box">

            <h2>
              Unable to load MCQs
            </h2>

            <p>
              {error}
            </p>

          </div>

        </div>
      </div>
    );
  }

  // =========================
  // NO MCQs
  // =========================

  if (mcqs.length === 0) {
    return (
      <div className="mcq-page">
        <div className="mcq-container">

          <div className="error-box">

            <h2>
              No MCQs available
            </h2>

            <p>
              Please add some questions to the database.
            </p>

          </div>

        </div>
      </div>
    );
  }

  const currentQuestion =
    mcqs[currentIndex];

  const isLastQuestion =
    currentIndex === mcqs.length - 1;

  const isFirstQuestion =
    currentIndex === 0;
  const allQuestionsAnswered =
    Object.keys(answeredQuestions).length >= mcqs.length;

  // =========================
  // MCQ PAGE
  // =========================

  return (
    <div className="mcq-page">

      <div className="mcq-container">

        {/* HEADER */}

        <div className="mcq-header">

          <div>

            <h1>
              MCQ Practice
            </h1>

            <p>
              Test your technical knowledge
            </p>

          </div>

          <div className="question-count">
            Question {currentIndex + 1} / {mcqs.length}
          </div>

        </div>

        <p className="mcq-dashboard-link">
          <a href="/">← Dashboard</a>
        </p>

        <section className="mcq-generator" aria-labelledby="mcq-generate-heading">
          <div>
            <h2 id="mcq-generate-heading">Generate MCQs with Gemini</h2>
            <p>Create fresh questions for any subject.</p>
          </div>
          <div className="mcq-generator-fields">
            <input
              type="text"
              value={generationSubject}
              onChange={(event) => setGenerationSubject(event.target.value)}
              placeholder="Subject, for example: JavaScript"
              aria-label="MCQ subject"
            />
            <select
              value={generationDifficulty}
              onChange={(event) => setGenerationDifficulty(event.target.value)}
              aria-label="Generated MCQ difficulty"
            >
              <option>Easy</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
            <select
              value={generationCount}
              onChange={(event) => setGenerationCount(Number(event.target.value))}
              aria-label="Number of MCQs"
            >
              {[3, 5, 8, 10].map((count) => (
                <option key={count} value={count}>{count}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleGenerateMCQs}
              disabled={generatingMCQs}
            >
              {generatingMCQs ? "Generating..." : "Generate"}
            </button>
          </div>
        </section>

        {/* PROGRESS */}

        <div className="progress-bar">

          <div
            className="progress-fill"
            style={{
              width: `${
                ((currentIndex + 1) / mcqs.length) * 100
              }%`,
            }}
          ></div>

        </div>


        {/* QUESTION CARD */}

        <div className="question-card">

          {/* CATEGORY + DIFFICULTY */}

          <div className="question-meta">

            {currentQuestion.category && (
              <span>
                {currentQuestion.category}
              </span>
            )}

            {currentQuestion.difficulty && (
              <span>
                {currentQuestion.difficulty}
              </span>
            )}

          </div>


          {/* QUESTION */}

          <h2>
            {currentIndex + 1}.{" "}
            {currentQuestion.question}
          </h2>


          {/* OPTIONS */}

          <div className="options-container">

            {/* OPTION A */}

            <label
              className={`option ${
                selectedOption === "A"
                  ? "selected"
                  : ""
              }`}
            >

              <input
                type="radio"
                name="mcq-option"
                value="A"
                checked={
                  selectedOption === "A"
                }
                disabled={
                  !!answeredQuestions[
                    currentQuestion.id
                  ]
                }
                onChange={(e) =>
                  setSelectedOption(
                    e.target.value
                  )
                }
              />

              <span className="option-letter">
                A
              </span>

              <span>
                {currentQuestion.option_a}
              </span>

            </label>


            {/* OPTION B */}

            <label
              className={`option ${
                selectedOption === "B"
                  ? "selected"
                  : ""
              }`}
            >

              <input
                type="radio"
                name="mcq-option"
                value="B"
                checked={
                  selectedOption === "B"
                }
                disabled={
                  !!answeredQuestions[
                    currentQuestion.id
                  ]
                }
                onChange={(e) =>
                  setSelectedOption(
                    e.target.value
                  )
                }
              />

              <span className="option-letter">
                B
              </span>

              <span>
                {currentQuestion.option_b}
              </span>

            </label>


            {/* OPTION C */}

            <label
              className={`option ${
                selectedOption === "C"
                  ? "selected"
                  : ""
              }`}
            >

              <input
                type="radio"
                name="mcq-option"
                value="C"
                checked={
                  selectedOption === "C"
                }
                disabled={
                  !!answeredQuestions[
                    currentQuestion.id
                  ]
                }
                onChange={(e) =>
                  setSelectedOption(
                    e.target.value
                  )
                }
              />

              <span className="option-letter">
                C
              </span>

              <span>
                {currentQuestion.option_c}
              </span>

            </label>


            {/* OPTION D */}

            <label
              className={`option ${
                selectedOption === "D"
                  ? "selected"
                  : ""
              }`}
            >

              <input
                type="radio"
                name="mcq-option"
                value="D"
                checked={
                  selectedOption === "D"
                }
                disabled={
                  !!answeredQuestions[
                    currentQuestion.id
                  ]
                }
                onChange={(e) =>
                  setSelectedOption(
                    e.target.value
                  )
                }
              />

              <span className="option-letter">
                D
              </span>

              <span>
                {currentQuestion.option_d}
              </span>

            </label>

          </div>


          {/* RESULT */}

          {result && (

            <div
              className={`result-box ${result.type}`}
            >

              <strong>
                {result.message}
              </strong>

              {result.type === "incorrect" && (
                <p>
                  Correct answer:{" "}
                  <strong>
                    Option {result.correctOption}
                  </strong>
                </p>
              )}
              {result.explanation && (
                <p className="mcq-explanation">
                  Explanation: {result.explanation}
                </p>
              )}

            </div>

          )}


          {/* BUTTONS */}

          <div className="button-container">

            {/* PREVIOUS */}

            <button
              className="previous-button"
              onClick={handlePrevious}
              disabled={isFirstQuestion}
            >
              ← Previous
            </button>


            {/* SUBMIT */}

            {!answeredQuestions[
              currentQuestion.id
            ] && (

              <button
                className="submit-button"
                onClick={handleSubmit}
              >
                Submit Answer
              </button>

            )}


            {/* NEXT */}

            {!isLastQuestion && (
              <button
                className="next-button"
                onClick={handleNext}
                disabled={
                  !answeredQuestions[
                    currentQuestion.id
                  ]
                }
              >
                Next Question →
              </button>
            )}

          </div>


          {/* COMPLETION MESSAGE */}

          {allQuestionsAnswered && (

              <div className="completion-box">

                <h3>
                  🎉 You completed all MCQs!
                </h3>

                <p>
                  Your score:{" "}
                  <strong>
                    {score} / {mcqs.length}
                  </strong>
                </p>

                <p>
                  Great work! Keep practicing to
                  improve your technical knowledge.
                </p>

              </div>

          )}

        </div>

        <section className="mcq-history" aria-labelledby="mcq-history-heading">
          <div className="mcq-history-heading">
            <h2 id="mcq-history-heading">Previous Attempts</h2>
            <span>{attempts.length} saved</span>
          </div>

          {historyError && (
            <div className="mcq-history-error" role="alert">
              <span>{historyError}</span>
              <button type="button" onClick={() => fetchAttempts(mcqs)}>
                Retry
              </button>
            </div>
          )}

          {!historyError && attempts.length === 0 && (
            <p className="mcq-history-empty">No MCQ attempts yet.</p>
          )}

          {attempts.length > 0 && (
            <>
              <p className="mcq-history-score">
                Latest score: {score} / {mcqs.length} questions correct
              </p>
              <div className="mcq-history-list">
                {attempts.map((attempt) => (
                  <article className="mcq-history-item" key={attempt.id}>
                    <h3>{attempt.question}</h3>
                    <p>
                      Your answer: Option {attempt.selected_option}
                    </p>
                    <p>
                      Score: {attempt.is_correct ? "1 / 1" : "0 / 1"} —{" "}
                      {attempt.is_correct ? "Correct" : "Incorrect"}
                    </p>
                    {!attempt.is_correct && (
                      <p>Correct answer: Option {attempt.correct_option}</p>
                    )}
                    {attempt.explanation && (
                      <p>Explanation: {attempt.explanation}</p>
                    )}
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

      </div>

    </div>
  );
}

export default MCQ;