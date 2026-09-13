import { useEffect, useState } from "react";
import "./MCQ.css";

function MCQ() {
  const [mcqs, setMcqs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");
  const [result, setResult] = useState(null);
  const [answeredQuestions, setAnsweredQuestions] = useState({});
  const [score, setScore] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // =========================
  // FETCH MCQs
  // =========================

  useEffect(() => {
    const fetchMCQs = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/mcqs",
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

        setMcqs(data.mcqs || []);
      } catch (error) {
        console.error("MCQ fetch error:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMCQs();
  }, [token]);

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
      const response = await fetch(
        "http://localhost:5000/api/mcqs/answer",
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
        },
      }));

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

          {isLastQuestion &&
            answeredQuestions[
              currentQuestion.id
            ] && (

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

      </div>

    </div>
  );
}

export default MCQ;