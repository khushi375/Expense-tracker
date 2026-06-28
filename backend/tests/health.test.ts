import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';

describe('Health & Readiness APIs', () => {
  it('GET /health should return 200 and status UP', async () => {
    const res = await request(app).get('/health');
    
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'UP');
    expect(res.body).toHaveProperty('timestamp');
  });

  it('GET /ready should return database state status', async () => {
    const res = await request(app).get('/ready');
    
    // In test environment without connecting to MongoDB, it will return 503 Service Unavailable
    expect([200, 503]).toContain(res.status);
    expect(res.body).toHaveProperty('db');
    expect(res.body).toHaveProperty('uptime');
  });

  it('GET /api/v1 should return v1 details and requestId header', async () => {
    const res = await request(app).get('/api/v1');
    
    expect(res.status).toBe(200);
    expect(res.headers).toHaveProperty('x-request-id');
    expect(res.body).toHaveProperty('requestId');
    expect(res.body.message).toContain('Welcome to Expense Tracker Pro API v1');
  });
});
