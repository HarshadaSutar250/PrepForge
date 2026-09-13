import "./Dashboard.css";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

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

          <a href="#" className="nav-item">
            <span>⌘</span>
            Coding
          </a>

          <a href="#" className="nav-item">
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

          <a href="#" className="nav-item">
            <span>◒</span>
            Progress
          </a>

        </nav>

        <div className="sidebar-bottom">

          <a href="#" className="nav-item">
            <span>⚙</span>
            Settings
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


        {/* STAT CARDS */}
        <section className="stats">

          <div className="stat-card">

            <div className="stat-icon purple">
              ◈
            </div>

            <div>
              <span>
                Problems Solved
              </span>

              <strong>
                0
              </strong>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon blue">
              ▣
            </div>

            <div>
              <span>
                SQL Questions
              </span>

              <strong>
                0
              </strong>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon orange">
              ?
            </div>

            <div>
              <span>
                MCQs Completed
              </span>

              <strong>
                0
              </strong>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon green">
              ◒
            </div>

            <div>
              <span>
                Preparation Streak
              </span>

              <strong>
                0 days
              </strong>
            </div>

          </div>

        </section>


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

              <button>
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

              <button>
                Practice SQL →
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
        <section className="progress-section">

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
                0%
              </span>

            </div>


            <div className="progress-bar">

              <div className="progress-fill"></div>

            </div>


            <div className="progress-footer">

              <span>
                0 activities completed
              </span>

              <span>
                Let's get started!
              </span>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default Dashboard;