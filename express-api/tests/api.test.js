process.env.JWT_SECRET = 'test-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

jest.mock('../src/config/db', () => ({
  pool: {
    query: jest.fn(async (sql) => {
      if (sql.includes('COUNT(*)')) {
        return [[{ total: 1 }]];
      }
      return [[{
        id: 1,
        name: 'Laptop Dell XPS 15',
        description: 'Ordinateur portable',
        price: '1299.99',
        stock: 10,
        category_id: 1,
        category_name: 'Électronique'
      }]];
    }),
    execute: jest.fn(async () => [[{
      id: 1,
      name: 'Laptop Dell XPS 15',
      description: 'Ordinateur portable',
      price: '1299.99',
      stock: 10,
      category_id: 1,
      category_name: 'Électronique'
    }]]),
    getConnection: jest.fn()
  },
  testConnection: jest.fn(async () => {})
}));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../index');

describe('Documentation et santé', () => {
  test('GET /health répond 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('GET /api-docs.json expose la spécification OpenAPI 3.0.3', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.paths['/api/products']).toBeDefined();
    expect(res.body.components.securitySchemes.bearerAuth.scheme).toBe('bearer');
  });
});

describe('Produits', () => {
  test('GET /api/products renvoie la liste paginée', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
  });

  test('POST /api/products sans jeton renvoie 401', async () => {
    const res = await request(app)
      .post('/api/products')
      .send({ name: 'Casque Audio', price: 149.99 });
    expect(res.status).toBe(401);
  });

  test('POST /api/products avec données invalides renvoie 400', async () => {
    const token = jwt.sign({ id: 2, username: 'client1', role: 'user' }, 'test-secret');
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'ab', price: -5 });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });
});

describe('Authentification', () => {
  test('POST /api/auth/register invalide renvoie 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'ab', email: 'pas-un-email', password: 'court' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/auth/me sans jeton renvoie 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('Route inconnue renvoie 404', async () => {
    const res = await request(app).get('/api/inconnue');
    expect(res.status).toBe(404);
  });
});
