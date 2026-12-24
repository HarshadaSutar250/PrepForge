import { useState } from "react";
import { API_BASE, apiFetch } from "../api";

function Register({ onRegistered }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || normalizedName.length > 100) {
      setMessage("Enter a name of 1 to 100 characters.");
      return;
    }

    if (!normalizedEmail || normalizedEmail.length > 254) {
      setMessage("Enter a valid email address (maximum 254 characters).");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setMessage("Password must be 72 bytes or fewer.");
      return;
    }

    setLoading(true);

    try {
      const response = await apiFetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: normalizedName,
          email: normalizedEmail,
          password,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "Unable to create your account.");
        setLoading(false);
        return;
      }

      setLoading(false);
      onRegistered(normalizedEmail);
    } catch (error) {
      console.error("Registration error:", error);
      setMessage("Unable to connect to the server. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="login-container">
        <div className="login-left">
          <div className="brand">
            <div className="brand-icon">P</div>
            <span>PrepForge</span>
          </div>

          <div className="hero-content">
            <div className="hero-badge">INTERVIEW PREPARATION PLATFORM</div>
            <h1>
              Start building.
              <br />
              <span>Start preparing.</span>
            </h1>
            <p>Create your account to save your practice and track progress.</p>
          </div>
        </div>

        <div className="login-right">
          <div className="login-card">
            <div className="mobile-brand">
              <div className="brand-icon">P</div>
              <span>PrepForge</span>
            </div>

            <div className="heading">
              <h2>Create your account</h2>
              <p>Join PrepForge and continue your interview preparation.</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="register-name">Full name</label>
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="register-email">Email address</label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="register-password">Password</label>
                <input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              <button type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>

            {message && <div className="message error">{message}</div>}

            <p className="terms">
              Already have an account? <a href="/">Sign in</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
