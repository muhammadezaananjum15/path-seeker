import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcryptjs';

process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-only-access-secret-0123456789abcdef';
process.env.JWT_REFRESH_SECRET = 'test-only-refresh-secret-abcdef0123456789';
process.env.CLIENT_URL = 'http://localhost:3000';
process.env.GEMINI_API_KEY = '';
process.env.GOOGLE_AGENT_PLATFORM_API_KEY = '';
process.env.ANTHROPIC_API_KEY = '';
process.env.EMAIL_USER = '';
process.env.EMAIL_PASS = '';
process.env.EMAIL_HOST = '';

let mongo;
let apiServer;
let app;
let connectDB;
let User;
let Profile;
let Bookmark;
let QuizQuestion;
let QuizResult;
let baseUrl;
let users;
let tokens;
let refreshTokens;
let bookmarkId;
let quizQuestionId;

async function listen() {
  apiServer = app.listen(0);
  await new Promise((resolve, reject) => {
    apiServer.once('listening', resolve);
    apiServer.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${apiServer.address().port}`;
}

async function closeApi() {
  if (!apiServer) return;
  await new Promise((resolve, reject) => apiServer.close((error) => error ? reject(error) : resolve()));
  apiServer = null;
}

async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  const type = response.headers.get('content-type') || '';
  const body = type.includes('application/json') ? await response.json() : await response.text();
  return { response, body };
}

function cookieValue(response, name) {
  const cookie = response.headers.get('set-cookie') || '';
  return cookie.match(new RegExp(`(?:^|[,;]\\s*)${name}=([^;,]+)`))?.[1];
}

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 30000 } });
  process.env.MONGO_URI = mongo.getUri('pathseeker_test');
  ({ app } = await import('../server.js'));
  ({ connectDB } = await import('../config/db.js'));
  ({ User } = await import('../models/User.js'));
  ({ Profile } = await import('../models/Profile.js'));
  ({ Bookmark } = await import('../models/Bookmark.js'));
  ({ QuizQuestion } = await import('../models/QuizQuestion.js'));
  ({ QuizResult } = await import('../models/QuizResult.js'));
  await connectDB();
  await Promise.all([User.init(), Profile.init(), Bookmark.init(), QuizQuestion.init(), QuizResult.init()]);
  await listen();
});

after(async () => {
  await closeApi();
  await mongoose.disconnect();
  await mongo?.stop();
});

test('registers and authenticates each public role in MongoDB', async () => {
  users = {};
  tokens = {};
  refreshTokens = {};
  for (const role of ['student', 'graduate', 'professional']) {
    const email = `${role}@pathseeker.test`;
    const registered = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: `Test ${role}`, email, password: 'Integration-Pass-123!', role }),
    });
    assert.equal(registered.response.status, 201);
    assert.ok(registered.body.otp);

    const verified = await request('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp: registered.body.otp }),
    });
    assert.equal(verified.response.status, 200);
    assert.equal(verified.body.user.role, role);
    users[role] = await User.findOne({ email });
    assert.ok(await bcrypt.compare('Integration-Pass-123!', users[role].passwordHash));

    const login = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: 'Integration-Pass-123!' }),
    });
    assert.equal(login.response.status, 200);
    tokens[role] = cookieValue(login.response, 'accessToken');
    refreshTokens[role] = cookieValue(login.response, 'refreshToken');
    assert.ok(tokens[role], 'login should set an HTTP-only access cookie');
    assert.ok(refreshTokens[role], 'login should set an HTTP-only refresh cookie');
  }
  const invalidLogin = await request('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ email: 'student@pathseeker.test', password: 'incorrect-password' }),
  });
  assert.equal(invalidLogin.response.status, 401);
  assert.equal((await request('/api/profile')).response.status, 401);

  const jwt = (await import('jsonwebtoken')).default;
  const expired = jwt.sign({ id: String(users.student._id) }, process.env.JWT_ACCESS_SECRET, { expiresIn: '-1s' });
  assert.equal((await request('/api/profile', { token: expired })).response.status, 401);

  const rotated = await request('/api/auth/refresh', {
    method: 'POST', body: JSON.stringify({ refreshToken: refreshTokens.student }),
  });
  assert.equal(rotated.response.status, 200);
  tokens.student = cookieValue(rotated.response, 'accessToken');
  const nextRefreshToken = cookieValue(rotated.response, 'refreshToken');
  assert.notEqual(nextRefreshToken, refreshTokens.student);
  const rotatedUser = await User.findById(users.student._id).select('+refreshTokenHash');
  const { createHash } = await import('node:crypto');
  assert.equal(createHash('sha256').update(nextRefreshToken).digest('hex'), rotatedUser.refreshTokenHash);
  assert.equal(rotatedUser.refreshToken, null);
  assert.notEqual(createHash('sha256').update(refreshTokens.student).digest('hex'), rotatedUser.refreshTokenHash);
  const replay = await request('/api/auth/refresh', {
    method: 'POST', body: JSON.stringify({ refreshToken: refreshTokens.student }),
  });
  assert.equal(replay.response.status, 401, JSON.stringify(replay.body));

  const attemptedAdmin = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Public Admin', email: 'public-admin@pathseeker.test', password: 'Integration-Pass-123!', role: 'admin' }),
  });
  assert.equal(attemptedAdmin.response.status, 201);
  assert.equal((await User.findOne({ email: 'public-admin@pathseeker.test' })).role, 'student');
});

test('public assistant responds when no external AI key is configured', async () => {
  const reply = await request('/api/chatbot/ask', {
    method: 'POST',
    body: JSON.stringify({ message: 'How do I use the career quiz?' }),
  });
  assert.equal(reply.response.status, 200);
  assert.equal(reply.body.success, true);
  assert.equal(reply.body.provider, 'guided');
  assert.match(reply.body.response, /\/quiz/);

  const savedReply = await request('/api/chatbot/message', {
    method: 'POST', token: tokens.student,
    body: JSON.stringify({ message: 'How do I use the career quiz?' }),
  });
  assert.equal(savedReply.response.status, 200);
  assert.equal(savedReply.body.provider, 'guided');
  assert.equal((await (await import('../models/ChatLog.js')).ChatLog.findOne({ userId: users.student._id })).messages.length, 2);
});

test('persists owned profile, assessment, bookmarks, and notes', async () => {
  const student = users.student;
  const profile = await request('/api/profile', {
    method: 'PUT', token: tokens.student,
    body: JSON.stringify({ educationLevel: 'Undergraduate', skills: ['Python', 'SQL'], bio: 'Integration profile' }),
  });
  assert.equal(profile.response.status, 200);
  assert.deepEqual((await Profile.findOne({ userId: student._id })).skills, ['Python', 'SQL']);

  const question = await QuizQuestion.create({
    questionText: 'Which task would you prefer?', category: 'Interests', type: 'mcq', targetRole: 'all',
    options: [{ label: 'Analyze information', value: 'Data Analyst', scoreMap: { technology: 3, business: 2 } }],
  });
  quizQuestionId = String(question._id);
  const emptyAssessment = await request('/api/quiz/submit', {
    method: 'POST', token: tokens.student, body: JSON.stringify({ answers: [] }),
  });
  assert.equal(emptyAssessment.response.status, 400);
  assert.equal(await QuizResult.countDocuments({ userId: student._id }), 0);

  const assessment = await request('/api/quiz/submit', {
    method: 'POST', token: tokens.student,
    body: JSON.stringify({ answers: [{ questionId: quizQuestionId, selectedValues: ['Data Analyst'] }] }),
  });
  assert.equal(assessment.response.status, 201);
  assert.equal(await QuizResult.countDocuments({ userId: student._id }), 1);

  const added = await request('/api/bookmarks', {
    method: 'POST', token: tokens.student,
    body: JSON.stringify({ itemType: 'career', itemId: 'data-analyst', title: 'Data Analyst', note: 'Review this path' }),
  });
  assert.equal(added.response.status, 201);
  bookmarkId = added.body.bookmark._id;

  const noted = await request(`/api/bookmarks/${bookmarkId}/note`, {
    method: 'PATCH', token: tokens.student, body: JSON.stringify({ note: 'Updated integration note' }),
  });
  assert.equal(noted.response.status, 200);
  assert.equal((await Bookmark.findById(bookmarkId)).note, 'Updated integration note');

  const otherUserBookmarks = await request('/api/bookmarks', { token: tokens.graduate });
  assert.equal(otherUserBookmarks.response.status, 200);
  assert.equal(otherUserBookmarks.body.bookmarks.length, 0);
  const blockedNote = await request(`/api/bookmarks/${bookmarkId}/note`, {
    method: 'PATCH', token: tokens.graduate, body: JSON.stringify({ note: 'Unauthorized edit' }),
  });
  assert.equal(blockedNote.response.status, 404);
  assert.equal((await Bookmark.findById(bookmarkId)).note, 'Updated integration note');
});

test('loads an administrator separately and ignores user-supplied role claims', async () => {
  const admin = await User.create({
    name: 'Integration Admin', email: 'admin@pathseeker.test',
    passwordHash: await bcrypt.hash('Integration-Admin-12345!', 12), role: 'admin', isVerified: true,
  });
  const adminLogin = await request('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ email: admin.email, password: 'Integration-Admin-12345!' }),
  });
  assert.equal(adminLogin.response.status, 200);
  const adminView = await request('/api/admin/users', { token: cookieValue(adminLogin.response, 'accessToken') });
  assert.equal(adminView.response.status, 200);

  const jwt = (await import('jsonwebtoken')).default;
  const forgedRole = jwt.sign({ id: String(users.student._id), role: 'admin' }, process.env.JWT_ACCESS_SECRET);
  const denied = await request('/api/admin/users', { token: forgedRole });
  assert.equal(denied.response.status, 403);
});

test('retains database records after restarting the backend process', async () => {
  assert.ok(await User.findById(users.student._id));
  assert.ok(await Profile.findOne({ userId: users.student._id }));
  assert.ok(await QuizResult.findOne({ userId: users.student._id }));
  assert.ok(await Bookmark.findById(bookmarkId));
  await closeApi();
  await mongoose.disconnect();

  const probe = createServer();
  probe.listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise((resolve, reject) => probe.close((error) => error ? reject(error) : resolve()));

  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let childErrors = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk) => { childErrors += chunk; });
  const childBase = `http://127.0.0.1:${port}`;
  let healthy = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null) break;
    try {
      const response = await fetch(`${childBase}/api/health`);
      if (response.ok) {
        healthy = true;
        break;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  try {
    assert.equal(healthy, true, `backend process did not become healthy: ${childErrors}`);
    const response = await fetch(`${childBase}/api/quiz/history`, {
      headers: { Authorization: `Bearer ${tokens.student}` },
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).history.length, 1);
  } finally {
    child.kill();
    await once(child, 'exit');
  }

  await connectDB();
  await listen();
});

test('deletes a bookmark for its owner', async () => {
  const removed = await request(`/api/bookmarks/${bookmarkId}`, { method: 'DELETE', token: tokens.student });
  assert.equal(removed.response.status, 200);
  assert.equal(await Bookmark.findById(bookmarkId), null);
});

test('creates, reads, updates, isolates, and deletes career path maps', async () => {
  const answers = Array(12).fill(0);
  const preview = await request('/api/career-path', {
    method: 'POST', body: JSON.stringify({ answers }),
  });
  assert.equal(preview.response.status, 200);
  assert.equal(preview.body.assessment.guidanceProvider, 'rules');
  assert.equal(await (await import('../models/CareerPathAssessment.js')).CareerPathAssessment.countDocuments(), 0);

  const created = await request('/api/career-path', {
    method: 'POST', token: tokens.student,
    body: JSON.stringify({ answers, scores: { handsOn: 1000 }, priorities: ['admin'] }),
  });
  assert.equal(created.response.status, 201);
  assert.notEqual(created.body.assessment.scores.handsOn, 100);
  assert.equal(created.body.assessment.guidanceProvider, 'rules');
  const mapId = created.body.assessment._id;

  const listed = await request('/api/career-path', { token: tokens.student });
  assert.equal(listed.response.status, 200);
  assert.equal(listed.body.assessments.length, 1);
  const fetched = await request(`/api/career-path/${mapId}`, { token: tokens.student });
  assert.equal(fetched.response.status, 200);

  const updated = await request(`/api/career-path/${mapId}`, {
    method: 'PATCH', token: tokens.student,
    body: JSON.stringify({ title: 'My new map name', reflection: 'Try a small data project.' }),
  });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.body.assessment.title, 'My new map name');
  assert.equal(updated.body.assessment.reflection, 'Try a small data project.');

  const privateMap = await request(`/api/career-path/${mapId}`, { token: tokens.graduate });
  assert.equal(privateMap.response.status, 404);
  const removed = await request(`/api/career-path/${mapId}`, { method: 'DELETE', token: tokens.student });
  assert.equal(removed.response.status, 200);
  assert.equal((await request(`/api/career-path/${mapId}`, { token: tokens.student })).response.status, 404);
  assert.equal((await request('/api/career-path', { token: tokens.student })).body.assessments.length, 0);

  const invalid = await request('/api/career-path', { method: 'POST', token: tokens.student, body: JSON.stringify({ answers: [9] }) });
  assert.equal(invalid.response.status, 400);
});

test('searches indexed PDF sections and serves the full extracted document', async () => {
  const { Resource } = await import('../models/Resource.js');
  const { ResourceChunk } = await import('../models/ResourceChunk.js');
  const resource = await Resource.create({
    title: 'Python learning guide', category: 'Software Engineering', description: 'A guide to Python development.',
    tags: ['Python'], skills: ['Python'], careers: ['Python Developer'], extractedContent: 'Complete document text for Python developers.',
    sourceHash: 'resource-test-source-hash',
  });
  await ResourceChunk.create({ resourceId: resource._id, sourceHash: 'resource-test-source-hash', ordinal: 0, heading: 'Python development', text: 'Learn Python development by building a small data processing project.' });

  const search = await request('/api/resources/search?q=python%20development');
  assert.equal(search.response.status, 200);
  assert.equal(search.body.results[0].resource.title, 'Python learning guide');

  const detail = await request(`/api/resources/${resource._id}`);
  assert.equal(detail.response.status, 200);
  assert.equal(detail.body.resource.extractedContent, 'Complete document text for Python developers.');
  assert.equal(detail.body.sections[0].text, 'Learn Python development by building a small data processing project.');
  await ResourceChunk.deleteMany({ resourceId: resource._id });
  await Resource.deleteOne({ _id: resource._id });
});
