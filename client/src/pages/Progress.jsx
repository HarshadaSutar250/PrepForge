import { useEffect, useState } from "react";
import { API_BASE, apiFetch } from "../api";
import "./Progress.css";

function Progress() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Your session is missing. Please sign in again.");
        setLoading(false);
        return;
      }
      try {
        const response = await apiFetch(
          `${API_BASE}/api/dashboard/stats`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load progress.");
        }
        if (active) {
          setStats(data);
        }
      } catch (requestError) {
        console.error("Progress load error:", requestError);
        if (active) {
          setError(requestError.message || "Unable to load progress.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const modules = stats
    ? [
        {
          title: "Interview practice",
          detail: `${stats.questionsAttempted} of ${stats.totalQuestions} questions attempted`,
          value: stats.totalAttempts,
          label: "saved answers",
        },
        {
          title: "MCQ practice",
          detail:
            stats.mcqAttempts > 0
              ? `${stats.mcqCorrect} correct out of ${stats.mcqAttempts} submitted answers`
              : "No MCQ answers submitted yet",
          value: stats.mcqAttempts,
          label: "answers submitted",
        },
        {
          title: "SQL practice",
          detail: "Submissions are saved but not executed or evaluated",
          value: stats.sqlAttempts,
          label: "saved drafts",
        },
        {
          title: "Coding practice",
          detail: "Submissions are saved but not executed or evaluated",
          value: stats.codingAttempts,
          label: "saved drafts",
        },
        {
          title: "Study notes",
          detail: "Personal notes saved to your account",
          value: stats.studyNotes,
          label: "notes",
        },
      ]
    : [];

  return (
    <main className="progress-page">
      <header className="progress-page-header">
        <div>
          <a href="/">← Dashboard</a>
          <h1>Your Progress</h1>
          <p>Activity counts are based on saved records in your account.</p>
        </div>
      </header>

      {loading && <p role="status">Loading your progress...</p>}
      {error && <div className="progress-error" role="alert">{error}</div>}

      {stats && !loading && (
        <>
          <section className="progress-summary">
            <article>
              <span>Interview average score</span>
              <strong>
                {stats.averageScore === null ? "Not evaluated" : stats.averageScore}
              </strong>
              {stats.averageScore === null && (
                <p>Automated interview scoring is not configured.</p>
              )}
            </article>
            <article>
              <span>Interview questions available</span>
              <strong>{stats.totalQuestions}</strong>
            </article>
            <article>
              <span>MCQs available</span>
              <strong>{stats.totalMCQQuestions}</strong>
            </article>
          </section>

          <section className="progress-modules" aria-label="Activity by module">
            {modules.map((module) => (
              <article className="progress-module" key={module.title}>
                <div>
                  <h2>{module.title}</h2>
                  <p>{module.detail}</p>
                </div>
                <strong>{module.value}</strong>
                <span>{module.label}</span>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  );
}

export default Progress;
