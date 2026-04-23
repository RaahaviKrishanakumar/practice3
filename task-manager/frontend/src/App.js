import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "https://practice3-production-b9fd.up.railway.app/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error("Unable to load tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      setError("Title is required");
      return;
    }

    try {
      setError("");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          dueDate: formData.dueDate || undefined
        })
      });

      if (!response.ok) {
        throw new Error("Unable to create task");
      }

      const newTask = await response.json();
      setTasks((current) => [newTask, ...current]);
      setFormData({
        title: "",
        description: "",
        dueDate: ""
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const completeTask = async (taskId) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${taskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: "completed" })
      });

      if (!response.ok) {
        throw new Error("Unable to update task");
      }

      const updatedTask = await response.json();
      setTasks((current) =>
        current.map((task) => (task._id === taskId ? updatedTask : task))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${taskId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete task");
      }

      setTasks((current) => current.filter((task) => task._id !== taskId));
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (date) => {
    if (!date) {
      return "No due date";
    }

    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  return (
    <main className="app">
      <section className="task-panel">
        <div className="heading">
          <p>Task Manager</p>
          <h1>Plan the work. Finish the work.</h1>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          <label>
            Title
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Write project proposal"
              required
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Add useful context"
              rows="4"
            />
          </label>

          <label>
            Due date
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </label>

          <button type="submit">Add Task</button>
        </form>
      </section>

      <section className="tasks-section">
        <div className="section-title">
          <h2>Tasks</h2>
          <span>{tasks.length} total</span>
        </div>

        {error && <p className="message error">{error}</p>}
        {loading && <p className="message">Loading tasks...</p>}

        {!loading && tasks.length === 0 && (
          <p className="empty-state">No tasks yet. Add one to get started.</p>
        )}

        <div className="task-list">
          {tasks.map((task) => (
            <article className={`task-card ${task.status}`} key={task._id}>
              <div>
                <div className="task-card-header">
                  <h3>{task.title}</h3>
                  <span>{task.status}</span>
                </div>
                {task.description && <p>{task.description}</p>}
                <time>{formatDate(task.dueDate)}</time>
              </div>

              <div className="task-actions">
                <button
                  type="button"
                  onClick={() => completeTask(task._id)}
                  disabled={task.status === "completed"}
                >
                  Complete
                </button>
                <button type="button" className="danger" onClick={() => deleteTask(task._id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;

