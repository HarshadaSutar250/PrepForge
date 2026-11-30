import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import "./Profile.css";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      if (!token) {
        setError("Your session is missing. Please sign in again.");
        setLoading(false);
        return;
      }

      try {
        const response = await apiFetch(
          "http://localhost:5000/api/auth/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your profile.");
        }

        if (active) {
          setProfile(data.user);
          setName(data.user.name || "");
          setEmail(data.user.email || "");
        }
      } catch (requestError) {
        console.error("Profile load error:", requestError);
        if (active) {
          setError(requestError.message || "Unable to load your profile.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [retryCount]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || normalizedName.length > 100) {
      setError("Name is required and must be 100 characters or fewer.");
      return;
    }

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setError("Enter a valid email address (maximum 254 characters).");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Your session is missing. Please sign in again.");
      return;
    }

    setSaving(true);
    try {
      const response = await apiFetch(
        "http://localhost:5000/api/auth/profile",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: normalizedName,
            email: normalizedEmail,
          }),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update your profile.");
      }

      setProfile(data.user);
      setName(data.user.name);
      setEmail(data.user.email);
      localStorage.setItem("user", JSON.stringify(data.user));
      setSuccess("Profile updated successfully.");
    } catch (requestError) {
      console.error("Profile update error:", requestError);
      setError(requestError.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="profile-page">
      <div className="profile-container">
        <a className="profile-back-link" href="/">
          ← Dashboard
        </a>

        <section className="profile-card">
          <header className="profile-heading">
            <div className="profile-avatar">
              {profile?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <h1>Your Profile</h1>
              <p>View and update your account information.</p>
            </div>
          </header>

          {loading && (
            <p className="profile-state" role="status">
              Loading your profile...
            </p>
          )}

          {error && (
            <div className="profile-error" role="alert">
              <span>{error}</span>
              {!profile && (
                <button
                  type="button"
                  onClick={() => setRetryCount((count) => count + 1)}
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {profile && !loading && (
            <>
              <form className="profile-form" onSubmit={handleSubmit}>
                <label htmlFor="profile-name">Full name</label>
                <input
                  id="profile-name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />

                <label htmlFor="profile-email">Email address</label>
                <input
                  id="profile-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />

                <div className="profile-readonly">
                  <span>Account role</span>
                  <strong>{profile.role || "student"}</strong>
                </div>

                {profile.created_at && (
                  <div className="profile-readonly">
                    <span>Member since</span>
                    <strong>
                      {new Date(profile.created_at).toLocaleDateString()}
                    </strong>
                  </div>
                )}

                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </form>

              {success && (
                <p className="profile-success" role="status">
                  {success}
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Profile;
