const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const store = require('./store');

describe('store', () => {
  beforeEach(() => {
    store.resetStore();
  });

  it('starts empty and creates tasks with incremental ids', () => {
    assert.deepEqual(store.getTasks(), []);

    const first = store.createTask('Buy milk');
    const second = store.createTask('Walk dog');

    assert.deepEqual(first, { id: 1, title: 'Buy milk', completed: false });
    assert.deepEqual(second, { id: 2, title: 'Walk dog', completed: false });
    assert.deepEqual(store.getTasks(), [first, second]);
  });

  it('updates completed status and returns null for unknown id', () => {
    const created = store.createTask('Read book');

    const updated = store.updateTaskCompleted(created.id, true);
    assert.deepEqual(updated, { id: 1, title: 'Read book', completed: true });
    assert.equal(store.updateTaskCompleted(999, true), null);
  });

  it('updates task title and/or completed status via updateTask', () => {
    const created = store.createTask('Initial title');

    const renamed = store.updateTask(created.id, { title: 'Updated title' });
    assert.deepEqual(renamed, {
      id: 1,
      title: 'Updated title',
      completed: false,
    });

    const both = store.updateTask(created.id, {
      title: 'Final title',
      completed: true,
    });
    assert.deepEqual(both, {
      id: 1,
      title: 'Final title',
      completed: true,
    });

    assert.equal(store.updateTask(999, { title: 'Missing' }), null);
  });

  it('deletes existing tasks and returns false for unknown id', () => {
    const created = store.createTask('Write tests');

    assert.equal(store.deleteTask(created.id), true);
    assert.deepEqual(store.getTasks(), []);
    assert.equal(store.deleteTask(created.id), false);
  });

  it('clears only completed tasks', () => {
    const first = store.createTask('Pending task');
    const second = store.createTask('Done task 1');
    const third = store.createTask('Done task 2');

    store.updateTaskCompleted(second.id, true);
    store.updateTaskCompleted(third.id, true);

    const removedCount = store.clearCompletedTasks();
    assert.equal(removedCount, 2);
    assert.deepEqual(store.getTasks(), [first]);
  });
});
