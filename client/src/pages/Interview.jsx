import { useEffect, useState } from "react";
import "./Interview.css";

function Interview() {

  const [questions, setQuestions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");

  const [selectedQuestion, setSelectedQuestion] = useState(null);

  const [answer, setAnswer] = useState("");

  const [submitted, setSubmitted] = useState(false);

  const [loadingAnswer, setLoadingAnswer] = useState(false);


  // =====================================================
  // FETCH QUESTIONS
  // =====================================================

  useEffect(() => {
    fetchQuestions();
  }, []);


  const fetchQuestions = async () => {

    try {

      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("Please login again.");
        setLoading(false);
        return;
      }

      const response = await fetch(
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

        setMessage(
          data.message || "Unable to load questions"
        );

        setLoading(false);

        return;
      }

      setQuestions(data.questions || []);

    } catch (error) {

      console.error(
        "Error loading questions:",
        error
      );

      setMessage(
        "Unable to connect to server."
      );

    } finally {

      setLoading(false);

    }
  };


  // =====================================================
  // OPEN QUESTION
  // =====================================================

  const handleAnswerQuestion = async (question) => {

    setSelectedQuestion(question);

    setAnswer("");

    setSubmitted(false);

    setMessage("");

    setLoadingAnswer(true);


    try {

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/questions/${question.id}/answer`,
        {
          method: "GET",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );


      const data = await response.json();

      console.log(
        "Previous answer:",
        data
      );


      if (!response.ok) {

        setMessage(
          data.message ||
          "Unable to load previous answer"
        );

        return;
      }


      // =================================================
      // PREVIOUS ANSWER EXISTS
      // =================================================

      if (data.attempt) {

        setAnswer(
          data.attempt.answer || ""
        );

        setSubmitted(true);

      } else {

        setAnswer("");

        setSubmitted(false);

      }

    } catch (error) {

      console.error(
        "Error loading answer:",
        error
      );

      setMessage(
        "Unable to load previous answer."
      );

    } finally {

      setLoadingAnswer(false);

    }
  };


  // =====================================================
  // CLOSE QUESTION
  // =====================================================

  const handleCloseQuestion = () => {

    setSelectedQuestion(null);

    setAnswer("");

    setSubmitted(false);

    setMessage("");

  };


  // =====================================================
  // SUBMIT ANSWER
  // =====================================================

  const handleSubmitAnswer = async () => {

    if (!answer.trim()) {

      setMessage(
        "Please write an answer before submitting."
      );

      return;
    }


    try {

      const token = localStorage.getItem("token");


      const response = await fetch(
        "http://localhost:5000/api/questions/answer",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",

            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({

            question_id:
              selectedQuestion.id,

            answer:
              answer.trim(),

          }),
        }
      );


      const data = await response.json();

      console.log(
        "Submit answer response:",
        data
      );


      if (!response.ok) {

        setMessage(
          data.message ||
          "Failed to submit answer"
        );

        return;
      }


      setSubmitted(true);

      setMessage(
        "Answer submitted successfully! 🎉"
      );


    } catch (error) {

      console.error(
        "Submit answer error:",
        error
      );

      setMessage(
        "Unable to connect to server."
      );

    }
  };


  return (

    <div className="interview-page">


      {/* =================================================
          HEADER
      ================================================= */}

      <div className="interview-header">

        <div>

          <h1>
            Interview Preparation
          </h1>

          <p>
            Practice commonly asked technical
            interview questions.
          </p>

        </div>


        <div className="question-count">

          {questions.length} Questions

        </div>

      </div>


      {/* =================================================
          LOADING QUESTIONS
      ================================================= */}

      {loading && (

        <div className="loading">

          Loading questions...

        </div>

      )}


      {/* =================================================
          ERROR
      ================================================= */}

      {message && !selectedQuestion && (

        <div className="error-message">

          {message}

        </div>

      )}


      {/* =================================================
          EMPTY
      ================================================= */}

      {!loading &&
        questions.length === 0 &&
        !message && (

          <div className="empty-message">

            No questions available.

          </div>

      )}


      {/* =================================================
          QUESTION LIST
      ================================================= */}

      {!selectedQuestion && (

        <div className="questions-container">

          {questions.map(
            (question, index) => (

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


                <h2>

                  {question.title}

                </h2>


                <p className="question-description">

                  {question.description}

                </p>


                <div className="question-category">

                  {question.category}

                </div>


                <button
                  className="answer-button"
                  onClick={() =>
                    handleAnswerQuestion(
                      question
                    )
                  }
                >

                  Answer Question →

                </button>

              </div>

            )
          )}

        </div>

      )}


      {/* =================================================
          ANSWER SCREEN
      ================================================= */}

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


            <h2>

              {selectedQuestion.title}

            </h2>


            <p className="question-description">

              {selectedQuestion.description}

            </p>


            <div className="question-category">

              {selectedQuestion.category}

            </div>


            {/* =========================================
                LOADING PREVIOUS ANSWER
            ========================================= */}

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
                    onChange={(e) =>
                      setAnswer(e.target.value)
                    }
                    rows="8"
                    disabled={submitted}
                  />

                </div>


                {/* =======================================
                    SUBMIT
                ======================================= */}

                {!submitted && (

                  <button
                    className="submit-answer-button"
                    onClick={
                      handleSubmitAnswer
                    }
                  >

                    Submit Answer →

                  </button>

                )}


                {/* =======================================
                    PREVIOUS ANSWER
                ======================================= */}

                {submitted && (

                  <div className="success-message">

                    <div>

                      🎉 Your answer is saved!

                    </div>


                    <p>
                      You can come back to this
                      question anytime and your
                      previous answer will remain saved.
                    </p>


                    <button
                      onClick={
                        handleCloseQuestion
                      }
                    >

                      Back to Questions

                    </button>

                  </div>

                )}

              </>

            )}


            {/* =========================================
                MESSAGE
            ========================================= */}

            {message && (

              <div className="message">

                {message}

              </div>

            )}

          </div>

        </div>

      )}

    </div>

  );
}

export default Interview;