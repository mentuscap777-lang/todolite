const express = require('express');
const cors = require('cors');
const store = require('./store');

const app = express();

app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

function parseTaskId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/api/tasks', (req, res) => {
  res.status(200).json(store.getTasks());
});

app.post('/api/tasks', (req, res) => {
  const rawTitle = req.body?.title;
  const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const task = store.createTask(title);
  return res.status(201).json(task);
});

app.patch('/api/tasks/:id', (req, res) => {
  const id = parseTaskId(req.params.id);
  if (!id) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const body = req.body ?? {};
  const hasTitle = Object.prototype.hasOwnProperty.call(body, 'title');
  const hasCompleted = Object.prototype.hasOwnProperty.call(body, 'completed');

  if (!hasTitle && !hasCompleted) {
    return res
      .status(400)
      .json({ error: 'At least one field (title or completed) is required' });
  }

  const updates = {};

  if (hasTitle) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    updates.title = title;
  }

  if (hasCompleted) {
    if (typeof body.completed !== 'boolean') {
      return res.status(400).json({ error: 'Completed must be a boolean' });
    }
    updates.completed = body.completed;
  }

  const updated = store.updateTask(id, updates);
  if (!updated) {
    return res.status(404).json({ error: 'Task not found' });
  }

  return res.status(200).json(updated);
});

app.delete('/api/tasks/completed', (req, res) => {
  store.clearCompletedTasks();
  return res.status(204).send();
});

app.delete('/api/tasks/:id', (req, res) => {
  const id = parseTaskId(req.params.id);
  if (!id) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const deleted = store.deleteTask(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Task not found' });
  }

  return res.status(204).send();
});

module.exports = app;
