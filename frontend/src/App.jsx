
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  // Dashboard statistics
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    return true;
  });

  // Fetch all tasks
  const fetchTasks = async () => {
    try {
      setError("");

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch tasks");
      }

      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add or update a task
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            ...(isEditing && {
              completed:
                tasks.find((task) => task._id === editingId)
                  ?.completed ?? false,
            }),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setTitle("");
      setDescription("");
      setEditingId(null);

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Load task details into the form
  const handleEdit = (task) => {
    setTitle(task.title);
    setDescription(task.description);
    setEditingId(task._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setTitle("");
    setDescription("");
    setEditingId(null);
    setError("");
  };

  // Toggle completion status
  const handleToggle = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}/toggle`, {
        method: "PATCH",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update task");
      }

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete a task
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete task");
      }

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Task Manager</h1>
          <p>Organize your work. Stay productive.</p>
        </div>

        <div className="header-label">PERSONAL WORKSPACE</div>
      </header>

      <main className="container">
        {/* Dashboard statistics */}
        <section className="stats">
          <div className="stat-card">
            <span>Total Tasks</span>
            <h2>{totalTasks}</h2>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <h2>{pendingTasks}</h2>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <h2>{completedTasks}</h2>
          </div>
        </section>

        {/* Add / Edit form */}
        <section className="form-section">
          <div className="section-heading">
            <div>
              <h2>{editingId ? "Edit Task" : "Create a Task"}</h2>
              <p>
                {editingId
                  ? "Update your task details."
                  : "Add something you want to accomplish."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="title">Task Title</label>

            <input
              id="title"
              type="text"
              placeholder="e.g. Learn Docker"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <label htmlFor="description">Description</label>

            <textarea
              id="description"
              placeholder="Add some details about your task..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="3"
            />

            <div className="form-actions">
              <button
                type="submit"
                className="primary-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Task"
                    : "Add Task"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Task list */}
        <section className="tasks-section">
          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Manage your daily activities.</p>
            </div>

            <span className="task-count">
              {filteredTasks.length} tasks
            </span>

            {/* Task filters */}
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
              aria-label="Filter tasks"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {error && <p className="error-message">{error}</p>}

          {loading ? (
            <p className="empty-message">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-message">
              <h3>
                {tasks.length === 0
                  ? "No tasks yet"
                  : "No matching tasks"}
              </h3>

              <p>
                {tasks.length === 0
                  ? "Create your first task using the form above."
                  : "Try selecting a different filter."}
              </p>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <article className="task-card" key={task._id}>
                  <div className="task-content">
                    <input
                      className="task-checkbox"
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggle(task._id)}
                      aria-label={`Mark ${task.title} as completed`}
                    />

                    <div className="task-details">
                      <h3
                        className={
                          task.completed ? "completed" : ""
                        }
                      >
                        {task.title}
                      </h3>

                      <p>{task.description || "No description"}</p>

                      <span
                        className={`status ${
                          task.completed ? "done" : "pending"
                        }`}
                      >
                        {task.completed ? "Completed" : "Pending"}
                      </span>
                    </div>
                  </div>

                  <div className="task-actions">
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(task)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>Task Manager · Built with React, Express & MongoDB</p>
      </footer>
    </div>
  );
}

export default App;
