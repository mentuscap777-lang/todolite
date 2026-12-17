let tasks = [];
let nextId = 1;

function getTasks() {
  return tasks.map((task) => ({ ...task }));
}

function createTask(title) {
  const task = {
    id: nextId++,
    title,
    completed: false,
  };
  tasks.push(task);
  return { ...task };
}

function updateTask(id, updates) {
  const task = tasks.find((item) => item.id === id);
  if (!task) {
    return null;
  }
  if (updates.title !== undefined) {
    task.title = updates.title;
  }
  if (updates.completed !== undefined) {
    task.completed = updates.completed;
  }
  return { ...task };
}

function updateTaskCompleted(id, completed) {
  return updateTask(id, { completed });
}

function deleteTask(id) {
  const index = tasks.findIndex((item) => item.id === id);
  if (index === -1) {
    return false;
  }
  tasks.splice(index, 1);
  return true;
}

function clearCompletedTasks() {
  const initialCount = tasks.length;
  tasks = tasks.filter((task) => !task.completed);
  return initialCount - tasks.length;
}

function resetStore() {
  tasks = [];
  nextId = 1;
}

module.exports = {
  getTasks,
  createTask,
  updateTask,
  updateTaskCompleted,
  deleteTask,
  clearCompletedTasks,
  resetStore,
};
