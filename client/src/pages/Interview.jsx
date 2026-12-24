
import { useEffect, useRef, useState } from "react";
import { API_BASE, apiFetch } from "../api";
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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const [attempts, setAttempts] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [sessionStatus, setSessionStatus] = useState("practice");
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [sessionAnswer, setSessionAnswer] = useState("");
  const [sessionMessage, setSessionMessage] = useState("");
  const [sessionQuestionVisible, setSessionQuestionVisible] = useState(false);
  const [sessionSubmitting, setSessionSubmitting] = useState(false);
  const speechSessionRef = useRef(0);
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [generationSubject, setGenerationSubject] = useState("");
  const [generationDifficulty, setGenerationDifficulty] = useState("Intermediate");
  const [generationCount, setGenerationCount] = useState(5);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");

  // Fetch questions when the page loads
  useEffect(() => {
    const cancelSpeech = () => {
      speechSessionRef.current += 1;
      window.speechSynthesis?.cancel();
      recognitionRef.current?.abort();
    };
    const handlePageHide = () => {
      cancelSpeech();
      setIsSpeaking(false);
    };

    fetchQuestions();
    fetchAttemptHistory();
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      cancelSpeech();
    };
  }, []);

  const stopQuestionSpeech = () => {
    speechSessionRef.current += 1;
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const startListening = (target) => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechError(
        "Speech recognition is not supported in this browser. Use Chrome or Edge."
      );
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognitionRef.current = recognition;
    setSpeechError("");

    recognition.onresult = (event) => {
      let finalText = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const part = event.results[index][0].transcript;
        if (event.results[index].isFinal) {
          finalText += part;
        }
      }

      const append = (current) => {
        const spoken = finalText.trim();
        if (!spoken) return current;
        return `${current}${current ? " " : ""}${spoken}`.trimStart();
      };

      if (target === "session") {
        setSessionAnswer(append);
      } else {
        setAnswer(append);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error !== "aborted") {
        setSpeechError(
          event.error === "not-allowed"
            ? "Microphone access was denied. Allow microphone access and try again."
            : `Speech recognition failed: ${event.error}`
        );
      }
    };
    recognition.onend = () => setIsListening(false);

    try {
      recognition.start();
      setIsListening(true);
    } catch (error) {
      setIsListening(false);
      setSpeechError("Unable to start the microphone. Please try again.");
      console.error("Speech recognition start error:", error);
    }
  };

  const speakQuestion = (question) => {
    if (!question) {
      return;
    }

    const synthesis = window.speechSynthesis;

    if (!synthesis || typeof window.SpeechSynthesisUtterance !== "function") {
      setSpeechError("Speech playback is not available in this browser.");
      return;
    }

    const questionText = [
      question.title,
      question.description,
    ]
      .filter((text) => typeof text === "string" && text.trim())
      .join(". ");

    if (!questionText) {
      setSpeechError("There is no question text available to read.");
      return;
    }

    const speechSession = speechSessionRef.current + 1;
    speechSessionRef.current = speechSession;
    setSpeechError("");

    try {
      synthesis.cancel();

      const utterance = new window.SpeechSynthesisUtterance(questionText);
      utterance.lang = "en-US";
      utterance.rate = 0.92;
      utterance.pitch = 1;
      const voices = synthesis.getVoices();
      const preferredVoice = voices.find(
        (voice) => voice.lang?.startsWith("en") && voice.localService
      ) || voices.find((voice) => voice.lang?.startsWith("en"));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      utterance.onend = () => {
        if (speechSessionRef.current === speechSession) {
          setIsSpeaking(false);
        }
      };
      utterance.onerror = (event) => {
        if (speechSessionRef.current !== speechSession) {
          return;
        }

        setIsSpeaking(false);
        setSpeechError(
          "Speech playback failed. Check your browser audio settings and try again."
        );
        console.error("Speech synthesis error:", event.error);
      };

      setIsSpeaking(true);
      synthesis.speak(utterance);
    } catch (error) {
      if (speechSessionRef.current === speechSession) {
        setIsSpeaking(false);
        setSpeechError("Unable to read the question aloud. Please try again.");
      }
      console.error("Unable to start speech synthesis:", error);
    }
  };

  const handleListenToQuestion = () => {
    speakQuestion(selectedQuestion);
  };

  const fetchQuestions = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("Please login again.");
        setLoading(false);
        return;
      }

      const response = await apiFetch(
        `${API_BASE}/api/questions`,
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

  const handleGenerateQuestions = async () => {
    if (!generationSubject.trim()) {
      setMessage("Enter a subject before generating questions.");
      return;
    }

    const token = localStorage.getItem("token");
    setGeneratingQuestions(true);
    setMessage("");

    try {
      const response = await apiFetch(`${API_BASE}/api/questions/generate`, {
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
        throw new Error(data.message || "Unable to generate questions.");
      }

      setQuestions((current) => [...(data.questions || []), ...current]);
      setSelectedCategory("All");
      setSelectedDifficulty("All");
      setSearchTerm("");
      setMessage(data.message);
    } catch (generationError) {
      console.error("Generate interview questions error:", generationError);
      setMessage(generationError.message || "Unable to generate questions.");
    } finally {
      setGeneratingQuestions(false);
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
        `${API_BASE}/api/questions/attempts`,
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
  const sessionQuestion = sessionQuestions[sessionIndex] || null;

  // Open a question and retrieve the user's previous answer
  const handleAnswerQuestion = async (question) => {
    stopQuestionSpeech();
    setSelectedQuestion(question);
    setAnswer("");
    setSubmitted(false);
    setIsEditing(false);
    setMessage("");
    setSpeechError("");
    setLoadingAnswer(true);

    try {
      const token = localStorage.getItem("token");

      const response = await apiFetch(
        `${API_BASE}/api/questions/${question.id}/answer`,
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
    stopQuestionSpeech();
    setSelectedQuestion(null);
    setAnswer("");
    setSubmitted(false);
    setIsEditing(false);
    setMessage("");
    setSpeechError("");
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
        `${API_BASE}/api/questions/answer`,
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
      setMessage(data.message || "Answer saved.");
      await fetchAttemptHistory();
    } catch (error) {
      console.error("Submit answer error:", error);
      setMessage("Unable to connect to server.");
    }
  };

  const handleStartInterviewSession = () => {
    if (questions.length === 0) {
      return;
    }

    const orderedQuestions = [...questions];
    stopQuestionSpeech();
    setSessionQuestions(orderedQuestions);
    setSessionIndex(0);
    setSessionAnswer("");
    setSessionMessage("");
    setSessionQuestionVisible(false);
    setSessionStatus("active");
    setSpeechError("");
    speakQuestion(orderedQuestions[0]);
  };

  const handleReturnToPractice = () => {
    stopQuestionSpeech();
    setSessionStatus("practice");
    setSessionQuestions([]);
    setSessionIndex(0);
    setSessionAnswer("");
    setSessionMessage("");
    setSessionQuestionVisible(false);
    void fetchAttemptHistory();
  };

  const handleSubmitSessionAnswer = async () => {
    const currentQuestion = sessionQuestions[sessionIndex];
    const trimmedAnswer = sessionAnswer.trim();

    if (!currentQuestion) {
      return;
    }

    if (!trimmedAnswer) {
      setSessionMessage("Please write an answer before submitting.");
      return;
    }

    setSessionSubmitting(true);
    setSessionMessage("");

    try {
      const token = localStorage.getItem("token");
      const response = await apiFetch(
        `${API_BASE}/api/questions/answer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            question_id: currentQuestion.id,
            answer: trimmedAnswer,
          }),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        setSessionMessage(data.message || "Failed to submit answer");
        return;
      }

      void fetchAttemptHistory();
      setSessionAnswer("");
      setSessionQuestionVisible(false);
      setSessionMessage("");

      const nextIndex = sessionIndex + 1;
      setSessionIndex(nextIndex);

      if (nextIndex === sessionQuestions.length) {
        stopQuestionSpeech();
        setSessionStatus("complete");
        setSpeechError("");
        return;
      }

      speakQuestion(sessionQuestions[nextIndex]);
    } catch (error) {
      console.error("Submit interview session answer error:", error);
      setSessionMessage("Unable to connect to server.");
    } finally {
      setSessionSubmitting(false);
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
            {sessionStatus === "practice"
              ? `${filteredQuestions.length} of ${questions.length} Questions`
              : sessionStatus === "active"
                ? `Question ${sessionIndex + 1} of ${sessionQuestions.length}`
                : "Session Complete"}
          </div>
          {sessionStatus === "practice" && !selectedQuestion && (
            <button
              type="button"
              className="start-interview-button"
              onClick={handleStartInterviewSession}
              disabled={loading || questions.length === 0}
            >
              Start Audio-First Interview
            </button>
          )}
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
      {sessionStatus === "practice" &&
        !loading &&
        !selectedQuestion && (
        <>
          <section className="gemini-generator" aria-labelledby="generate-heading">
            <div>
              <h2 id="generate-heading">Generate questions with Gemini</h2>
              <p>Create an interview set for any subject.</p>
            </div>
            <div className="gemini-generator-fields">
              <input
                type="text"
                value={generationSubject}
                onChange={(event) => setGenerationSubject(event.target.value)}
                placeholder="Subject, for example: Operating Systems"
                aria-label="Interview subject"
              />
              <select
                value={generationDifficulty}
                onChange={(event) => setGenerationDifficulty(event.target.value)}
                aria-label="Generated question difficulty"
              >
                <option>Easy</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
              <select
                value={generationCount}
                onChange={(event) => setGenerationCount(Number(event.target.value))}
                aria-label="Number of questions"
              >
                {[3, 5, 8, 10].map((count) => (
                  <option key={count} value={count}>{count}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleGenerateQuestions}
                disabled={generatingQuestions}
              >
                {generatingQuestions ? "Generating..." : "Generate"}
              </button>
            </div>
          </section>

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
      {sessionStatus === "practice" &&
        !loading &&
        questions.length === 0 &&
        !message && (
        <div className="empty-message">
          No questions available.
        </div>
      )}

      {/* Answer Screen */}
      {sessionStatus === "practice" && selectedQuestion && (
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

            <div className="speech-controls">
              <button
                type="button"
                className={
                  isSpeaking
                    ? "stop-speaking-button"
                    : "listen-question-button"
                }
                onClick={
                  isSpeaking ? stopQuestionSpeech : handleListenToQuestion
                }
              >
                {isSpeaking ? "Stop Speaking" : "Listen to Question"}
              </button>
              {speechError && (
                <p className="speech-error" role="alert">
                  {speechError}
                </p>
              )}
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
                  <button
                    type="button"
                    className={
                      isListening
                        ? "stop-speaking-button speech-input-button"
                        : "listen-question-button speech-input-button"
                    }
                    onClick={() =>
                      isListening ? stopListening() : startListening("answer")
                    }
                  >
                    {isListening ? "Stop Dictation" : "Dictate Answer"}
                  </button>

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

      {sessionStatus === "active" && sessionQuestion && (
        <section
          className="audio-interview-session"
          aria-labelledby="audio-interview-heading"
        >
          <div className="audio-session-heading">
            <h2 id="audio-interview-heading">Audio-First Interview Mode</h2>
            <button
              type="button"
              className="session-secondary-button"
              onClick={handleReturnToPractice}
              disabled={sessionSubmitting}
            >
              Exit Interview
            </button>
          </div>

          <article className="answer-card audio-session-card">
            <div className="speech-controls">
              <button
                type="button"
                className={
                  isSpeaking
                    ? "stop-speaking-button"
                    : "listen-question-button"
                }
                onClick={
                  isSpeaking ? stopQuestionSpeech : () => speakQuestion(sessionQuestion)
                }
              >
                {isSpeaking ? "Stop Speaking" : "Listen to Question"}
              </button>
              {speechError && (
                <p className="speech-error" role="alert">
                  {speechError}
                </p>
              )}
            </div>

            {!sessionQuestionVisible ? (
              <button
                type="button"
                className="show-question-button"
                onClick={() => setSessionQuestionVisible(true)}
              >
                Show Question
              </button>
            ) : (
              <div className="session-question-content">
                <h3>{sessionQuestion.title}</h3>
                <p>{sessionQuestion.description}</p>
              </div>
            )}

            <div className="answer-area">
              <label htmlFor="session-answer">Your Answer</label>
              <button
                type="button"
                className={
                  isListening
                    ? "stop-speaking-button speech-input-button"
                    : "listen-question-button speech-input-button"
                }
                onClick={() =>
                  isListening ? stopListening() : startListening("session")
                }
                disabled={sessionSubmitting}
              >
                {isListening ? "Stop Dictation" : "Dictate Answer"}
              </button>
              <textarea
                id="session-answer"
                placeholder="Write your answer here..."
                value={sessionAnswer}
                onChange={(event) => setSessionAnswer(event.target.value)}
                rows="8"
                disabled={sessionSubmitting}
              />
            </div>

            {sessionMessage && (
              <div className="message" role="alert">
                {sessionMessage}
              </div>
            )}

            <button
              type="button"
              className="submit-answer-button"
              onClick={handleSubmitSessionAnswer}
              disabled={sessionSubmitting}
            >
              {sessionSubmitting
                ? "Saving..."
                : sessionIndex + 1 === sessionQuestions.length
                  ? "Submit & Finish →"
                  : "Submit & Next →"}
            </button>
          </article>
        </section>
      )}

      {sessionStatus === "complete" && (
        <section
          className="audio-session-complete"
          aria-labelledby="audio-session-complete-heading"
        >
          <h2 id="audio-session-complete-heading">Interview Complete</h2>
          <p>
            You completed all {sessionQuestions.length} questions in this
            session.
          </p>
          <p>Your responses are saved in your interview history.</p>
          <div className="audio-session-actions">
            <button
              type="button"
              className="start-interview-button"
              onClick={handleStartInterviewSession}
            >
              Start Another Interview
            </button>
            <button
              type="button"
              className="session-secondary-button"
              onClick={handleReturnToPractice}
            >
              Return to Practice Mode
            </button>
          </div>
        </section>
      )}

      {sessionStatus === "practice" && (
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
                  <p>
                    Score:{" "}
                    {attempt.evaluation_status === "evaluated"
                      ? attempt.score
                      : "Not evaluated"}
                  </p>
                  <p className="attempt-feedback">
                    <strong>Feedback:</strong>{" "}
                    {attempt.feedback || "No feedback provided."}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default Interview;
