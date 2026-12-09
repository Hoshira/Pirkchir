import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ErrorState from "../components/ErrorState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import { deleteTask, getTask, updateTask } from "../api/tasksApi.js";

export default function TaskDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function load() {
    setLoading(true);
    setError("");
    getTask(id)
      .then((data) => {
        setTask(data);
        setStatus(data.status);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleStatusChange(e) {
    e.preventDefault();
    try {
      const updated = await updateTask(id, { status });
      setTask(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    if (!confirm("Удалить задачу?")) return;
    try {
      await deleteTask(id);
      navigate("/tasks");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!task) return <ErrorState message="Задача не найдена" />;

  return (
    <>
      <header className="topbar">
        <div>
          <p className="eyebrow">{task.project}</p>
          <h1>{task.title}</h1>
          <p className="subtitle">Срок: {task.dueDate}</p>
        </div>
        <Link className="ghostButton linkButton" to="/tasks">
          Назад к списку
        </Link>
      </header>

      <section className="panel">
        <p>
          <strong>Статус:</strong> {task.status}
        </p>
        <p>
          <strong>Приоритет:</strong> {task.priority}
        </p>

        <form onSubmit={handleStatusChange} className="taskForm">
          <select
            className="formInput"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Нужно сделать">Нужно сделать</option>
            <option value="В работе">В работе</option>
            <option value="Готово">Готово</option>
          </select>
          <button className="primaryButton" type="submit">
            Сохранить статус
          </button>
          <button className="ghostButton" type="button" onClick={handleDelete}>
            Удалить задачу
          </button>
        </form>
      </section>
    </>
  );
}
