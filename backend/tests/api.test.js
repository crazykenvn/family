import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.REDIS_DISABLED = 'true';
process.env.DB_SYNC = 'true';
process.env.EMAIL_DISABLED = 'true';
process.env.RATE_LIMIT_MAX = '10000';

const { default: app } = await import('../app.js');
const { default: sequelize } = await import('../config/db.js');
const { initModels, AdminUnit } = await import('../models/index.js');

let authToken;
let provinceId;
let communeId;

before(async () => {
  initModels();
  await sequelize.sync({ force: true });

  const province = await AdminUnit.create({
    name: 'Test Province',
    type: 'province',
    status: 'active'
  });
  const commune = await AdminUnit.create({
    name: 'Test Commune',
    type: 'commune',
    status: 'active',
    parentId: province.id
  });

  provinceId = province.id;
  communeId = commune.id;

  await request(app).post('/auth/register').send({
    username: 'testuser',
    email: 'testuser@example.com',
    password: 'secret123',
    full_name: 'Test User'
  });

  const resLogin = await request(app).post('/auth/login').send({
    email: 'testuser@example.com',
    password: 'secret123'
  });

  assert.equal(resLogin.status, 200);
  authToken = resLogin.body.access_token;
});

after(async () => {
  await sequelize.close();
});

test('health check', async () => {
  const res = await request(app).get('/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('register/login and nearby families', async () => {
  assert.ok(authToken);
  const resCreateFamily = await request(app)
    .post('/family/create')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      family_name: 'Test Family',
      province_id: provinceId,
      commune_id: communeId,
      is_public: true
    });

  assert.equal(resCreateFamily.status, 201);
  assert.ok(resCreateFamily.body.family?.id);

  const resNearby = await request(app)
    .get(`/family/nearby?commune_id=${communeId}`)
    .set('Authorization', `Bearer ${authToken}`);

  assert.equal(resNearby.status, 200);
  assert.ok(Array.isArray(resNearby.body.families));
  assert.ok(resNearby.body.families.length >= 1);
});

test('validation error format', async () => {
  const res = await request(app)
    .get('/family/nearby')
    .set('Authorization', `Bearer ${authToken}`);

  assert.equal(res.status, 400);
  assert.equal(res.body.error?.code, 'VALIDATION_ERROR');
});
