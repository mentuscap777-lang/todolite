const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('./app');
const store = require('./store');

describe('GET /api/health', () => {
  it('returns status ok with HTTP 200', async () => {
    const response = await request(app).get('/api/health');

    assert.equal(response.status, 200);
    assert.match(response.headers['content-type'], /application\/json/);
    assert.deepEqual(response.body, { status: 'ok' });
  });

  it('includes CORS header for http://localhost:4200', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:4200');

    assert.equal(response.status, 200);
    assert.equal(
      response.headers['access-control-allow-origin'],
      'http://localhost:4200'
    );
  });
});

describe('Tasks API (/api/tasks)', () => {
  beforeEach(() => {
    store.resetStore();
  });

  it('lists empty tasks initially and returns created tasks', async () => {
    const initial = await request(app).get('/api/tasks');
    assert.equal(initial.status, 200);
    assert.deepEqual(initial.body, []);

    await request(app).post('/api/tasks').send({ title: 'Buy milk' });
    await request(app).post('/api/tasks').send({ title: 'Call Alice' });

    const list = await request(app).get('/api/tasks');
    assert.equal(list.status, 200);
    assert.deepEqual(list.body, [
      { id: 1, title: 'Buy milk', completed: false },
      { id: 2, title: 'Call Alice', completed: false },
    ]);
  });

  it('creates a task and trims title whitespace', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .send({ title: '  Learn Angular  ' });

    assert.equal(response.status, 201);
    assert.deepEqual(response.body, {
      id: 1,
      title: 'Learn Angular',
      completed: false,
    });
  });

  it('rejects empty or whitespace-only titles with HTTP 400', async () => {
    const empty = await request(app).post('/api/tasks').send({ title: '' });
    assert.equal(empty.status, 400);

    const spaces = await request(app).post('/api/tasks').send({ title: '   ' });
    assert.equal(spaces.status, 400);

    const missing = await request(app).post('/api/tasks').send({});
    assert.equal(missing.status, 400);

    const list = await request(app).get('/api/tasks');
    assert.deepEqual(list.body, []);
  });

  it('marks a task as completed and handles invalid or missing ids', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Finish spec' });

    const completed = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .send({ completed: true });
    assert.equal(completed.status, 200);
    assert.deepEqual(completed.body, {
      id: 1,
      title: 'Finish spec',
      completed: true,
    });

    const uncompleted = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .send({ completed: false });
    assert.equal(uncompleted.status, 200);
    assert.equal(uncompleted.body.completed, false);

    const badBody = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .send({ completed: 'yes' });
    assert.equal(badBody.status, 400);

    const notFound = await request(app)
      .patch('/api/tasks/999')
      .send({ completed: true });
    assert.equal(notFound.status, 404);
  });

  it('edits task title via PATCH /api/tasks/:id and validates non-empty title', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Old title' });

    const renamed = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .send({ title: '  New title  ' });
    assert.equal(renamed.status, 200);
    assert.deepEqual(renamed.body, {
      id: 1,
      title: 'New title',
      completed: false,
    });

    const emptyEdit = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .send({ title: '   ' });
    assert.equal(emptyEdit.status, 400);

    const missingFields = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .send({});
    assert.equal(missingFields.status, 400);

    const notFound = await request(app)
      .patch('/api/tasks/999')
      .send({ title: 'Ghost task' });
    assert.equal(notFound.status, 404);

    const list = await request(app).get('/api/tasks');
    assert.equal(list.body[0].title, 'New title');
  });

  it('deletes a task and returns 404 when task does not exist', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Temporary task' });

    const deleted = await request(app).delete(`/api/tasks/${created.body.id}`);
    assert.equal(deleted.status, 204);

    const list = await request(app).get('/api/tasks');
    assert.deepEqual(list.body, []);

    const missing = await request(app).delete(`/api/tasks/${created.body.id}`);
    assert.equal(missing.status, 404);
  });

  it('clears all completed tasks via DELETE /api/tasks/completed', async () => {
    const t1 = await request(app).post('/api/tasks').send({ title: 'Keep me' });
    const t2 = await request(app).post('/api/tasks').send({ title: 'Clear 1' });
    const t3 = await request(app).post('/api/tasks').send({ title: 'Clear 2' });

    await request(app)
      .patch(`/api/tasks/${t2.body.id}`)
      .send({ completed: true });
    await request(app)
      .patch(`/api/tasks/${t3.body.id}`)
      .send({ completed: true });

    const cleared = await request(app).delete('/api/tasks/completed');
    assert.equal(cleared.status, 204);

    const list = await request(app).get('/api/tasks');
    assert.deepEqual(list.body, [
      { id: t1.body.id, title: 'Keep me', completed: false },
    ]);
  });
});
