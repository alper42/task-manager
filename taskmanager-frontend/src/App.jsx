import { useState, useEffect } from "react";

const API_BASE = "https://task-manager-w655.onrender.com/api/tasks";

const STATUS_COLORS = {
  OPEN: { bg: "#E6F1FB", color: "#0C447C", label: "Offen" },
  IN_PROGRESS: { bg: "#FAEEDA", color: "#633806", label: "In Bearbeitung" },
  DONE: { bg: "#EAF3DE", color: "#27500A", label: "Erledigt" },
};

const PRIORITY_COLORS = {
  LOW: { bg: "#F1EFE8", color: "#444441", label: "Niedrig" },
  MEDIUM: { bg: "#FAEEDA", color: "#633806", label: "Mittel" },
  HIGH: { bg: "#FAECE7", color: "#712B13", label: "Hoch" },
  CRITICAL: { bg: "#FCEBEB", color: "#791F1F", label: "Kritisch" },
};

function Badge({ text, style }) {
  return (
    <span style={{
      fontSize: 11,
      fontWeight: 500,
      padding: "2px 8px",
      borderRadius: 99,
      letterSpacing: "0.03em",
      ...style,
    }}>{text}</span>
  );
}

function TaskCard({ task, onDelete, onReanalyze, onStatusChange }) {
  const status = STATUS_COLORS[task.status] || STATUS_COLORS.OPEN;
  const priority = task.priority ? PRIORITY_COLORS[task.priority] : null;

  return (
    <div style={{
      background: "var(--color-background-primary)",
      border: "0.5px solid var(--color-border-tertiary)",
      borderRadius: 12,
      padding: "1rem 1.25rem",
      display: "flex",
      flexDirection: "column",
      gap: 10,
      transition: "border-color 0.15s",
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = "var(--color-border-secondary)"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "var(--color-border-tertiary)"}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <p style={{ fontWeight: 500, fontSize: 15, margin: 0, color: "var(--color-text-primary)", lineHeight: 1.4 }}>
          {task.title}
        </p>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <Badge text={status.label} style={{ background: status.bg, color: status.color }} />
          {priority && <Badge text={priority.label} style={{ background: priority.bg, color: priority.color }} />}
        </div>
      </div>

      {task.description && (
        <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: 0, lineHeight: 1.6 }}>
          {task.description}
        </p>
      )}

      {task.aiSuggestion && (
        <div style={{
          background: "var(--color-background-secondary)",
          borderRadius: 8,
          padding: "8px 12px",
          display: "flex",
          gap: 8,
          alignItems: "flex-start",
        }}>
          <span style={{ fontSize: 14, flexShrink: 0 }}>🤖</span>
          <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: 0, lineHeight: 1.5 }}>
            {task.aiSuggestion}
          </p>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
        <select
          value={task.status}
          onChange={e => onStatusChange(task.id, e.target.value)}
          style={{ fontSize: 12, padding: "4px 8px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", cursor: "pointer" }}
        >
          <option value="OPEN">Offen</option>
          <option value="IN_PROGRESS">In Bearbeitung</option>
          <option value="DONE">Erledigt</option>
        </select>

        <div style={{ display: "flex", gap: 6 }}>
          <button
            onClick={() => onReanalyze(task.id)}
            style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "transparent", color: "var(--color-text-secondary)", cursor: "pointer" }}
            title="KI neu analysieren"
          >
            🤖 Analyse
          </button>
          <button
            onClick={() => onDelete(task.id)}
            style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "transparent", color: "var(--color-text-secondary)", cursor: "pointer" }}
          >
            Löschen
          </button>
        </div>
      </div>
    </div>
  );
}

function NewTaskForm({ onCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!title.trim()) { setError("Titel ist Pflichtfeld"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, priority }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Fehler beim Erstellen");
      }
      const task = await res.json();
      onCreated(task);
      setTitle(""); setDescription(""); setPriority("MEDIUM");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      background: "var(--color-background-primary)",
      border: "0.5px solid var(--color-border-tertiary)",
      borderRadius: 12,
      padding: "1.25rem",
      display: "flex",
      flexDirection: "column",
      gap: 10,
    }}>
      <p style={{ fontWeight: 500, fontSize: 14, margin: 0, color: "var(--color-text-secondary)" }}>Neue Aufgabe</p>

      <input
        placeholder="Titel *"
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={e => e.key === "Enter" && handleSubmit()}
        style={{ fontSize: 14, padding: "8px 12px", borderRadius: 8, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", outline: "none" }}
      />

      <textarea
        placeholder="Beschreibung (optional)"
        value={description}
        onChange={e => setDescription(e.target.value)}
        rows={2}
        style={{ fontSize: 13, padding: "8px 12px", borderRadius: 8, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", resize: "vertical", outline: "none", fontFamily: "inherit" }}
      />

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <select
          value={priority}
          onChange={e => setPriority(e.target.value)}
          style={{ fontSize: 13, padding: "6px 10px", borderRadius: 8, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", flex: 1 }}
        >
          <option value="LOW">Niedrig</option>
          <option value="MEDIUM">Mittel</option>
          <option value="HIGH">Hoch</option>
          <option value="CRITICAL">Kritisch</option>
        </select>

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{ padding: "6px 18px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", color: "var(--color-text-primary)", fontWeight: 500, fontSize: 13, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.6 : 1 }}
        >
          {loading ? "KI analysiert…" : "Erstellen"}
        </button>
      </div>

      {error && <p style={{ fontSize: 12, color: "var(--color-text-danger)", margin: 0 }}>{error}</p>}
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [apiError, setApiError] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setTasks(data);
      setApiError(false);
    } catch {
      setApiError(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  async function handleReanalyze(id) {
    try {
      const res = await fetch(`${API_BASE}/${id}/ai-analyze`, { method: "POST" });
      const updated = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? updated : t));
    } catch {}
  }

  async function handleStatusChange(id, status) {
    const task = tasks.find(t => t.id === id);
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: task.title, description: task.description, priority: task.priority, status }),
    });
    const updated = await res.json();
    setTasks(prev => prev.map(t => t.id === id ? updated : t));
  }

  function handleCreated(task) {
    setTasks(prev => [task, ...prev]);
  }

  const filtered = filter === "ALL" ? tasks : tasks.filter(t => t.status === filter);

  const counts = {
    ALL: tasks.length,
    OPEN: tasks.filter(t => t.status === "OPEN").length,
    IN_PROGRESS: tasks.filter(t => t.status === "IN_PROGRESS").length,
    DONE: tasks.filter(t => t.status === "DONE").length,
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "2rem 1rem", fontFamily: "var(--font-sans, system-ui)" }}>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 4px", color: "var(--color-text-primary)" }}>
          Task Manager
        </h1>
        <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: 0 }}>
          Spring Boot REST API · PostgreSQL · KI-Prioritätsanalyse
        </p>
      </div>

      {/* Metric cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: "1.5rem" }}>
        {[
          { key: "ALL", label: "Gesamt" },
          { key: "OPEN", label: "Offen" },
          { key: "IN_PROGRESS", label: "Aktiv" },
          { key: "DONE", label: "Erledigt" },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            style={{
              background: filter === key ? "var(--color-background-secondary)" : "var(--color-background-secondary)",
              border: filter === key ? "2px solid var(--color-border-info)" : "0.5px solid var(--color-border-tertiary)",
              borderRadius: 8,
              padding: "0.75rem",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "0 0 2px" }}>{label}</p>
            <p style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)", margin: 0 }}>{counts[key]}</p>
          </button>
        ))}
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <NewTaskForm onCreated={handleCreated} />
      </div>

      {apiError && (
        <div style={{
          background: "var(--color-background-danger)",
          border: "0.5px solid var(--color-border-danger)",
          borderRadius: 8,
          padding: "12px 16px",
          marginBottom: "1rem",
          fontSize: 13,
          color: "var(--color-text-danger)",
        }}>
          ⚠️ Backend nicht erreichbar. Starte die Spring Boot App mit <code>docker-compose up</code>.
        </div>
      )}

      {loading ? (
        <p style={{ fontSize: 14, color: "var(--color-text-secondary)", textAlign: "center", padding: "2rem 0" }}>
          Lade Aufgaben…
        </p>
      ) : filtered.length === 0 ? (
        <p style={{ fontSize: 14, color: "var(--color-text-secondary)", textAlign: "center", padding: "2rem 0" }}>
          Keine Aufgaben vorhanden.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onDelete={handleDelete}
              onReanalyze={handleReanalyze}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
