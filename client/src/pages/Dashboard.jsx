import { useEffect, useState } from "react";
import { API_BASE, apiFetch } from "../api";
import "./Dashboard.css";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setError("");

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Your session is missing. Please sign in again.");
      setLoading(false);
      return;
    }

    try {
      const response = await apiFetch(
        `${API_BASE}/api/dashboard/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load dashboard statistics.");
      }

      const nextStats = {
        totalQuestions: Number(data.totalQuestions),
        questionsAttempted: Number(data.questionsAttempted),
        averageScore:
          data.averageScore === null ? null : Number(data.averageScore),
        totalAttempts: Number(data.totalAttempts),
        totalMCQQuestions: Number(data.totalMCQQuestions),
        mcqAttempts: Number(data.mcqAttempts),
        mcqCorrect: Number(data.mcqCorrect),
        sqlAttempts: Number(data.sqlAttempts),
        codingAttempts: Number(data.codingAttempts),
        studyNotes: Number(data.studyNotes),
      };

      if (
        Object.entries(nextStats).some(
          ([key, value]) => key !== "averageScore" && !Number.isFinite(value)
        ) ||
        (nextStats.averageScore !== null &&
          !Number.isFinite(nextStats.averageScore))
      ) {
        throw new Error("The dashboard returned invalid statistics.");
      }

      setStats(nextStats);
    } catch (requestError) {
      console.error("Dashboard stats error:", requestError);
      setError(requestError.message || "Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const refreshStats = (event) => {
      if (event.persisted) {
        loadStats(false);
      }
    };
    loadStats();
    window.addEventListener("pageshow", refreshStats);

    return () => {
      window.removeEventListener("pageshow", refreshStats);
    };
  }, []);

  const progressPercent = stats?.totalQuestions
    ? Math.min(
        100,
        Math.round(
          (stats.questionsAttempted / stats.totalQuestions) * 100
        )
      )
    : 0;

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-brand">
          <div className="sidebar-logo">P</div>
          <span>PrepForge</span>
        </div>

        <nav className="sidebar-nav">

          <a href="/" className="nav-item active">
            <span>⌂</span>
            Dashboard
          </a>

          <a href="/coding" className="nav-item">
            <span>⌘</span>
            Coding
          </a>

          <a href="/sql" className="nav-item">
            <span>▣</span>
            SQL Practice
          </a>

          {/* MCQs */}
          <a href="/mcq" className="nav-item">
            <span>?</span>
            MCQs
          </a>

          {/* INTERVIEW */}
          <a href="/interview" className="nav-item">
            <span>◈</span>
            Interviews
          </a>

          <a href="/progress" className="nav-item">
            <span>◒</span>
            Progress
          </a>

        </nav>

        <div className="sidebar-bottom">

          <a href="/profile" className="nav-item">
            <span>⚙</span>
            Profile
          </a>
          <a href="/notes" className="nav-item">
            <span>✎</span>
            Study Notes
          </a>

          <button
            className="logout-button"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/";
            }}
          >
            <span>↪</span>
            Logout
          </button>

        </div>

      </aside>


      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOP BAR */}
        <header className="topbar">

          <div>
            <h1>Dashboard</h1>

            <p>
              Track your preparation and keep improving.
            </p>
          </div>

          <div className="user-info">

            <div className="avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="user-text">

              <strong>
                {user?.name || "Student"}
              </strong>

              <span>
                {user?.role || "student"}
              </span>

            </div>

          </div>

        </header>


        {/* WELCOME CARD */}
        <section className="welcome-card">

          <div>

            <span className="welcome-label">
              KEEP GOING 🚀
            </span>

            <h2>
              Welcome back,{" "}
              {user?.name?.split(" ")[0] || "Student"}!
            </h2>

            <p>
              Your next opportunity is waiting.
              Stay consistent and keep practicing.
            </p>

            <button
              className="primary-button"
              onClick={() => {
                window.location.href = "/interview";
              }}
            >
              Start Practicing →
            </button>

          </div>

          <div className="welcome-decoration">

            <div className="circle circle-one"></div>

            <div className="circle circle-two"></div>

            <div className="rocket">
              🚀
            </div>

          </div>

        </section>


        {loading && (
          <div className="dashboard-stats-state" role="status">
            Loading your preparation statistics...
          </div>
        )}

        {error && (
          <div className="dashboard-stats-state dashboard-stats-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => loadStats()}>
              Try again
            </button>
          </div>
        )}

        {stats && (
          <>
            <section className="stats" aria-label="Preparation statistics">
              <div className="stat-card">
                <div className="stat-icon purple">◈</div>
                <div>
                  <span>Questions Attempted</span>
                  <strong>{stats.questionsAttempted}</strong>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">▣</div>
                <div>
                  <span>Interview Attempts</span>
                  <strong>{stats.totalAttempts}</strong>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">%</div>
                <div>
                  <span>Average Score</span>
                  <strong>
                    {stats.averageScore === null
                      ? "Not evaluated"
                      : stats.averageScore}
                  </strong>
                  {stats.averageScore === null && (
                    <small className="stat-helper">
                      Automated scoring is not configured
                    </small>
                  )}
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">?</div>
                <div>
                  <span>Interview Questions</span>
                  <strong>{stats.totalQuestions}</strong>
                </div>
              </div>
            </section>

            {stats.totalAttempts +
              stats.mcqAttempts +
              stats.sqlAttempts +
              stats.codingAttempts ===
              0 && (
              <div className="dashboard-empty-state">
                No practice attempts yet. Submit an answer to start tracking
                your progress.
              </div>
            )}
          </>
        )}


        {/* PRACTICE SECTION */}
        <section className="section">

          <div className="section-heading">

            <div>

              <h2>
                Practice Areas
              </h2>

              <p>
                Choose what you want to practice today.
              </p>

            </div>

          </div>


          <div className="practice-grid">

            {/* CODING */}

            <div className="practice-card coding-card">

              <div className="practice-icon">
                &lt;/&gt;
              </div>

              <h3>
                Coding Practice
              </h3>

              <p>
                Solve programming problems and improve
                your problem-solving skills.
              </p>

              <button onClick={() => { window.location.href = "/coding"; }}>
                Start Coding →
              </button>

            </div>


            {/* SQL */}

            <div className="practice-card sql-card">

              <div className="practice-icon">
                SQL
              </div>

              <h3>
                SQL Practice
              </h3>

              <p>
                Practice queries, joins, subqueries,
                aggregation and database concepts.
              </p>

              <button onClick={() => { window.location.href = "/sql"; }}>
                Practice SQL →
              </button>

            </div>

            <div className="practice-card notes-card">
              <div className="practice-icon">✎</div>
              <h3>Study Notes</h3>
              <p>Keep your interview concepts and revision notes together.</p>
              <button onClick={() => { window.location.href = "/notes"; }}>
                Open Notes →
              </button>
            </div>


            {/* MCQ */}

            <div className="practice-card mcq-card">

              <div className="practice-icon">
                ?
              </div>

              <h3>
                MCQ Practice
              </h3>

              <p>
                Test your knowledge with technical
                multiple-choice questions.
              </p>

              <button
                onClick={() => {
                  window.location.href = "/mcq";
                }}
              >
                Start MCQs →
              </button>

            </div>


            {/* INTERVIEW */}

            <div className="practice-card interview-card">

              <div className="practice-icon">
                💬
              </div>

              <h3>
                Interview Prep
              </h3>

              <p>
                Prepare for technical interviews with
                commonly asked questions.
              </p>

              <button
                onClick={() => {
                  window.location.href = "/interview";
                }}
              >
                Prepare →
              </button>

            </div>

          </div>

        </section>


        {/* PROGRESS */}
        {stats && (
          <section className="progress-section" id="progress">

          <div className="progress-card">

            <div className="progress-header">

              <div>

                <h2>
                  Your Progress
                </h2>

                <p>
                  Keep practicing to improve your score.
                </p>

              </div>

              <span className="progress-percent">
                {progressPercent}%
              </span>

            </div>


            <div className="progress-bar">

              <div
                className="progress-fill"
                style={{ width: `${progressPercent}%` }}
              ></div>

            </div>


            <div className="progress-footer">

              <span>
                {stats.totalAttempts + stats.mcqAttempts + stats.sqlAttempts + stats.codingAttempts} saved practice attempts
              </span>

              <span>Interview practice completion</span>

            </div>

          </div>
        </section>
        )}

      </main>

    </div>
  );
}

export default Dashboard;