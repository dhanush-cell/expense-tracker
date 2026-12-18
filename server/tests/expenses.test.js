const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/Expense');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterEach(async () => {
  await Expense.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const valid = { title: 'Lunch', amount: 150, category: 'Food', date: '2026-12-01' };

describe('POST /api/expenses', () => {
  it('creates an expense', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ title: 'Lunch', amount: 150, category: 'Food' });
    expect(await Expense.countDocuments()).toBe(1);
  });

  it('rejects missing title and non-positive amount', async () => {
    const res = await request(app).post('/api/expenses').send({ amount: -5 });
    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['title', 'amount']));
  });

  it('rejects invalid category', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, category: 'Gold' });
    expect(res.status).toBe(400);
  });

  it('ignores unknown fields', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, _id: '507f1f77bcf86cd799439011', hack: 1 });
    expect(res.status).toBe(201);
    expect(res.body.data._id).not.toBe('507f1f77bcf86cd799439011');
    expect(res.body.data.hack).toBeUndefined();
  });

  it('returns 400 on malformed JSON', async () => {
    const res = await request(app).post('/api/expenses').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  beforeEach(async () => {
    await Expense.create([
      { title: 'Tea', amount: 10, category: 'Food', date: '2026-11-01' },
      { title: 'Rent', amount: 20, category: 'Rent', date: '2026-12-01' },
      { title: 'Snacks', amount: 30, category: 'Food', date: '2026-12-10' },
    ]);
  });

  it('lists newest first with pagination meta', async () => {
    const res = await request(app).get('/api/expenses?limit=2');
    expect(res.status).toBe(200);
    expect(res.body.data.map((e) => e.title)).toEqual(['Snacks', 'Rent']);
    expect(res.body.meta).toMatchObject({ total: 3, pages: 2, limit: 2 });
  });

  it('filters by category and date range', async () => {
    const res = await request(app).get('/api/expenses?category=Food&from=2026-12-01');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Snacks');
  });

  it('rejects an invalid category filter', async () => {
    expect((await request(app).get('/api/expenses?category=Nope')).status).toBe(400);
  });
});

describe('GET/PUT/DELETE /api/expenses/:id', () => {
  it('gets, updates and deletes an expense', async () => {
    const created = await Expense.create(valid);
    const id = created._id.toString();

    expect((await request(app).get(`/api/expenses/${id}`)).body.data.title).toBe('Lunch');

    const upd = await request(app).put(`/api/expenses/${id}`).send({ amount: 200 });
    expect(upd.status).toBe(200);
    expect(upd.body.data.amount).toBe(200);

    const bad = await request(app).put(`/api/expenses/${id}`).send({ amount: 0 });
    expect(bad.status).toBe(400);

    expect((await request(app).delete(`/api/expenses/${id}`)).status).toBe(204);
    expect((await request(app).get(`/api/expenses/${id}`)).status).toBe(404);
  });

  it('returns 400 for malformed id and 404 for unknown id', async () => {
    expect((await request(app).get('/api/expenses/123')).status).toBe(400);
    expect((await request(app).get('/api/expenses/507f1f77bcf86cd799439011')).status).toBe(404);
  });
});

describe('GET /api/expenses/summary', () => {
  it('returns totals grouped by category', async () => {
    await Expense.create([
      { title: 'Tea', amount: 10, category: 'Food' },
      { title: 'Rent', amount: 90, category: 'Rent' },
      { title: 'Snacks', amount: 5, category: 'Food' },
    ]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.data.total).toBe(105);
    expect(res.body.data.byCategory[0]).toMatchObject({ category: 'Rent', total: 90 });
  });

  it('returns zeros when empty', async () => {
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.data).toMatchObject({ total: 0, count: 0, byCategory: [] });
  });
});

describe('unknown routes', () => {
  it('returns 404 JSON', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/not found/i);
  });
});
