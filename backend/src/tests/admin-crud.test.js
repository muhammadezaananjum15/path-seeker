import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcryptjs';

process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-only-access-secret-0123456789abcdef';
process.env.JWT_REFRESH_SECRET = 'test-only-refresh-secret-abcdef0123456789';
process.env.CLIENT_URL = 'http://localhost:3000';

import { connectDB } from '../config/db.js';
import { app } from '../server.js';
import { User } from '../models/User.js';
import { ServiceKey } from '../models/ServiceKey.js';

let mongo;
let server;
let baseUrl;
let adminToken;
let studentToken;

function accessCookie(response) {
  const cookie = response.headers.get('set-cookie') || '';
  return cookie.match(/(?:^|[,;]\s*)accessToken=([^;,]+)/)?.[1];
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri('pathseeker_admin_test');
  await connectDB();

  await User.create({
    name: 'Test Admin',
    email: 'admin-crud@pathseeker.test',
    passwordHash: await bcrypt.hash('PathSeeker@Admin2026!', 10),
    role: 'admin',
    isVerified: true,
  });

  await User.create({
    name: 'Test Student',
    email: 'student-crud@pathseeker.test',
    passwordHash: await bcrypt.hash('StudentPass123456!', 10),
    role: 'student',
    isVerified: true,
  });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}/api`;

  const adminLogin = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin-crud@pathseeker.test', password: 'PathSeeker@Admin2026!' }),
  });
  adminToken = accessCookie(adminLogin);

  const studentLogin = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student-crud@pathseeker.test', password: 'StudentPass123456!' }),
  });
  studentToken = accessCookie(studentLogin);
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

test('blocks non-admin users from admin routes', async () => {
  const res = await fetch(`${baseUrl}/admin/users`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(res.status, 403);
});

test('admin can perform full CRUD on careers', async () => {
  const createRes = await fetch(`${baseUrl}/admin/careers`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'AI Platform Engineer',
      domain: 'Technology',
      description: 'Build reliable AI systems.',
      educationPath: 'B.S. in Computer Science or equivalent project portfolio',
      expectedSalaryRange: { min: 95000, max: 165000 },
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  const id = created.career._id;

  const listRes = await fetch(`${baseUrl}/admin/careers`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(listRes.status, 200);
  const listed = await listRes.json();
  assert.ok(listed.careers.some((c) => c._id === id));

  const updateRes = await fetch(`${baseUrl}/admin/careers/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Senior AI Platform Engineer' }),
  });
  assert.equal(updateRes.status, 200);
  assert.equal((await updateRes.json()).career.title, 'Senior AI Platform Engineer');

  const delRes = await fetch(`${baseUrl}/admin/careers/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(delRes.status, 200);
});

test('admin can perform full CRUD on content/blogs', async () => {
  const createRes = await fetch(`${baseUrl}/admin/content`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'How to Ship AI Evals', category: 'Engineering', body: 'Practical evaluation guide.' }),
  });
  assert.equal(createRes.status, 201);
  const id = (await createRes.json()).content._id;

  const listRes = await fetch(`${baseUrl}/admin/content`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(listRes.status, 200);

  const updateRes = await fetch(`${baseUrl}/admin/content/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'How to Ship Reliable AI Evals' }),
  });
  assert.equal(updateRes.status, 200);

  const delRes = await fetch(`${baseUrl}/admin/content/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(delRes.status, 200);
});

test('public jobs and blog APIs read database content and hide drafts', async () => {
  const { Content } = await import('../models/Content.js');
  const published = await Content.create({ title: 'Published field note', body: 'A public guide.', status: 'published' });
  const draft = await Content.create({ title: 'Private draft', body: 'Not ready to publish.', status: 'draft' });

  const jobs = await fetch(`${baseUrl}/jobs`);
  assert.equal(jobs.status, 200);
  assert.ok(Array.isArray((await jobs.json()).careers));

  const blogs = await fetch(`${baseUrl}/blogs`);
  assert.equal(blogs.status, 200);
  assert.ok((await blogs.json()).articles.some((item) => String(item._id) === String(published._id)));

  const publishedArticle = await fetch(`${baseUrl}/blogs/${published._id}`);
  assert.equal(publishedArticle.status, 200);
  const hiddenDraft = await fetch(`${baseUrl}/blogs/${draft._id}`);
  assert.equal(hiddenDraft.status, 404);
});

test('admin can store encrypted API keys in MongoDB without exposing plaintext', async () => {
  const secret = 'AIzaSyTestSecretKeyValue1234567890';
  const putRes = await fetch(`${baseUrl}/admin/keys/GEMINI_API_KEY`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ value: secret }),
  });
  assert.equal(putRes.status, 200);
  const putBody = await putRes.json();
  assert.equal(putBody.key.configured, true);
  assert.notEqual(putBody.key.maskedPreview, secret);

  const stored = await ServiceKey.findOne({ service: 'GEMINI_API_KEY' }).lean();
  assert.ok(stored);
  assert.notEqual(stored.encryptedValue, secret);

  const delRes = await fetch(`${baseUrl}/admin/keys/GEMINI_API_KEY`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(delRes.status, 200);
});
