const fs = require('fs');
const path = require('path');
const request = require('supertest');
const { createApp } = require('../../server/app');
const { openDatabase } = require('../../server/db');

describe('todos API', () => {
  const testScratchDirectory = path.join(__dirname, '..', '..', '.tmp');
  let temporaryDirectory;
  let databasePath;
  let database;
  let app;

  async function openTestApp() {
    database = await openDatabase(databasePath);
    app = createApp({ database });
  }

  beforeEach(async () => {
    fs.mkdirSync(testScratchDirectory, { recursive: true });
    temporaryDirectory = fs.mkdtempSync(path.join(testScratchDirectory, 'todos-api-'));
    databasePath = path.join(temporaryDirectory, 'todos.sqlite');
    await openTestApp();
  });

  afterEach(async () => {
    if (database) {
      await database.close();
      database = null;
    }

    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  });

  test('lists an initially empty collection', async () => {
    const response = await request(app).get('/api/todos').expect(200);

    expect(response.body).toEqual({ todos: [] });
  });

  test('creates todos with normalized output and supports list/detail reads', async () => {
    const createResponse = await request(app)
      .post('/api/todos')
      .send({ title: '  Buy milk  ', description: '  Two gallons  ' })
      .expect(201);

    expect(createResponse.body.todo).toEqual({
      id: expect.any(Number),
      title: 'Buy milk',
      description: 'Two gallons',
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });

    const id = createResponse.body.todo.id;

    await request(app)
      .get('/api/todos')
      .expect(200)
      .expect((response) => {
        expect(response.body.todos).toHaveLength(1);
        expect(response.body.todos[0].id).toBe(id);
      });

    await request(app)
      .get(`/api/todos/${id}`)
      .expect(200)
      .expect((response) => {
        expect(response.body.todo).toEqual(createResponse.body.todo);
      });
  });

  test('updates a todo without requiring every field', async () => {
    const created = await request(app)
      .post('/api/todos')
      .send({ title: 'Original', description: 'Keep me' })
      .expect(201);

    const id = created.body.todo.id;
    const updateResponse = await request(app)
      .patch(`/api/todos/${id}`)
      .send({ title: '  Updated  ' })
      .expect(200);

    expect(updateResponse.body.todo).toMatchObject({
      id,
      title: 'Updated',
      description: 'Keep me',
    });
    expect(updateResponse.body.todo.updatedAt).not.toBe('');
  });

  test('deletes a todo and reports it missing afterwards', async () => {
    const created = await request(app)
      .post('/api/todos')
      .send({ title: 'Delete me', description: '' })
      .expect(201);

    const id = created.body.todo.id;

    await request(app).delete(`/api/todos/${id}`).expect(204).expect('');

    await request(app)
      .get(`/api/todos/${id}`)
      .expect(404)
      .expect((response) => {
        expect(response.body).toEqual({
          error: { code: 'NOT_FOUND', message: 'Todo not found.' },
        });
      });
  });

  test('persists todos across database reconnection', async () => {
    const created = await request(app)
      .post('/api/todos')
      .send({ title: 'Persist me', description: 'Across handles' })
      .expect(201);

    await database.close();
    database = null;
    await openTestApp();

    await request(app)
      .get(`/api/todos/${created.body.todo.id}`)
      .expect(200)
      .expect((response) => {
        expect(response.body.todo).toMatchObject({
          id: created.body.todo.id,
          title: 'Persist me',
          description: 'Across handles',
        });
      });
  });

  test('rejects blank, oversized, wrong-type, and unsupported fields without storing rows', async () => {
    const tooLongTitle = 'a'.repeat(121);
    const tooLongDescription = 'b'.repeat(2001);

    await request(app)
      .post('/api/todos')
      .send({ title: '   ', description: '' })
      .expect(400)
      .expect((response) => {
        expect(response.body.error.code).toBe('VALIDATION_ERROR');
        expect(response.body.error.details).toEqual([
          { field: 'title', message: 'Title is required.' },
        ]);
      });

    await request(app)
      .post('/api/todos')
      .send({ title: tooLongTitle, description: tooLongDescription })
      .expect(400)
      .expect((response) => {
        expect(response.body.error.details).toEqual([
          { field: 'title', message: 'Title must be 120 characters or fewer.' },
          { field: 'description', message: 'Description must be 2000 characters or fewer.' },
        ]);
      });

    await request(app)
      .post('/api/todos')
      .send({ title: 42, description: false })
      .expect(400)
      .expect((response) => {
        expect(response.body.error.details).toEqual([
          { field: 'title', message: 'Title is required and must be a string.' },
          { field: 'description', message: 'Description must be a string.' },
        ]);
      });

    await request(app)
      .post('/api/todos')
      .send({ title: 'Valid title', completed: true })
      .expect(400)
      .expect((response) => {
        expect(response.body.error.details).toEqual([
          { field: 'completed', message: 'Unsupported field.' },
        ]);
      });

    await request(app)
      .get('/api/todos')
      .expect(200)
      .expect((response) => {
        expect(response.body.todos).toEqual([]);
      });
  });

  test('returns stable validation errors for malformed and missing IDs', async () => {
    await request(app)
      .get('/api/todos/not-a-number')
      .expect(400)
      .expect((response) => {
        expect(response.body).toEqual({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Todo ID must be a positive integer.',
            details: [{ field: 'id', message: 'Todo ID must be a positive integer.' }],
          },
        });
      });

    await request(app)
      .patch('/api/todos/999')
      .send({ title: 'Missing' })
      .expect(404)
      .expect((response) => {
        expect(response.body).toEqual({
          error: { code: 'NOT_FOUND', message: 'Todo not found.' },
        });
      });

    await request(app)
      .delete('/api/todos/999')
      .expect(404)
      .expect((response) => {
        expect(response.body).toEqual({
          error: { code: 'NOT_FOUND', message: 'Todo not found.' },
        });
      });
  });

  test('rejects malformed JSON with a stable error contract', async () => {
    await request(app)
      .post('/api/todos')
      .set('Content-Type', 'application/json')
      .send('{"title":')
      .expect(400)
      .expect((response) => {
        expect(response.body).toEqual({
          error: {
            code: 'MALFORMED_JSON',
            message: 'Request body must contain valid JSON.',
          },
        });
      });
  });
});
