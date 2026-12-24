import { useEffect, useState } from "react";
import { API_BASE, apiFetch } from "../api";
import "./PracticeWorkspace.css";

function PracticeWorkspace({ type }) {
  const isSQL = type === "sql";
  const moduleTitle = isSQL ? "SQL Practice" : "Coding Practice";
  const submissionLabel = isSQL ? "Your SQL query" : "Your JavaScript solution";
  const [exercises, setExercises] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [submission, setSubmission] = useState("");
  const [attempts, setAttempts] = useState([]);
  const [showSolution, setShowSolution] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [testResults, setTestResults] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedExercise =
    exercises.find((exercise) => exercise.slug === selectedSlug) ||
    exercises[0] ||
    null;

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("token");

    const loadPage = async () => {
      setLoading(true);
      setError("");

      try {
        if (!token) {
          throw new Error("Your session is missing. Please sign in again.");
        }

        const [exerciseResponse, historyResponse] = await Promise.all([
          apiFetch(`${API_BASE}/api/practice/${type}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          apiFetch(`${API_BASE}/api/practice/${type}/attempts`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        const [exerciseData, historyData] = await Promise.all([
          exerciseResponse.json(),
          historyResponse.json(),
        ]);

        if (!exerciseResponse.ok) {
          throw new Error(exerciseData.message || "Unable to load exercises.");
        }
        if (!historyResponse.ok) {
          throw new Error(historyData.message || "Unable to load history.");
        }

        if (active) {
          const loadedExercises = exerciseData.exercises || [];
          setExercises(loadedExercises);
          setSelectedSlug(loadedExercises[0]?.slug || "");
          setAttempts(historyData.attempts || []);
          setSubmission(loadedExercises[0]?.starter || "");
        }
      } catch (requestError) {
        console.error(`${moduleTitle} load error:`, requestError);
        if (active) {
          setError(requestError.message || `Unable to load ${moduleTitle}.`);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPage();
    return () => {
      active = false;
    };
  }, [type, moduleTitle]);

  const handleExerciseChange = (event) => {
    const nextExercise = exercises.find(
      (exercise) => exercise.slug === event.target.value
    );
    setSelectedSlug(event.target.value);
    setSubmission(nextExercise?.starter || "");
    setShowSolution(false);
    setMessage("");
    setTestResults([]);
  };

  const runCodingTests = () => {
    if (!selectedExercise?.testCases?.length) {
      return;
    }
    if (!submission.trim()) {
      setTestResults([
        { passed: false, message: "Enter a solution before running tests." },
      ]);
      return;
    }

    setRunning(true);
    setTestResults([]);

    const workerSource = `
      self.onmessage = (event) => {
        const { code, functionName, testCases } = event.data;
        try {
          const factory = new Function(code + "\\n; return typeof " + functionName + ' === "function" ? ' + functionName + " : null;");
          const implementation = factory();
          if (!implementation) {
            self.postMessage({ error: "Could not find function " + functionName + "()." });
            return;
          }
          const stable = (value) => JSON.stringify(value);
          const results = testCases.map((test, index) => {
            try {
              const actual = implementation(...test.args);
              const passed = stable(actual) === stable(test.expected);
              return {
                passed,
                name: "Test " + (index + 1),
                actual,
                expected: test.expected,
              };
            } catch (testError) {
              return {
                passed: false,
                name: "Test " + (index + 1),
                message: testError instanceof Error ? testError.message : String(testError),
              };
            }
          });
          self.postMessage({ results });
        } catch (error) {
          self.postMessage({
            error: error instanceof Error ? error.message : String(error),
          });
        }
      };
    `;

    const workerUrl = URL.createObjectURL(
      new Blob([workerSource], { type: "text/javascript" })
    );
    const worker = new Worker(workerUrl);
    const timeout = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      setRunning(false);
      setTestResults([
        { passed: false, message: "Tests timed out. Check for an infinite loop." },
      ]);
    }, 3000);

    worker.onmessage = (event) => {
      window.clearTimeout(timeout);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      setRunning(false);
      setTestResults(
        event.data.error
          ? [{ passed: false, message: event.data.error }]
          : event.data.results
      );
    };

    worker.onerror = (workerError) => {
      window.clearTimeout(timeout);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      setRunning(false);
      setTestResults([
        { passed: false, message: workerError.message || "The code could not run." },
      ]);
    };

    worker.postMessage({
      code: submission,
      functionName: selectedExercise.functionName,
      testCases: selectedExercise.testCases,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedExercise || !submission.trim()) {
      setMessage("Enter a query or solution before saving.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Your session is missing. Please sign in again.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      const response = await apiFetch(
        `${API_BASE}/api/practice/${type}/attempts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            exercise_slug: selectedExercise.slug,
            submission,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to save this submission.");
      }
      setAttempts((current) => [data.attempt, ...current]);
      setMessage(data.message);
    } catch (requestError) {
      console.error(`${moduleTitle} save error:`, requestError);
      setMessage(requestError.message || "Unable to save this submission.");
    } finally {
      setSaving(false);
    }
  };

  const restoreAttempt = (attempt) => {
    const exercise = exercises.find(
      (item) => item.slug === attempt.exercise_slug
    );
    if (!exercise) {
      return;
    }
    setSelectedSlug(exercise.slug);
    setSubmission(attempt.submission);
    setShowSolution(false);
    setTestResults([]);
    setMessage("Previous submission loaded into the editor.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <main className="practice-workspace">
        <p role="status">Loading {moduleTitle.toLowerCase()}...</p>
      </main>
    );
  }

  if (error && exercises.length === 0) {
    return (
      <main className="practice-workspace">
        <a href="/">← Dashboard</a>
        <div className="workspace-state workspace-error" role="alert">
          <h1>Unable to load {moduleTitle}</h1>
          <p>{error}</p>
          <button type="button" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="practice-workspace">
      <header className="workspace-header">
        <div>
          <a href="/">← Dashboard</a>
          <h1>{moduleTitle}</h1>
          <p>
            Work through a prompt, save your draft, and compare it with the
            reference solution.
          </p>
        </div>
        <span className="workspace-count">{attempts.length} saved attempts</span>
      </header>

      <aside className="workspace-notice" role="note">
        {isSQL
          ? "Safe practice mode: queries are saved only. They are not run against the application database, and no query results are generated."
          : "Code is tested locally in an isolated browser worker with a 3-second timeout. Run tests before saving; submissions are stored as drafts."}
      </aside>

      {!selectedExercise ? (
        <div className="workspace-state">No practice exercises are available.</div>
      ) : (
        <section className="workspace-card">
          <div className="workspace-selector">
            <label htmlFor={`${type}-exercise`}>Choose an exercise</label>
            <select
              id={`${type}-exercise`}
              value={selectedExercise.slug}
              onChange={handleExerciseChange}
            >
              {exercises.map((exercise) => (
                <option key={exercise.slug} value={exercise.slug}>
                  {exercise.title}
                </option>
              ))}
            </select>
          </div>

          <div className="workspace-meta">
            <span>{selectedExercise.category}</span>
            <span>{selectedExercise.difficulty}</span>
          </div>
          <h2>{selectedExercise.title}</h2>
          <p className="workspace-prompt">{selectedExercise.prompt}</p>

          {selectedExercise.schema && (
            <p className="workspace-schema">
              <strong>Available schema:</strong> {selectedExercise.schema}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor={`${type}-submission`}>{submissionLabel}</label>
            <textarea
              id={`${type}-submission`}
              className="workspace-editor"
              value={submission}
              onChange={(event) => setSubmission(event.target.value)}
              maxLength={20000}
              spellCheck={false}
              rows={isSQL ? 10 : 14}
            />
            <div className="workspace-actions">
              {!isSQL && (
                <button
                  type="button"
                  onClick={runCodingTests}
                  disabled={running}
                >
                  {running ? "Running tests..." : "Run tests"}
                </button>
              )}
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save submission"}
              </button>
              <button
                type="button"
                className="workspace-secondary"
                onClick={() => setShowSolution((visible) => !visible)}
              >
                {showSolution ? "Hide reference solution" : "Show reference solution"}
              </button>
            </div>
          </form>

          {message && (
            <p className="workspace-message" role="status">
              {message}
            </p>
          )}

          {showSolution && (
            <pre className="workspace-solution">
              <code>{selectedExercise.solution}</code>
            </pre>
          )}

          {!isSQL && testResults.length > 0 && (
            <section className="workspace-test-results" aria-live="polite">
              <h3>Test results</h3>
              {testResults.map((result, index) => (
                <div
                  key={`${result.name || "error"}-${index}`}
                  className={
                    result.passed
                      ? "workspace-test workspace-test-passed"
                      : "workspace-test workspace-test-failed"
                  }
                >
                  <strong>{result.passed ? "Passed" : "Failed"}{result.name ? ` - ${result.name}` : ""}</strong>
                  {result.message && <p>{result.message}</p>}
                  {!result.message && (
                    <p>
                      Expected: {JSON.stringify(result.expected)} | Actual: {JSON.stringify(result.actual)}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}
        </section>
      )}

      <section className="workspace-history">
        <h2>Your saved submissions</h2>
        {attempts.length === 0 ? (
          <p>No submissions saved yet.</p>
        ) : (
          <div className="workspace-history-list">
            {attempts.map((attempt) => {
              const exercise = exercises.find(
                (item) => item.slug === attempt.exercise_slug
              );
              return (
                <article key={attempt.id} className="workspace-history-item">
                  <div>
                    <h3>{exercise?.title || attempt.exercise_slug}</h3>
                    <p>This submission was saved and not executed.</p>
                  </div>
                  <button
                    type="button"
                    className="workspace-secondary"
                    onClick={() => restoreAttempt(attempt)}
                  >
                    Edit draft
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default PracticeWorkspace;
