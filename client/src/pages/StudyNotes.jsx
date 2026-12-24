import { useEffect, useState } from "react";
import { API_BASE, apiFetch } from "../api";
import "./StudyNotes.css";

const emptyNote = { title: "", category: "", content: "" };

function StudyNotes() {
  const [notes, setNotes] = useState([]);
  const [draft, setDraft] = useState(emptyNote);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadNotes = async () => {
    setError("");
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Your session is missing. Please sign in again.");
      setLoading(false);
      return;
    }

    try {
      const response = await apiFetch(`${API_BASE}/api/notes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to load your notes.");
      }
      setNotes(data.notes || []);
    } catch (requestError) {
      console.error("Study notes load error:", requestError);
      setError(requestError.message || "Unable to load your notes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    const title = draft.title.trim();
    const content = draft.content.trim();

    if (!title || title.length > 120 || !content || content.length > 20000) {
      setError("Enter a title (up to 120 characters) and note content (up to 20,000 characters).");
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
        editingId
          ? `${API_BASE}/api/notes/${editingId}`
          : `${API_BASE}/api/notes`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ...draft, title, content }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to save this note.");
      }
      if (editingId) {
        setNotes((current) =>
          current.map((note) => (note.id === editingId ? data.note : note))
        );
        setMessage("Note updated.");
      } else {
        setNotes((current) => [data.note, ...current]);
        setMessage("Note saved.");
      }
      setDraft(emptyNote);
      setEditingId(null);
    } catch (requestError) {
      console.error("Study notes save error:", requestError);
      setError(requestError.message || "Unable to save this note.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (note) => {
    setEditingId(note.id);
    setDraft({
      title: note.title,
      category: note.category || "",
      content: note.content,
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm("Delete this study note?")) {
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Your session is missing. Please sign in again.");
      return;
    }

    try {
      const response = await apiFetch(
        `${API_BASE}/api/notes/${noteId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to delete this note.");
      }
      setNotes((current) => current.filter((note) => note.id !== noteId));
      if (editingId === noteId) {
        setEditingId(null);
        setDraft(emptyNote);
      }
      setMessage("Note deleted.");
    } catch (requestError) {
      console.error("Study notes delete error:", requestError);
      setError(requestError.message || "Unable to delete this note.");
    }
  };

  return (
    <main className="study-notes-page">
      <header className="notes-header">
        <div>
          <a href="/">← Dashboard</a>
          <h1>Study Notes</h1>
          <p>Save and revise your own interview preparation notes.</p>
        </div>
        <span>{notes.length} saved notes</span>
      </header>

      <section className="notes-card">
        <h2>{editingId ? "Edit note" : "Create a note"}</h2>
        <form onSubmit={handleSave}>
          <label htmlFor="note-title">Title</label>
          <input
            id="note-title"
            value={draft.title}
            maxLength={120}
            onChange={(event) =>
              setDraft((current) => ({ ...current, title: event.target.value }))
            }
            required
          />

          <label htmlFor="note-category">Category (optional)</label>
          <input
            id="note-category"
            value={draft.category}
            maxLength={60}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                category: event.target.value,
              }))
            }
          />

          <label htmlFor="note-content">Notes</label>
          <textarea
            id="note-content"
            value={draft.content}
            maxLength={20000}
            rows={8}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                content: event.target.value,
              }))
            }
            required
          />

          <div className="notes-form-actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update note" : "Save note"}
            </button>
            {editingId && (
              <button
                type="button"
                className="notes-secondary-button"
                onClick={() => {
                  setEditingId(null);
                  setDraft(emptyNote);
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
        {error && <p className="notes-error" role="alert">{error}</p>}
        {message && <p className="notes-success" role="status">{message}</p>}
      </section>

      <section className="notes-list-section">
        <h2>Your notes</h2>
        {loading ? (
          <p role="status">Loading your notes...</p>
        ) : notes.length === 0 ? (
          <p className="notes-empty">No notes yet. Create one above to get started.</p>
        ) : (
          <div className="notes-list">
            {notes.map((note) => (
              <article className="note-item" key={note.id}>
                <header>
                  <div>
                    <h3>{note.title}</h3>
                    {note.category && <span>{note.category}</span>}
                  </div>
                  <div className="note-actions">
                    <button type="button" onClick={() => handleEdit(note)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="notes-delete-button"
                      onClick={() => handleDelete(note.id)}
                    >
                      Delete
                    </button>
                  </div>
                </header>
                <p>{note.content}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default StudyNotes;
