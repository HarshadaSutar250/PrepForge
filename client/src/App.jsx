import { useEffect, useState } from "react";
import Dashboard from "./pages/Dashboard";
import Interview from "./pages/Interview";
import MCQ from "./pages/MCQ";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import SQLPractice from "./pages/SQLPractice";
import CodingPractice from "./pages/CodingPractice";
import StudyNotes from "./pages/StudyNotes";
import Progress from "./pages/Progress";
import { API_BASE, apiFetch } from "./api";
import "./App.css";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(
    () => !!localStorage.getItem("token")
  );

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const handleUnauthorized = () => {
      setIsLoggedIn(false);
      setMessage("Your session has expired. Please sign in again.");
    };

    window.addEventListener("prepforge:unauthorized", handleUnauthorized);

    const token = localStorage.getItem("token");
    if (!token) {
      setCheckingAuth(false);
      return () => {
        window.removeEventListener(
          "prepforge:unauthorized",
          handleUnauthorized
        );
      };
    }

    const verifySession = async () => {
      try {
        const response = await apiFetch(
          `${API_BASE}/api/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to verify the current session");
        }

        setIsLoggedIn(true);
      } catch (error) {
        console.error("Session verification error:", error);
        setMessage("Unable to verify your session. Please sign in again.");
      } finally {
        setCheckingAuth(false);
      }
    };

    verifySession();

    return () => {
      window.removeEventListener(
        "prepforge:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  if (checkingAuth) {
    return <div className="app">Checking your session...</div>;
  }

  // =========================
  // LOGGED-IN PAGES
  // =========================

  if (isLoggedIn) {
    if (window.location.pathname === "/sql") {
      return <SQLPractice />;
    }

    if (window.location.pathname === "/coding") {
      return <CodingPractice />;
    }

    if (window.location.pathname === "/notes") {
      return <StudyNotes />;
    }

    if (window.location.pathname === "/progress") {
      return <Progress />;
    }

    if (window.location.pathname === "/profile") {
      return <Profile />;
    }

    // MCQ page
    if (window.location.pathname === "/mcq") {
      return <MCQ />;
    }

    // Interview page
    if (window.location.pathname === "/interview") {
      return <Interview />;
    }

    // Dashboard page
    return <Dashboard />;
  }

  // =========================
  // LOGIN
  // =========================

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE}/api/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email,
            password: password,
          }),
        }
      );

      const data = await response.json();

      // =========================
      // LOGIN FAILED
      // =========================

      if (!response.ok) {
        setMessage(data.message || "Login failed");
        return;
      }

      // =========================
      // SAVE JWT TOKEN
      // =========================

      localStorage.setItem("token", data.token);

      // =========================
      // SAVE USER
      // =========================

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // =========================
      // LOGIN SUCCESS
      // =========================

      setMessage("Login successful! 🎉");

      // Tell React that user is logged in
      setIsLoggedIn(true);

    } catch (error) {
      console.error("Login error:", error);

      setMessage(
        "Unable to connect to server. Make sure your backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  if (window.location.pathname === "/register") {
    return (
      <Register
        onRegistered={(registeredEmail) => {
          setEmail(registeredEmail);
          setMessage("Registration successful. You can now sign in.");
          window.history.replaceState({}, "", "/");
        }}
      />
    );
  }

  // =========================
  // LOGIN PAGE
  // =========================

  return (
    <div className="app">

      <div className="login-container">

        {/* =====================================
            LEFT SIDE
        ===================================== */}

        <div className="login-left">

          <div className="brand">

            <div className="brand-icon">
              P
            </div>

            <span>
              PrepForge
            </span>

          </div>


          <div className="hero-content">

            <div className="hero-badge">
              INTERVIEW PREPARATION PLATFORM
            </div>


            <h1>
              Prepare smarter.
              <br />

              <span>
                Perform better.
              </span>
            </h1>


            <p>
              Your personalized platform to master
              coding, SQL, MCQs and technical
              interviews — all in one place.
            </p>


            <div className="features">

              <div className="feature">

                <span className="check">
                  ✓
                </span>

                <span>
                  Practice coding challenges
                </span>

              </div>


              <div className="feature">

                <span className="check">
                  ✓
                </span>

                <span>
                  Improve your SQL skills
                </span>

              </div>


              <div className="feature">

                <span className="check">
                  ✓
                </span>

                <span>
                  Track your preparation
                </span>

              </div>

            </div>

          </div>


          <div className="left-footer">

            <span>
              Build your skills.
            </span>

            <span>
              Build your future.
            </span>

          </div>

        </div>


        {/* =====================================
            RIGHT SIDE
        ===================================== */}

        <div className="login-right">

          <div className="login-card">


            {/* MOBILE BRAND */}

            <div className="mobile-brand">

              <div className="brand-icon">
                P
              </div>

              <span>
                PrepForge
              </span>

            </div>


            {/* HEADING */}

            <div className="heading">

              <h2>
                Welcome back
              </h2>

              <p>
                Sign in to continue your preparation
              </p>

            </div>


            {/* LOGIN FORM */}

            <form onSubmit={handleLogin}>

              {/* EMAIL */}

              <div className="input-group">

                <label htmlFor="email">
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                />

              </div>


              {/* PASSWORD */}

              <div className="input-group">

                <label htmlFor="password">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                />

              </div>


              {/* FORGOT PASSWORD */}

              <div className="forgot">

                <span>
                  Forgot password?
                </span>

              </div>


              {/* LOGIN BUTTON */}

              <button
                type="submit"
                disabled={loading}
              >

                {loading
                  ? "Signing in..."
                  : "Sign in"}

              </button>

            </form>


            {/* MESSAGE */}

            {message && (

              <div
                className={
                  message.includes("successful")
                    ? "message success"
                    : "message error"
                }
              >
                {message}
              </div>

            )}


            {/* REGISTER */}

            <div className="divider">

              <span>
                New to PrepForge?
              </span>

            </div>


            <button
              type="button"
              className="register-button"
              onClick={() => {
                window.location.href = "/register";
              }}
            >
              Create an account
            </button>


            {/* TERMS */}

            <p className="terms">

              By continuing, you agree to our
              Terms of Service and Privacy Policy.

            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default App;