import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';
const API = 'http://localhost:5000/api/todos';
export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const report = e => setError(e.response?.data?.message || 'Cannot connect to the server.');
  useEffect(() => {
    axios.get(API).then(r => setTodos(r.data)).catch(report).finally(() => setLoading(false));
  }, []);
  async function perform(action) {
    setBusy(true); setError('');
    try { await action(); } catch (e) { report(e); } finally { setBusy(false); }
  }
  function submit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    perform(async () => {
      if (editing) {
        const { data } = await axios.put(`${API}/${editing}`, { title });
        setTodos(old => old.map(t => t._id === editing ? data : t));
      } else {
        const { data } = await axios.post(API, { title });
        setTodos(old => [data, ...old]);
      }
      setTitle(''); setEditing(null);
    });
  }
  function toggle(todo) {
    perform(async () => {
      const { data } = await axios.put(`${API}/${todo._id}`, { completed: !todo.completed });
      setTodos(old => old.map(t => t._id === todo._id ? data : t));
    });
  }
  function remove(id) {
    perform(async () => {
      await axios.delete(`${API}/${id}`);
      setTodos(old => old.filter(t => t._id !== id));
      if (editing === id) { setEditing(null); setTitle(''); }
    });
  }
  return <main className="card">
    <h1>My To-Do List</h1><p className="subtitle">Organize your daily tasks</p>
    <form onSubmit={submit}>
      <input aria-label="Task title" placeholder="Enter a new task..." value={title} onChange={e => setTitle(e.target.value)} disabled={busy || loading} required />
      <button disabled={busy || loading}>{editing ? 'Update' : 'Add'}</button>
      {editing && <button type="button" className="edit" disabled={busy} onClick={() => {setEditing(null);setTitle('');}}>Cancel</button>}
    </form>
    {error && <p role="alert" className="error">{error}</p>}
    <p className="count">{todos.length} tasks · {todos.filter(t => t.completed).length} completed</p>
    {loading ? <p>Loading tasks...</p> : !todos.length && !error ? <p className="empty">No tasks yet. Add your first task!</p> : null}
    <ul>{todos.map(todo => <li key={todo._id}>
      <button type="button" className={`task ${todo.completed ? 'completed' : ''}`} aria-pressed={todo.completed} disabled={busy} onClick={() => toggle(todo)}>{todo.completed ? '☑' : '☐'} {todo.title}</button>
      <button className="edit" disabled={busy} onClick={() => {setEditing(todo._id);setTitle(todo.title);}}>Edit</button>
      <button className="delete" disabled={busy} onClick={() => remove(todo._id)}>Delete</button>
    </li>)}</ul>
  </main>;
}
