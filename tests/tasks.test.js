const request = require('supertest');
const app = require('../src/app');
const Task = require('../src/models/Task');

const getAuthToken = async () => {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({
      name: 'Task User',
      email: 'taskuser@example.com',
      password: 'password123',
    });
  return res.body.data.token;
};

describe('Tasks API', () => {
  let token;

  beforeEach(async () => {
    token = await getAuthToken();
  });

  describe('POST /api/v1/tasks', () => {
    it('should create a task', async () => {
      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'My first task', description: 'Do something' });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.task.title).toBe('My first task');
      expect(res.body.data.task.description).toBe('Do something');
      expect(res.body.data.task.completed).toBe(false);
      expect(res.body.data.task.user).toBeDefined();
    });

    it('should reject without auth', async () => {
      const res = await request(app)
        .post('/api/v1/tasks')
        .send({ title: 'No auth task' });
      expect(res.status).toBe(401);
    });

    it('should reject empty title', async () => {
      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/tasks', () => {
    it('should return paginated tasks', async () => {
      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Task 1' });
      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Task 2' });

      const res = await request(app)
        .get('/api/v1/tasks?page=1&limit=10')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data.tasks.length).toBe(2);
      expect(res.body.data.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
      });
    });

    it('should filter by completed', async () => {
      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Done', completed: true });
      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Todo', completed: false });

      const res = await request(app)
        .get('/api/v1/tasks?completed=true')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data.tasks.every((t) => t.completed)).toBe(true);
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/api/v1/tasks');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/tasks/:id', () => {
    it('should return a task by id', async () => {
      const create = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Single task' });
      const id = create.body.data.task._id;

      const res = await request(app)
        .get(`/api/v1/tasks/${id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data.task.title).toBe('Single task');
    });

    it('should return 404 for non-existent id', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app)
        .get(`/api/v1/tasks/${fakeId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /api/v1/tasks/:id', () => {
    it('should update a task', async () => {
      const create = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Original' });
      const id = create.body.data.task._id;

      const res = await request(app)
        .patch(`/api/v1/tasks/${id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Updated', completed: true });
      expect(res.status).toBe(200);
      expect(res.body.data.task.title).toBe('Updated');
      expect(res.body.data.task.completed).toBe(true);
    });

    it('should return 404 for other user task', async () => {
      const otherRes = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Other', email: 'other@example.com', password: 'pass123' });
      const otherToken = otherRes.body.data.token;
      const create = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ title: 'Other user task' });
      const id = create.body.data.task._id;
      const res = await request(app)
        .patch(`/api/v1/tasks/${id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Hacked' });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/v1/tasks/:id', () => {
    it('should delete own task', async () => {
      const create = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'To delete' });
      const id = create.body.data.task._id;

      const res = await request(app)
        .delete(`/api/v1/tasks/${id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deleted/i);
    });

    it('should return 404 for other user task', async () => {
      const otherRes = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Other', email: 'other2@example.com', password: 'pass123' });
      const otherToken = otherRes.body.data.token;
      const create = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ title: 'Other task' });
      const id = create.body.data.task._id;

      const res = await request(app)
        .delete(`/api/v1/tasks/${id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(404);
    });
  });
});
