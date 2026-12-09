'use strict';

const http = require('http');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { CookieAccessInfo } = require('cookiejar');

const mockSendMail = jest.fn();
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({ sendMail: mockSendMail })),
}));

jest.setTimeout(120000);

let app;
let User;
let AuthSession;
let AuthAttemptReceipt;
let EmailVerification;
let PasswordReset;
let OAuthIdentity;
let OAuth2Client;
let connectToMongo;
let disconnectMongo;
let mongoServer;

const JWT_SECRET = 'test_jwt_secret_auth_route';
const LEGACY_SIGNUP_RECEIPT_FIXTURE = 'dd9912f75fa93e65f6189cd979f77e0906d0a0ff96d897588e55f91e5f3de27c';
const LEGACY_LOGIN_RECEIPT_FIXTURE = '0dbed3651c00098f7d7ad79872e0498fe813f2fc17de7a80c25622f23a24cc3e';
const createRawAgent = request.agent.bind(request);

function getSetCookies(res) {
  return Array.isArray(res.headers?.['set-cookie']) ? res.headers['set-cookie'] : [];
}

function cookieLineFromResponse(res, name) {
  return getSetCookies(res).find((cookie) => cookie.startsWith(`${name}=`)) || null;
}

function cookieValueFromResponse(res, name) {
  const cookie = cookieLineFromResponse(res, name);
  if (!cookie) return null;
  return cookie.split(';')[0].slice(name.length + 1);
}

function authCookieValueFromResponse(res) {
  return cookieValueFromResponse(res, 'access_token');
}

function refreshCookieValueFromResponse(res) {
  return cookieValueFromResponse(res, 'refresh_token');
}

function csrfCookieValueFromResponse(res) {
  return cookieValueFromResponse(res, 'csrf_token');
}

function createBrowserAgent(targetApp) {
  const agent = createRawAgent(targetApp);
  for (const method of ['post', 'put', 'patch', 'delete']) {
    const original = agent[method].bind(agent);
    agent[method] = (url, ...args) => {
      const test = original(url, ...args);
      const pathname = new URL(url, 'http://127.0.0.1').pathname;
      const cookies = agent.jar.getCookies(new CookieAccessInfo('127.0.0.1', pathname, false));
      const csrf = cookies.find((cookie) => cookie.name === 'csrf_token');
      if (csrf?.value) test.set('X-CSRF-Token', csrf.value);
      return test;
    };
  }
  return agent;
}

// Existing agent-based tests model the browser interceptor, which mirrors the
// readable CSRF cookie into the request header for unsafe API methods.
request.agent = createBrowserAgent;

function expectAuthCookieSet(res) {
  expect(getSetCookies(res).some((cookie) => cookie.startsWith('access_token='))).toBe(true);
}

function expectRefreshCookieSet(res) {
  expect(getSetCookies(res).some((cookie) => cookie.startsWith('refresh_token='))).toBe(true);
}

function verificationTokenFromLastEmail() {
  const message = mockSendMail.mock.calls.at(-1)?.[0];
  const match = String(message?.text || '').match(/#token=([^\s]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

function passwordResetTokenFromLastEmail() {
  const message = mockSendMail.mock.calls.at(-1)?.[0];
  const match = String(message?.text || '').match(/\/auth\/reset-password#token=([^\s]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGO_URL_TEST = mongoServer.getUri();
  process.env.JWT_SECRET = JWT_SECRET;
  process.env.GOOGLE_CLIENT_ID = 'test_google_client_id';
  process.env.GOOGLE_CLIENT_SECRET = 'test_google_client_secret';
  process.env.GITHUB_CLIENT_ID = 'test_gh_client_id';
  process.env.GITHUB_CLIENT_SECRET = 'test_gh_client_secret';
  process.env.SERVER_BASE = 'http://127.0.0.1:3001';
  process.env.FRONTEND_BASE = 'http://127.0.0.1:4200';
  process.env.COOKIE_SAMESITE = 'lax';
  process.env.COOKIE_SECURE = 'false';
  process.env.RATE_LIMIT_STORE = 'memory';
  process.env.API_RATE_LIMIT_MAX = '10000';
  process.env.WEBHOOK_RATE_LIMIT_MAX = '10000';
  // The refresh concurrency tests send more than the default 30 refreshes a minute from one IP.
  process.env.AUTH_REFRESH_MAX = '10000';
  process.env.SMTP_USER = 'noreply@example.com';
  process.env.SMTP_PASS = 'test-password';

  jest.resetModules();
  app = require('../index');
  ({ connectToMongo, disconnectMongo } = require('../config/mongo'));
  User = require('../models/User');
  AuthSession = require('../models/AuthSession');
  AuthAttemptReceipt = require('../models/AuthAttemptReceipt');
  EmailVerification = require('../models/EmailVerification');
  PasswordReset = require('../models/PasswordReset');
  OAuthIdentity = require('../models/OAuthIdentity');
  ({ OAuth2Client } = require('google-auth-library'));

  await connectToMongo(process.env.MONGO_URL_TEST);
});

afterAll(async () => {
  if (disconnectMongo) await disconnectMongo();
  if (mongoServer) await mongoServer.stop();
});

beforeEach(async () => {
  mockSendMail.mockReset();
  mockSendMail.mockResolvedValue({ accepted: ['test@example.com'] });
  await Promise.all([
    User.deleteMany({}),
    AuthSession.deleteMany({}),
    AuthAttemptReceipt.deleteMany({}),
    EmailVerification.deleteMany({}),
    PasswordReset.deleteMany({}),
    OAuthIdentity.deleteMany({}),
  ]);
});

describe('POST /api/auth/signup and /api/auth/login', () => {
  test('signup success never waits for or invokes SMTP', async () => {
    process.env.EMAIL_VERIFICATION_AUTO_SEND = 'true';
    try {
      mockSendMail.mockRejectedValueOnce(new Error('smtp unavailable'));
      const signup = await request(app).post('/api/auth/signup').send({
        email: 'smtp-independent@example.com',
        username: 'smtp_independent',
        password: 'secret123',
      });

      expect(signup.status).toBe(201);
      expect(signup.body).toEqual(expect.objectContaining({
        accountCreated: true,
        verificationEmailRequired: true,
      }));
      expect(mockSendMail).not.toHaveBeenCalled();
    } finally {
      delete process.env.EMAIL_VERIFICATION_AUTO_SEND;
    }
  });

  test('signup normalizes email/username and login accepts trimmed case-insensitive email', async () => {
    const signup = await request(app)
      .post('/api/auth/signup')
      .send({
        email: '  USER@Example.COM  ',
        username: '  test_user  ',
        password: 'secret123',
      });

    expect(signup.status).toBe(201);
    expect(signup.body?.user?.email).toBe('user@example.com');
    expect(signup.body?.user?.username).toBe('test_user');
    expect(signup.body?.accountCreated).toBe(true);
    expect(signup.body?.verificationEmailRequired).toBe(true);
    expect(mockSendMail).not.toHaveBeenCalled();

    const login = await request(app)
      .post('/api/auth/login')
      .send({
        emailOrUsername: '  USER@EXAMPLE.COM  ',
        password: 'secret123',
      });

    expect(login.status).toBe(200);
    expect(login.body?.user?.email).toBe('user@example.com');
  });

  test('login accepts trimmed username', async () => {
    const signup = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'trim-user@example.com',
        username: 'trim_user',
        password: 'secret123',
      });
    expect(signup.status).toBe(201);

    const login = await request(app)
      .post('/api/auth/login')
      .send({
        emailOrUsername: '   trim_user   ',
        password: 'secret123',
      });

    expect(login.status).toBe(200);
    expect(login.body?.user?.username).toBe('trim_user');
  });

  test('concurrent signup race returns conflict instead of 500', async () => {
    const payload = {
      email: 'race@example.com',
      username: 'race_user',
      password: 'secret123',
    };

    const [first, second] = await Promise.all([
      request(app).post('/api/auth/signup').send(payload),
      request(app).post('/api/auth/signup').send(payload),
    ]);

    const statuses = [first.status, second.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409]);

    const conflict = first.status === 409 ? first : second;
    expect(conflict.body?.error).toBe('Email or username already in use');
    const duplicateFields = conflict.body?.fields || {};
    expect(Boolean(duplicateFields.email || duplicateFields.username)).toBe(true);

    const totalUsers = await User.countDocuments({});
    expect(totalUsers).toBe(1);
  });

  test('duplicate signup request with the same auth request id replays success without creating a second session', async () => {
    const headers = {
      'x-auth-context-id': 'ctx-signup-1',
      'x-auth-request-id': 'req-signup-1',
    };
    const payload = {
      email: 'dedupe-signup@example.com',
      username: 'dedupe_signup_user',
      password: 'secret123',
    };

    const [first, second] = await Promise.all([
      request(app).post('/api/auth/signup').set(headers).send(payload),
      request(app).post('/api/auth/signup').set(headers).send(payload),
    ]);

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(first.body?.user?.email).toBe('dedupe-signup@example.com');
    expect(second.body?.user?.email).toBe('dedupe-signup@example.com');

    expect(await User.countDocuments({ email: 'dedupe-signup@example.com' })).toBe(1);
    expect(await AuthSession.countDocuments({})).toBe(1);
    expect(await AuthAttemptReceipt.countDocuments({ action: 'signup' })).toBe(1);
    const receipt = await AuthAttemptReceipt.findOne({ action: 'signup' }).lean();
    expect(receipt?.requestHash).toMatch(/^hmac-sha256-v1:[a-f0-9]{64}$/);
    expect(receipt?.requestHash).not.toBe(LEGACY_SIGNUP_RECEIPT_FIXTURE);
    expect(refreshCookieValueFromResponse(first)).toBe(refreshCookieValueFromResponse(second));
  });

  test('duplicate signup by normalized email returns 409 with email field', async () => {
    const first = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'duplicate@example.com',
        username: 'dup_user_1',
        password: 'secret123',
      });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/auth/signup')
      .send({
        email: '  DUPLICATE@EXAMPLE.COM ',
        username: 'dup_user_2',
        password: 'secret123',
      });

    expect(second.status).toBe(409);
    expect(second.body?.fields?.email).toBe(true);
  });

  test('signup establishes cookie session and /me resolves the signed-in user', async () => {
    const agent = request.agent(app);

    const signup = await agent
      .post('/api/auth/signup')
      .send({
        email: 'session@example.com',
        username: 'session_user',
        password: 'secret123',
      });

    expect(signup.status).toBe(201);
    expectAuthCookieSet(signup);
    expectRefreshCookieSet(signup);
    const csrfCookieLine = cookieLineFromResponse(signup, 'csrf_token');
    expect(csrfCookieLine).toMatch(/;\s*SameSite=Lax/i);
    expect(csrfCookieLine).not.toMatch(/;\s*HttpOnly/i);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body?.email).toBe('session@example.com');
    expect(me.body?.username).toBe('session_user');
  });

  test('cookie auth requires a timing-safe CSRF match while bearer auth remains header-only', async () => {
    const signup = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'csrf-policy@example.com',
        username: 'csrf_policy_user',
        password: 'secret123',
      });
    expect(signup.status).toBe(201);

    const accessCookie = authCookieValueFromResponse(signup);
    const csrfCookie = csrfCookieValueFromResponse(signup);
    const cookieHeader = [`access_token=${accessCookie}`, `csrf_token=${csrfCookie}`];
    const changePayload = {
      currentPassword: 'wrongpass123',
      currentPasswordConfirm: 'wrongpass123',
      newPassword: 'newpass456',
    };

    const missing = await request(app)
      .post('/api/auth/change-password')
      .set('Cookie', cookieHeader)
      .send(changePayload);
    expect(missing.status).toBe(403);
    expect(missing.body?.code).toBe('AUTH_CSRF_INVALID');

    const mismatched = await request(app)
      .post('/api/auth/change-password')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', `${csrfCookie}x`)
      .send(changePayload);
    expect(mismatched.status).toBe(403);
    expect(mismatched.body?.code).toBe('AUTH_CSRF_INVALID');

    const matched = await request(app)
      .post('/api/auth/change-password')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfCookie)
      .send(changePayload);
    expect(matched.status).toBe(401);
    expect(matched.body?.error).toBe('Invalid current password');

    const bearerOnly = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${signup.body.token}`)
      .send(changePayload);
    expect(bearerOnly.status).toBe(401);
    expect(bearerOnly.body?.error).toBe('Invalid current password');
  });

  test('an authenticated safe GET repairs a missing CSRF cookie for an old session', async () => {
    const signup = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'csrf-repair@example.com',
        username: 'csrf_repair_user',
        password: 'secret123',
      });

    const repaired = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`access_token=${authCookieValueFromResponse(signup)}`]);

    expect(repaired.status).toBe(200);
    expect(csrfCookieValueFromResponse(repaired)).toMatch(/^[a-f0-9]{64}$/);
  });

  test('signup omits cookie domain for IP-based frontend hosts', async () => {
    const signup = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'ip-cookie@example.com',
        username: 'ip_cookie_user',
        password: 'secret123',
      });

    expect(signup.status).toBe(201);
    const authCookies = getSetCookies(signup).filter(
      (cookie) => cookie.startsWith('access_token=') || cookie.startsWith('refresh_token=')
    );
    expect(authCookies.length).toBeGreaterThanOrEqual(2);
    for (const cookie of authCookies) {
      expect(cookie).not.toMatch(/;\s*Domain=/i);
    }
  });

  test('refresh issues a fresh access session from a valid refresh cookie', async () => {
    const signup = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'refresh@example.com',
        username: 'refresh_user',
        password: 'secret123',
      });

    expect(signup.status).toBe(201);
    const refreshCookie = refreshCookieValueFromResponse(signup);
    const csrfCookie = csrfCookieValueFromResponse(signup);
    expect(refreshCookie).toBeTruthy();
    expect(csrfCookie).toBeTruthy();

    const refresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [`refresh_token=${refreshCookie}`, `csrf_token=${csrfCookie}`])
      .set('X-CSRF-Token', csrfCookie);

    expect(refresh.status).toBe(200);
    expect(refresh.body?.ok).toBe(true);
    expectAuthCookieSet(refresh);
    expectRefreshCookieSet(refresh);

    const accessCookie = authCookieValueFromResponse(refresh);
    const me = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`access_token=${accessCookie}`]);

    expect(me.status).toBe(200);
    expect(me.body?.email).toBe('refresh@example.com');
  });

  describe('refresh token rotation under concurrent use', () => {
    // Several tabs of one browser can send the same refresh cookie before the first response
    // lands. That is a race, not a replayed stolen token, and it must not end the session.
    // This block sends many requests, so it shares one server instead of request(app), which
    // starts and stops a server per request; on macOS those servers sometimes collide with the
    // ports of parallel Jest workers. It listens on all interfaces, as supertest's servers do.
    let server;

    beforeAll((done) => {
      server = http.createServer(app).listen(0, done);
    });

    afterAll((done) => {
      server.close(done);
    });

    async function signUpWithRefreshCookie(username) {
      const signup = await request(server)
        .post('/api/auth/signup')
        .send({ email: `${username}@example.com`, username, password: 'secret123' });
      expect(signup.status).toBe(201);
      const refreshCookie = refreshCookieValueFromResponse(signup);
      const csrfCookie = csrfCookieValueFromResponse(signup);
      expect(refreshCookie).toBeTruthy();
      expect(csrfCookie).toBeTruthy();
      return { refreshCookie, csrfCookie, sessionId: refreshCookie.split('.')[0] };
    }

    function refreshWith(refreshCookie, csrfCookie) {
      return request(server)
        .post('/api/auth/refresh')
        .set('Cookie', [`refresh_token=${refreshCookie}`, `csrf_token=${csrfCookie}`])
        .set('X-CSRF-Token', csrfCookie);
    }

    function setsRefreshCookie(res) {
      return getSetCookies(res).some((cookie) => cookie.startsWith('refresh_token='));
    }

    test('concurrent refreshes with the same cookie rotate the session once and keep it alive', async () => {
      const { refreshCookie, csrfCookie, sessionId } = await signUpWithRefreshCookie('refresh_race');
      let current = refreshCookie;
      let graceAccessCookie = null;

      for (let round = 0; round < 20; round += 1) {
        const responses = await Promise.all([
          refreshWith(current, csrfCookie),
          refreshWith(current, csrfCookie),
        ]);
        expect(responses.map((res) => res.status)).toEqual([200, 200]);
        responses.forEach((res) => expectAuthCookieSet(res));

        const rotated = responses.filter(setsRefreshCookie);
        expect(rotated).toHaveLength(1);
        current = refreshCookieValueFromResponse(rotated[0]);
        graceAccessCookie = authCookieValueFromResponse(responses.find((res) => !setsRefreshCookie(res)));
      }

      const session = await AuthSession.findById(sessionId).lean();
      expect(session.revokedAt).toBeNull();
      expect(session.graceRefreshCount).toBe(20);

      const me = await request(server)
        .get('/api/auth/me')
        .set('Cookie', [`access_token=${graceAccessCookie}`]);
      expect(me.status).toBe(200);

      const next = await refreshWith(current, csrfCookie);
      expect(next.status).toBe(200);
      expectRefreshCookieSet(next);
    });

    test('the previous refresh token inside the grace window gets access cookies without another rotation', async () => {
      const { refreshCookie: first, csrfCookie, sessionId } = await signUpWithRefreshCookie('refresh_grace');
      const rotation = await refreshWith(first, csrfCookie);
      expect(rotation.status).toBe(200);
      const second = refreshCookieValueFromResponse(rotation);
      expect(second).toBeTruthy();
      expect(second).not.toBe(first);

      const late = await refreshWith(first, csrfCookie);
      expect(late.status).toBe(200);
      expect(late.body?.ok).toBe(true);
      expectAuthCookieSet(late);
      expect(setsRefreshCookie(late)).toBe(false);

      const me = await request(server)
        .get('/api/auth/me')
        .set('Cookie', [`access_token=${authCookieValueFromResponse(late)}`]);
      expect(me.status).toBe(200);

      const session = await AuthSession.findById(sessionId).lean();
      expect(session.revokedAt).toBeNull();
      expect(session.graceRefreshCount).toBe(1);
      expect(session.lastGraceRefreshAt).toBeInstanceOf(Date);

      const next = await refreshWith(second, csrfCookie);
      expect(next.status).toBe(200);
      expectRefreshCookieSet(next);
    });

    test('the previous refresh token after the grace window counts as reuse and revokes the session', async () => {
      const { refreshCookie: first, csrfCookie, sessionId } = await signUpWithRefreshCookie('refresh_reuse');
      const second = refreshCookieValueFromResponse(await refreshWith(first, csrfCookie));
      expect(second).toBeTruthy();

      await AuthSession.updateOne(
        { _id: sessionId },
        { $set: { rotatedAt: new Date(Date.now() - 10 * 60 * 1000) } }
      );

      const reused = await refreshWith(first, csrfCookie);
      expect(reused.status).toBe(401);
      expect(reused.body?.code).toBe('REFRESH_INVALID');
      expect((await AuthSession.findById(sessionId).lean()).revokedReason).toBe('refresh_token_mismatch');

      const current = await refreshWith(second, csrfCookie);
      expect(current.status).toBe(401);
    });

    test('a refresh token two rotations old, or one never issued, revokes the session', async () => {
      const { refreshCookie: first, csrfCookie, sessionId } = await signUpWithRefreshCookie('refresh_stale');
      const second = refreshCookieValueFromResponse(await refreshWith(first, csrfCookie));
      const third = refreshCookieValueFromResponse(await refreshWith(second, csrfCookie));
      expect(third).toBeTruthy();

      const stale = await refreshWith(first, csrfCookie);
      expect(stale.status).toBe(401);
      expect((await AuthSession.findById(sessionId).lean()).revokedReason).toBe('refresh_token_mismatch');

      const other = await signUpWithRefreshCookie('refresh_forged');
      const forged = await refreshWith(`${other.sessionId}.never-issued-secret`, other.csrfCookie);
      expect(forged.status).toBe(401);
      expect((await AuthSession.findById(other.sessionId).lean()).revokedReason).toBe('refresh_token_mismatch');
    });

    test('the previous refresh token cannot revive a session that was signed out', async () => {
      const { refreshCookie: first, csrfCookie, sessionId } = await signUpWithRefreshCookie('refresh_revoked');
      const second = refreshCookieValueFromResponse(await refreshWith(first, csrfCookie));
      expect(second).toBeTruthy();

      const logout = await request(server)
        .post('/api/auth/logout')
        .set('Cookie', [`refresh_token=${second}`, `csrf_token=${csrfCookie}`])
        .set('X-CSRF-Token', csrfCookie);
      expect(logout.status).toBe(200);

      const revived = await refreshWith(first, csrfCookie);
      expect(revived.status).toBe(401);
      expect((await AuthSession.findById(sessionId).lean()).revokedReason).toBe('logout');
    });

    test('logout with the previous refresh token inside the grace window still signs the user out everywhere', async () => {
      const { refreshCookie: first, csrfCookie, sessionId } = await signUpWithRefreshCookie('refresh_logout');
      const otherDevice = await request(server)
        .post('/api/auth/login')
        .send({ emailOrUsername: 'refresh_logout@example.com', password: 'secret123' });
      expect(otherDevice.status).toBe(200);
      const otherSessionId = refreshCookieValueFromResponse(otherDevice).split('.')[0];

      const rotation = await refreshWith(first, csrfCookie);
      expect(rotation.status).toBe(200);

      const logout = await request(server)
        .post('/api/auth/logout')
        .set('Cookie', [`refresh_token=${first}`, `csrf_token=${csrfCookie}`])
        .set('X-CSRF-Token', csrfCookie);
      expect(logout.status).toBe(200);

      const sessions = await AuthSession.find({ _id: { $in: [sessionId, otherSessionId] } }).lean();
      expect(sessions).toHaveLength(2);
      expect(sessions.map((session) => session.revokedReason)).toEqual(['logout', 'logout']);
    });

    test('the grace window does not skip the password-change check', async () => {
      const { refreshCookie: first, csrfCookie, sessionId } = await signUpWithRefreshCookie('refresh_password');
      const rotation = await refreshWith(first, csrfCookie);
      expect(rotation.status).toBe(200);

      await User.updateOne({ username: 'refresh_password' }, { $set: { passwordUpdatedAt: new Date() } });

      const late = await refreshWith(first, csrfCookie);
      expect(late.status).toBe(401);
      expect((await AuthSession.findById(sessionId).lean()).revokedReason).toBe('password_changed');
    });
  });

  test('duplicate login request with the same auth request id replays success without creating a second session', async () => {
    const signup = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'dedupe-login@example.com',
        username: 'dedupe_login_user',
        password: 'secret123',
      });
    expect(signup.status).toBe(201);
    await AuthSession.deleteMany({});
    await AuthAttemptReceipt.deleteMany({});

    const headers = {
      'x-auth-context-id': 'ctx-login-1',
      'x-auth-request-id': 'req-login-1',
    };
    const payload = {
      emailOrUsername: 'dedupe-login@example.com',
      password: 'secret123',
    };

    const [first, second] = await Promise.all([
      request(app).post('/api/auth/login').set(headers).send(payload),
      request(app).post('/api/auth/login').set(headers).send(payload),
    ]);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(first.body?.user?.email).toBe('dedupe-login@example.com');
    expect(second.body?.user?.email).toBe('dedupe-login@example.com');
    expect(await AuthSession.countDocuments({})).toBe(1);
    expect(await AuthAttemptReceipt.countDocuments({ action: 'login' })).toBe(1);
    expect(refreshCookieValueFromResponse(first)).toBe(refreshCookieValueFromResponse(second));

    await AuthAttemptReceipt.updateOne(
      { action: 'login' },
      { $set: { requestHash: LEGACY_LOGIN_RECEIPT_FIXTURE } }
    );
    const rollingDeployReplay = await request(app).post('/api/auth/login').set(headers).send(payload);
    expect(rollingDeployReplay.status).toBe(200);
    expect(await AuthSession.countDocuments({})).toBe(1);

    const conflictingPassword = await request(app).post('/api/auth/login').set(headers).send({
      ...payload,
      password: 'different-password-123',
    });
    expect(conflictingPassword.status).toBe(409);
    expect(conflictingPassword.body?.code).toBe('AUTH_DUPLICATE_CONFLICT');

    const invalidFreshAttempt = await request(app).post('/api/auth/login').set({
      'x-auth-context-id': 'ctx-login-invalid',
      'x-auth-request-id': 'req-login-invalid',
    }).send({ ...payload, password: 'wrong-password-123' });
    expect(invalidFreshAttempt.status).toBe(401);
    expect(await AuthAttemptReceipt.countDocuments({ action: 'login' })).toBe(1);
  });

  test('logout clears cookie session and /me returns 401 afterwards', async () => {
    const agent = request.agent(app);

    const signup = await agent
      .post('/api/auth/signup')
      .send({
        email: 'logout@example.com',
        username: 'logout_user',
        password: 'secret123',
      });

    expect(signup.status).toBe(201);
    const oldAccessToken = signup.body?.token;
    expect(typeof oldAccessToken).toBe('string');

    const logout = await agent.post('/api/auth/logout').send({});
    expect(logout.status).toBe(200);
    expect(authCookieValueFromResponse(logout)).toBe('');
    expect(refreshCookieValueFromResponse(logout)).toBe('');

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(401);
    expect(me.body?.error).toBe('Missing token');
    expect(me.body?.code).toBe('AUTH_MISSING');

    const staleBearer = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${oldAccessToken}`);
    expect(staleBearer.status).toBe(401);
    expect(staleBearer.body?.error).toBe('Invalid or expired token');
    expect(staleBearer.body?.code).toBe('AUTH_INVALID');
  });

  test('logout revokes sessions on other devices for the same user', async () => {
    const primary = request.agent(app);
    const secondary = request.agent(app);

    const signup = await primary
      .post('/api/auth/signup')
      .send({
        email: 'logout-all@example.com',
        username: 'logout_all_user',
        password: 'secret123',
      });
    expect(signup.status).toBe(201);

    const secondLogin = await secondary
      .post('/api/auth/login')
      .send({
        emailOrUsername: 'logout-all@example.com',
        password: 'secret123',
      });
    expect(secondLogin.status).toBe(200);

    expect(await AuthSession.countDocuments({ revokedAt: null })).toBe(2);

    const logout = await primary.post('/api/auth/logout').send({});
    expect(logout.status).toBe(200);

    expect(await AuthSession.countDocuments({ revokedAt: null })).toBe(0);

    const meOnOtherDevice = await secondary.get('/api/auth/me');
    expect(meOnOtherDevice.status).toBe(401);
    expect(meOnOtherDevice.body?.code).toBe('AUTH_INVALID');

    const refreshCookie = refreshCookieValueFromResponse(secondLogin);
    const csrfCookie = csrfCookieValueFromResponse(secondLogin);
    expect(refreshCookie).toBeTruthy();
    const refresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [`refresh_token=${refreshCookie}`, `csrf_token=${csrfCookie}`])
      .set('X-CSRF-Token', csrfCookie);
    expect(refresh.status).toBe(401);
    expect(refresh.body?.code).toBe('REFRESH_INVALID');
  });

  test('change-password rejects invalid current password and keeps the existing session usable', async () => {
    const agent = request.agent(app);

    const signup = await agent
      .post('/api/auth/signup')
      .send({
        email: 'password-invalid@example.com',
        username: 'password_invalid_user',
        password: 'secret123',
      });

    expect(signup.status).toBe(201);

    const change = await agent
      .post('/api/auth/change-password')
      .send({
        currentPassword: 'wrongpass123',
        currentPasswordConfirm: 'wrongpass123',
        newPassword: 'newpass456',
      });

    expect(change.status).toBe(401);
    expect(change.body?.error).toBe('Invalid current password');

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body?.email).toBe('password-invalid@example.com');
  });

  test('change-password rotates the current session, invalidates the old token, and requires the new password afterwards', async () => {
    const agent = request.agent(app);

    const signup = await agent
      .post('/api/auth/signup')
      .send({
        email: 'password-rotate@example.com',
        username: 'password_rotate_user',
        password: 'secret123',
      });

    expect(signup.status).toBe(201);
    expect(typeof signup.body?.token).toBe('string');
    const oldToken = signup.body.token;
    const oldRefreshCookie = refreshCookieValueFromResponse(signup);
    const oldCsrfCookie = csrfCookieValueFromResponse(signup);
    expect(oldRefreshCookie).toBeTruthy();

    const change = await agent
      .post('/api/auth/change-password')
      .send({
        currentPassword: 'secret123',
        currentPasswordConfirm: 'secret123',
        newPassword: 'newpass456',
      });

    expect(change.status).toBe(200);
    expect(change.body).toEqual({ ok: true });
    expectAuthCookieSet(change);
    expect(authCookieValueFromResponse(change)).not.toBe(encodeURIComponent(oldToken));

    const meWithRotatedSession = await agent.get('/api/auth/me');
    expect(meWithRotatedSession.status).toBe(200);
    expect(meWithRotatedSession.body?.email).toBe('password-rotate@example.com');

    const staleTokenMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${oldToken}`);
    expect(staleTokenMe.status).toBe(401);
    expect(staleTokenMe.body?.error).toBe('Invalid or expired token');
    expect(staleTokenMe.body?.code).toBe('AUTH_INVALID');

    const staleRefresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [`refresh_token=${oldRefreshCookie}`, `csrf_token=${oldCsrfCookie}`])
      .set('X-CSRF-Token', oldCsrfCookie);
    expect(staleRefresh.status).toBe(401);
    expect(staleRefresh.body?.error).toBe('Invalid or expired refresh session');
    expect(staleRefresh.body?.code).toBe('REFRESH_INVALID');

    const oldPasswordLogin = await request(app)
      .post('/api/auth/login')
      .send({
        emailOrUsername: 'password-rotate@example.com',
        password: 'secret123',
      });
    expect(oldPasswordLogin.status).toBe(401);

    const newPasswordLogin = await request(app)
      .post('/api/auth/login')
      .send({
        emailOrUsername: 'password-rotate@example.com',
        password: 'newpass456',
      });
    expect(newPasswordLogin.status).toBe(200);
    expectAuthCookieSet(newPasswordLogin);
  });

  test('refresh without a cookie returns a stable missing-refresh auth code', async () => {
    const refresh = await request(app)
      .post('/api/auth/refresh')
      .send({});

    expect(refresh.status).toBe(401);
    expect(refresh.body?.error).toBe('Missing refresh token');
    expect(refresh.body?.code).toBe('REFRESH_MISSING');
  });

  test('login is rate-limited after too many repeated attempts for the same identifier', async () => {
    await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'rate-limit-login@example.com',
        username: 'rate_limit_login',
        password: 'secret123',
      });

    let lastResponse;
    for (let attempt = 0; attempt < 11; attempt += 1) {
      lastResponse = await request(app)
        .post('/api/auth/login')
        .send({
          emailOrUsername: 'rate-limit-login@example.com',
          password: 'wrong-password',
        });
    }

    expect(lastResponse.status).toBe(429);
    expect(lastResponse.body?.code).toBe('AUTH_RATE_LIMITED');
    expect(lastResponse.body?.error).toBe('Too many sign-in attempts. Please wait and try again.');
    expect(lastResponse.headers['retry-after']).toBeTruthy();
  });

});

describe('email verification', () => {
  test('stores only a token hash and accepts each token once for the authenticated user', async () => {
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'verify-once@example.com',
      username: 'verify_once',
      password: 'secret123',
    });
    expect(signup.status).toBe(201);

    const requested = await agent.post('/api/auth/email-verification/request').send({});
    expect(requested.status).toBe(200);
    expect(requested.body?.purpose).toBe('verify_email');
    const token = verificationTokenFromLastEmail();
    expect(token).toBeTruthy();

    const record = await EmailVerification.findOne({ userId: signup.body.user._id }).lean();
    expect(record?.tokenHash).toBe(require('crypto').createHash('sha256').update(token).digest('hex'));
    expect(JSON.stringify(record)).not.toContain(token);

    const confirmed = await agent.post('/api/auth/email-verification/confirm').send({ token });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body?.user?.emailVerified).toBe(true);

    const replay = await agent.post('/api/auth/email-verification/confirm').send({ token });
    expect(replay.status).toBe(400);
    expect(replay.body?.code).toBe('EMAIL_VERIFICATION_INVALID');
  });

  test('supersedes an older token and does not let another signed-in user claim it', async () => {
    const owner = request.agent(app);
    const other = request.agent(app);
    await owner.post('/api/auth/signup').send({
      email: 'owner@example.com', username: 'verification_owner', password: 'secret123',
    });
    await other.post('/api/auth/signup').send({
      email: 'other@example.com', username: 'verification_other', password: 'secret123',
    });

    await owner.post('/api/auth/email-verification/request').send({});
    const oldToken = verificationTokenFromLastEmail();
    await owner.post('/api/auth/email-verification/request').send({});
    const currentToken = verificationTokenFromLastEmail();

    expect((await owner.post('/api/auth/email-verification/confirm').send({ token: oldToken })).status).toBe(400);
    expect((await other.post('/api/auth/email-verification/confirm').send({ token: currentToken })).status).toBe(400);
    expect((await owner.post('/api/auth/email-verification/confirm').send({ token: currentToken })).status).toBe(200);
  });

  test('rolls back the token claim when saving the verified user transiently fails', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/signup').send({
      email: 'retry-save@example.com', username: 'retry_save', password: 'secret123',
    });
    await agent.post('/api/auth/email-verification/request').send({});
    const token = verificationTokenFromLastEmail();

    const saveSpy = jest.spyOn(User.prototype, 'save').mockRejectedValueOnce(new Error('transient save failure'));
    const failed = await agent.post('/api/auth/email-verification/confirm').send({ token });
    saveSpy.mockRestore();
    expect(failed.status).toBe(500);

    const retried = await agent.post('/api/auth/email-verification/confirm').send({ token });
    expect(retried.status).toBe(200);
    expect(retried.body?.user?.emailVerified).toBe(true);
  });

  test('rejects an expired verification token', async () => {
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'expired-token@example.com', username: 'expired_token', password: 'secret123',
    });
    await agent.post('/api/auth/email-verification/request').send({});
    const token = verificationTokenFromLastEmail();
    await EmailVerification.updateOne(
      { userId: signup.body.user._id, consumedAt: null },
      { $set: { expiresAt: new Date(Date.now() - 1000) } },
    );

    const expired = await agent.post('/api/auth/email-verification/confirm').send({ token });
    expect(expired.status).toBe(400);
    expect(expired.body?.code).toBe('EMAIL_VERIFICATION_INVALID');
  });

  test('changes email only after confirmation and rotates the account sessions', async () => {
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'old-email@example.com', username: 'change_email', password: 'secret123',
    });
    expect(signup.status).toBe(201);

    const requested = await agent.post('/api/auth/email-verification/request').send({
      email: 'new-email@example.com',
    });
    expect(requested.status).toBe(200);
    expect(requested.body?.purpose).toBe('change_email');
    expect((await User.findById(signup.body.user._id).lean())?.email).toBe('old-email@example.com');

    const confirmed = await agent.post('/api/auth/email-verification/confirm').send({
      token: verificationTokenFromLastEmail(),
    });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body?.user?.email).toBe('new-email@example.com');
    expect(confirmed.body?.user?.pendingEmail).toBeNull();
    expect(await AuthSession.countDocuments({ userId: signup.body.user._id, revokedAt: null })).toBe(1);
  });

  test('keeps the account/session usable when SMTP delivery fails and allows a later retry', async () => {
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'smtp-failure@example.com', username: 'smtp_failure', password: 'secret123',
    });
    expect(signup.status).toBe(201);

    const firstRequest = await agent.post('/api/auth/email-verification/request').send({});
    expect(firstRequest.status).toBe(200);
    const firstToken = verificationTokenFromLastEmail();
    const firstHash = require('crypto').createHash('sha256').update(firstToken).digest('hex');

    mockSendMail.mockRejectedValueOnce(new Error('mock smtp unavailable'));
    const failed = await agent.post('/api/auth/email-verification/request').send({});
    expect(failed.status).toBe(503);
    expect(failed.body?.code).toBe('EMAIL_DELIVERY_FAILED');
    expect((await agent.get('/api/auth/me')).status).toBe(200);
    const failedToken = verificationTokenFromLastEmail();
    const failedHash = require('crypto').createHash('sha256').update(failedToken).digest('hex');
    expect(await EmailVerification.findOne({ tokenHash: failedHash }).lean()).toBeNull();
    const priorUsable = await EmailVerification.findOne({ tokenHash: firstHash }).lean();
    expect(priorUsable?.consumedAt).toBeNull();
    expect(priorUsable?.supersededAt).toBeNull();

    mockSendMail.mockResolvedValueOnce({ accepted: ['smtp-failure@example.com'] });
    const retried = await agent.post('/api/auth/email-verification/request').send({});
    expect(retried.status).toBe(200);
  });

  test('fails old sessions closed and lets the same token finish after session revocation fails', async () => {
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'revoke-old@example.com', username: 'revoke_old', password: 'secret123',
    });
    await agent.post('/api/auth/email-verification/request').send({ email: 'revoke-new@example.com' });
    const token = verificationTokenFromLastEmail();

    const revokeSpy = jest.spyOn(AuthSession, 'updateMany').mockRejectedValueOnce(new Error('mock revoke failure'));
    const failed = await agent.post('/api/auth/email-verification/confirm').send({ token });
    revokeSpy.mockRestore();
    expect(failed.status).toBe(500);
    const replacementAccess = authCookieValueFromResponse(failed);
    const replacementCsrf = csrfCookieValueFromResponse(failed);
    expect(replacementAccess).toBeTruthy();
    expect(replacementCsrf).toBeTruthy();

    const changed = await User.findById(signup.body.user._id).lean();
    expect(changed?.email).toBe('revoke-new@example.com');
    expect(changed?.authInvalidatedAt).toBeTruthy();
    const pending = await EmailVerification.findOne({ userId: signup.body.user._id }).lean();
    expect(pending?.consumedAt).toBeTruthy();
    expect(pending?.finalizedAt).toBeNull();

    const oldSession = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${signup.body.token}`);
    expect(oldSession.status).toBe(401);

    const retried = await request(app)
      .post('/api/auth/email-verification/confirm')
      .set('Cookie', [`access_token=${replacementAccess}`, `csrf_token=${replacementCsrf}`])
      .set('X-CSRF-Token', replacementCsrf)
      .send({ token });
    expect(retried.status).toBe(200);
    expect((await EmailVerification.findOne({ userId: signup.body.user._id }).lean())?.finalizedAt).toBeTruthy();
    expect(await AuthSession.countDocuments({ userId: signup.body.user._id, revokedAt: null })).toBe(1);
  });

  test('keeps finalization retryable when replacement session creation fails', async () => {
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'issue-old@example.com', username: 'issue_old', password: 'secret123',
    });
    await agent.post('/api/auth/email-verification/request').send({ email: 'issue-new@example.com' });
    const token = verificationTokenFromLastEmail();

    const sessionSaveSpy = jest.spyOn(AuthSession.prototype, 'save')
      .mockRejectedValueOnce(new Error('mock session issue failure'));
    const failed = await agent.post('/api/auth/email-verification/confirm').send({ token });
    sessionSaveSpy.mockRestore();
    expect(failed.status).toBe(500);
    expect((await request(app).get('/api/auth/me').set('Authorization', `Bearer ${signup.body.token}`)).status).toBe(401);

    const login = await agent.post('/api/auth/login').send({
      emailOrUsername: 'issue-new@example.com', password: 'secret123',
    });
    expect(login.status).toBe(200);
    const retried = await agent.post('/api/auth/email-verification/confirm').send({ token });
    expect(retried.status).toBe(200);
    expect((await EmailVerification.findOne({ userId: signup.body.user._id }).lean())?.finalizedAt).toBeTruthy();
    expect(await AuthSession.countDocuments({ userId: signup.body.user._id, revokedAt: null })).toBe(1);
  });

  test('a new verification request supersedes an older consumed unfinished email change', async () => {
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'supersede-old@example.com', username: 'supersede_old', password: 'secret123',
    });
    await agent.post('/api/auth/email-verification/request').send({ email: 'supersede-new@example.com' });
    const unfinishedToken = verificationTokenFromLastEmail();

    const sessionSaveSpy = jest.spyOn(AuthSession.prototype, 'save')
      .mockRejectedValueOnce(new Error('mock unfinished finalization'));
    expect((await agent.post('/api/auth/email-verification/confirm').send({ token: unfinishedToken })).status).toBe(500);
    sessionSaveSpy.mockRestore();

    expect((await agent.post('/api/auth/login').send({
      emailOrUsername: 'supersede-new@example.com', password: 'secret123',
    })).status).toBe(200);
    const replacementRequest = await agent.post('/api/auth/email-verification/request').send({
      email: 'supersede-old@example.com',
    });
    expect(replacementRequest.status).toBe(200);
    const replacementToken = verificationTokenFromLastEmail();

    const unfinishedHash = require('crypto').createHash('sha256').update(unfinishedToken).digest('hex');
    const superseded = await EmailVerification.findOne({ tokenHash: unfinishedHash }).lean();
    expect(superseded?.consumedAt).toBeTruthy();
    expect(superseded?.finalizedAt).toBeTruthy();
    expect(superseded?.supersededAt).toBeTruthy();
    expect(superseded?.finalizationLeaseToken).toBeFalsy();
    expect(superseded?.finalizationLeaseExpiresAt).toBeFalsy();

    const staleRetry = await agent.post('/api/auth/email-verification/confirm').send({ token: unfinishedToken });
    expect(staleRetry.status).toBe(400);
    expect(staleRetry.body?.code).toBe('EMAIL_VERIFICATION_INVALID');
    expect((await User.findById(signup.body.user._id).lean())?.email).toBe('supersede-new@example.com');

    const replacementConfirm = await agent.post('/api/auth/email-verification/confirm').send({ token: replacementToken });
    expect(replacementConfirm.status).toBe(200);
    expect(replacementConfirm.body?.user?.email).toBe('supersede-old@example.com');
  });
});

describe('Password recovery', () => {
  test('request is generic, stores only a token hash, and preserves the prior token on SMTP failure', async () => {
    const resetUser = await User.create({
      email: 'reset-existing@example.com',
      username: 'reset_existing',
      passwordHash: await require('bcrypt').hash('secret123', 10),
    });
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const first = await request(app)
        .post('/api/auth/password-reset/request')
        .send({ email: 'reset-existing@example.com' });
      expect(first.status).toBe(202);

      const initialRecords = await PasswordReset.find({ userId: resetUser._id }).lean();
      expect(initialRecords).toHaveLength(1);
      const [initialRecord] = initialRecords;
      expect(initialRecord?.tokenHash).toMatch(/^[a-f0-9]{64}$/);
      expect(initialRecord).not.toHaveProperty('token');

      mockSendMail.mockRejectedValueOnce(new Error('smtp unavailable'));
      const existing = await request(app)
        .post('/api/auth/password-reset/request')
        .send({ email: ' RESET-EXISTING@example.com ' });
      const missing = await request(app)
        .post('/api/auth/password-reset/request')
        .send({ email: 'reset-missing@example.com' });
      const invalid = await request(app)
        .post('/api/auth/password-reset/request')
        .send({ email: 'not-an-email' });

      expect(existing.status).toBe(202);
      expect(missing.status).toBe(202);
      expect(invalid.status).toBe(202);
      expect(existing.body).toEqual({ ok: true });
      expect(missing.body).toEqual(existing.body);
      expect(invalid.body).toEqual(existing.body);
      expect(mockSendMail).toHaveBeenCalledTimes(2);

      const storedRecords = await PasswordReset.find({ userId: resetUser._id }).lean();
      expect(storedRecords).toHaveLength(1);
      expect(await PasswordReset.countDocuments({})).toBe(1);
      const [stored] = storedRecords;
      expect(String(stored?._id)).toBe(String(initialRecord?._id));
      expect(stored?.tokenHash).toBe(initialRecord?.tokenHash);
      expect(stored?.tokenHash).toMatch(/^[a-f0-9]{64}$/);
      expect(stored).not.toHaveProperty('token');
      expect(stored?.consumedAt).toBeNull();
      expect(stored?.supersededAt).toBeNull();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });

  test('confirm changes the password, revokes every session, and rejects replay', async () => {
    const firstAgent = request.agent(app);
    const secondAgent = request.agent(app);
    const signup = await firstAgent.post('/api/auth/signup').send({
      email: 'reset-sessions@example.com', username: 'reset_sessions', password: 'secret123',
    });
    expect(signup.status).toBe(201);
    expect((await secondAgent.post('/api/auth/login').send({
      emailOrUsername: 'reset-sessions@example.com', password: 'secret123',
    })).status).toBe(200);

    const requestReset = await firstAgent.post('/api/auth/password-reset/request').send({
      email: 'reset-sessions@example.com',
    });
    expect(requestReset.status).toBe(202);
    const token = passwordResetTokenFromLastEmail();
    expect(token).toBeTruthy();

    const weak = await firstAgent.post('/api/auth/password-reset/confirm').send({
      token, newPassword: 'weak',
    });
    expect(weak.status).toBe(400);
    expect(weak.body?.code).toBe('PASSWORD_RESET_WEAK');

    const confirmed = await firstAgent.post('/api/auth/password-reset/confirm').send({
      token, newPassword: 'new-secret-456',
    });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body).toEqual({ ok: true });
    expect(await AuthSession.countDocuments({ userId: signup.body.user._id, revokedAt: null })).toBe(0);
    expect(await AuthSession.countDocuments({
      userId: signup.body.user._id,
      revokedReason: 'password_reset',
    })).toBe(2);

    const replay = await request(app).post('/api/auth/password-reset/confirm').send({
      token, newPassword: 'another-secret-789',
    });
    expect(replay.status).toBe(400);
    expect(replay.body?.code).toBe('PASSWORD_RESET_INVALID');
    expect((await request(app).post('/api/auth/login').send({
      emailOrUsername: 'reset-sessions@example.com', password: 'secret123',
    })).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({
      emailOrUsername: 'reset-sessions@example.com', password: 'new-secret-456',
    })).status).toBe(200);
  });

  test('expired reset tokens are rejected without changing the password', async () => {
    const signup = await request(app).post('/api/auth/signup').send({
      email: 'reset-expired@example.com', username: 'reset_expired', password: 'secret123',
    });
    await request(app).post('/api/auth/password-reset/request').send({ email: 'reset-expired@example.com' });
    const token = passwordResetTokenFromLastEmail();
    await PasswordReset.updateOne({}, { $set: { expiresAt: new Date(Date.now() - 1000) } });

    const expired = await request(app).post('/api/auth/password-reset/confirm').send({
      token, newPassword: 'new-secret-456',
    });
    expect(expired.status).toBe(400);
    expect(expired.body?.code).toBe('PASSWORD_RESET_INVALID');
    expect((await User.findById(signup.body.user._id).lean())?.passwordUpdatedAt).toBeFalsy();
  });

  test('a transient user save failure releases the reset token for retry', async () => {
    await request(app).post('/api/auth/signup').send({
      email: 'reset-retry@example.com', username: 'reset_retry', password: 'secret123',
    });
    await request(app).post('/api/auth/password-reset/request').send({ email: 'reset-retry@example.com' });
    const token = passwordResetTokenFromLastEmail();
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const saveSpy = jest.spyOn(User.prototype, 'save').mockRejectedValueOnce(new Error('transient save failure'));

    try {
      const failed = await request(app).post('/api/auth/password-reset/confirm').send({
        token, newPassword: 'new-secret-456',
      });
      expect(failed.status).toBe(500);
      expect((await PasswordReset.findOne({}).lean())?.consumedAt).toBeNull();

      const retried = await request(app).post('/api/auth/password-reset/confirm').send({
        token, newPassword: 'new-secret-456',
      });
      expect(retried.status).toBe(200);
    } finally {
      saveSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    }
  });
});

describe('OAuth callbacks', () => {
  test('login mode ignores an existing auth cookie and never turns it into a link operation', async () => {
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'cookie-owner@example.com', username: 'cookie_owner', password: 'secret123',
    });
    expect(signup.status).toBe(201);

    const start = await agent.get('/api/auth/oauth/google/start').query({
      redirect_uri: 'http://localhost:4200/auth/callback',
      mode: 'login',
    });
    const startUrl = new URL(start.headers.location);
    const state = startUrl.searchParams.get('state');
    expect(startUrl.searchParams.get('prompt')).toBeNull();
    expect(startUrl.searchParams.get('access_type')).toBeNull();
    const getTokenSpy = jest.spyOn(OAuth2Client.prototype, 'getToken')
      .mockResolvedValue({ tokens: { id_token: 'google-id-token' } });
    const verifySpy = jest.spyOn(OAuth2Client.prototype, 'verifyIdToken').mockResolvedValue({
      getPayload: () => ({
        email: 'oauth-new@example.com',
        email_verified: true,
        name: 'OAuth New',
        sub: 'google-new-provider',
      }),
    });

    try {
      const callback = await agent.get('/api/auth/oauth/google/callback').query({ code: 'oauth-code', state });
      expect(callback.status).toBe(302);
      expect(new URL(callback.headers.location).searchParams.get('action')).toBe('signup');
      expect(csrfCookieValueFromResponse(callback)).toMatch(/^[a-f0-9]{64}$/);
      const original = await User.findById(signup.body.user._id).lean();
      expect(original?.providers || []).toHaveLength(0);
      expect(await User.countDocuments({})).toBe(2);
      expect((await User.findOne({ email: 'oauth-new@example.com' }).lean())?.emailVerifiedAt).toBeTruthy();

      const loginStart = await agent.get('/api/auth/oauth/google/start').query({
        redirect_uri: 'http://localhost:4200/auth/callback',
        mode: 'signup',
      });
      const loginState = new URL(loginStart.headers.location).searchParams.get('state');
      const loginCallback = await agent.get('/api/auth/oauth/google/callback').query({
        code: 'oauth-code-again', state: loginState,
      });
      expect(new URL(loginCallback.headers.location).searchParams.get('action')).toBe('login');
    } finally {
      getTokenSpy.mockRestore();
      verifySpy.mockRestore();
    }
  });

  test('oauth failures expose only allowlisted JSON or redirect messages', async () => {
    const agent = request.agent(app);
    const start = await agent.get('/api/auth/oauth/google/start').query({
      redirect_uri: 'http://localhost:4200/auth/callback',
      state: 'client-state',
      mode: 'login',
    });
    expect(start.status).toBe(302);
    const state = new URL(start.headers.location).searchParams.get('state');
    const secretFailure = '<img src=x onerror=alert(1)> at internal/oauth.js:42';
    const getTokenSpy = jest.spyOn(OAuth2Client.prototype, 'getToken')
      .mockRejectedValue(new Error(secretFailure));
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const redirected = await agent.get('/api/auth/oauth/google/callback').query({
        code: 'oauth-code',
        state,
      });
      expect(redirected.status).toBe(302);
      const redirect = new URL(redirected.headers.location);
      expect(redirect.searchParams.get('state')).toBe('client-state');
      expect(redirect.searchParams.get('mode')).toBe('login');
      expect(redirect.searchParams.get('code')).toBe('OAUTH_ERROR');
      expect(redirect.searchParams.get('error')).toBe('We could not finish authentication. Please try again.');
      expect(redirected.headers.location).not.toContain(encodeURIComponent(secretFailure));

      const cancelled = await agent.get('/api/auth/oauth/google/callback').query({
        error: 'access_denied',
        error_description: 'The user denied access',
        state,
      });
      expect(cancelled.status).toBe(302);
      const cancelledRedirect = new URL(cancelled.headers.location);
      expect(cancelledRedirect.searchParams.get('state')).toBe('client-state');
      expect(cancelledRedirect.searchParams.get('mode')).toBe('login');
      expect(cancelledRedirect.searchParams.get('code')).toBe('OAUTH_CANCELLED');
      expect(cancelledRedirect.searchParams.get('error')).toBe('Authentication was cancelled.');

      const direct = await request(app)
        .get('/api/auth/oauth/google/callback')
        .query({ code: 'oauth-code', state: 'malformed-state' });
      expect(direct.status).toBe(400);
      expect(direct.headers['content-type']).toMatch(/^application\/json/);
      expect(direct.body).toEqual({
        code: 'OAUTH_ERROR',
        error: 'We could not finish authentication. Please try again.',
      });
      expect(JSON.stringify(direct.body)).not.toContain('Bad state');
    } finally {
      getTokenSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    }
  });

  test('google oauth refuses to auto-link an existing account by verified email', async () => {
    const existing = await User.create({
      email: 'google-linked@example.com',
      username: 'google_linked_user',
      passwordHash: 'hash',
    });

    const agent = request.agent(app);
    const start = await agent
      .get('/api/auth/oauth/google/start')
      .query({ redirect_uri: 'http://localhost:4200/auth/callback' });

    expect(start.status).toBe(302);
    const startLocation = start.headers?.location;
    const state = new URL(startLocation).searchParams.get('state');
    expect(state).toBeTruthy();

    const getTokenSpy = jest
      .spyOn(OAuth2Client.prototype, 'getToken')
      .mockResolvedValue({ tokens: { id_token: 'google-id-token' } });
    const verifySpy = jest
      .spyOn(OAuth2Client.prototype, 'verifyIdToken')
      .mockResolvedValue({
        getPayload: () => ({
          email: 'google-linked@example.com',
          email_verified: true,
          name: 'Google Linked User',
          picture: 'https://avatars.test/google.png',
          sub: 'google-provider-123',
        }),
      });

    try {
      const callback = await agent
        .get('/api/auth/oauth/google/callback')
        .query({ code: 'oauth-code', state });

      expect(callback.status).toBe(302);
      expect(String(callback.headers?.location || '')).toContain('/auth/callback');

      const linked = await User.findById(existing._id).lean();
      expect(linked).toBeTruthy();
      const failure = new URL(callback.headers.location).searchParams;
      expect(failure.get('code')).toBe('OAUTH_EMAIL_CONFLICT');
      expect(failure.get('error')).toBe(
        'An account already uses this email. Sign in with your password, then link the provider from Security.'
      );
      expect(linked?.providers || []).toHaveLength(0);
      expect(await User.countDocuments({})).toBe(1);
    } finally {
      getTokenSpy.mockRestore();
      verifySpy.mockRestore();
    }
  });

  test('github oauth resolves username collisions instead of failing with server error', async () => {
    await User.create({
      email: 'existing@example.com',
      username: 'taken_name',
      passwordHash: 'hash',
    });

    const agent = request.agent(app);
    const start = await agent
      .get('/api/auth/oauth/github/start')
      .query({ redirect_uri: 'http://localhost:4200/auth/callback' });

    expect(start.status).toBe(302);
    const startLocation = start.headers?.location;
    expect(typeof startLocation).toBe('string');
    const state = new URL(startLocation).searchParams.get('state');
    expect(state).toBeTruthy();

    const originalFetch = global.fetch;
    global.fetch = jest.fn(async (url) => {
      const target = String(url || '');
      if (target.includes('github.com/login/oauth/access_token')) {
        return { json: async () => ({ access_token: 'test-gh-token' }) };
      }
      if (target.includes('api.github.com/user/emails')) {
        return {
          json: async () => ([
            { email: 'new-oauth-user@example.com', primary: true, verified: true, visibility: 'private' },
          ]),
        };
      }
      if (target.includes('api.github.com/user')) {
        return {
          json: async () => ({
            id: 123456,
            login: 'taken_name',
            name: 'taken_name',
            email: 'new-oauth-user@example.com',
            avatar_url: 'https://avatars.test/user.png',
          }),
        };
      }
      throw new Error(`Unexpected fetch url: ${target}`);
    });

    try {
      const callback = await agent
        .get('/api/auth/oauth/github/callback')
        .query({ code: 'oauth-code', state });

      expect(callback.status).toBe(302);
      expect(String(callback.headers?.location || '')).toContain('/auth/callback');

      const oauthUser = await User.findOne({ email: 'new-oauth-user@example.com' }).lean();
      expect(oauthUser).toBeTruthy();
      expect(oauthUser?.username).not.toBe('taken_name');
      expect(String(oauthUser?.username || '')).toMatch(/^taken_name_/);
      expect(await User.countDocuments({})).toBe(2);
    } finally {
      global.fetch = originalFetch;
    }
  });

  test('github oauth does not auto-merge on an unverified public email match', async () => {
    await User.create({
      email: 'public-match@example.com',
      username: 'existing_public_match',
      passwordHash: 'hash',
    });

    const agent = request.agent(app);
    const start = await agent
      .get('/api/auth/oauth/github/start')
      .query({ redirect_uri: 'http://localhost:4200/auth/callback' });

    expect(start.status).toBe(302);
    const state = new URL(start.headers?.location).searchParams.get('state');
    expect(state).toBeTruthy();

    const originalFetch = global.fetch;
    global.fetch = jest.fn(async (url) => {
      const target = String(url || '');
      if (target.includes('github.com/login/oauth/access_token')) {
        return { json: async () => ({ access_token: 'test-gh-token' }) };
      }
      if (target.includes('api.github.com/user/emails')) {
        return { json: async () => [] };
      }
      if (target.includes('api.github.com/user')) {
        return {
          json: async () => ({
            id: 987654,
            login: 'public_match_user',
            name: 'Public Match User',
            email: 'public-match@example.com',
            avatar_url: 'https://avatars.test/public-match.png',
          }),
        };
      }
      throw new Error(`Unexpected fetch url: ${target}`);
    });

    try {
      const callback = await agent
        .get('/api/auth/oauth/github/callback')
        .query({ code: 'oauth-code', state });

      expect(callback.status).toBe(302);
      expect(new URL(callback.headers.location).searchParams.get('code')).toBe('OAUTH_EMAIL_UNVERIFIED');
      expect(await User.countDocuments({})).toBe(1);
    } finally {
      global.fetch = originalFetch;
    }
  });

  test('github oauth links only through authenticated explicit link mode', async () => {
    const agent = request.agent(app);
    const signup = await agent
      .post('/api/auth/signup')
      .send({
        email: 'current-user@example.com',
        username: 'current_user',
        password: 'secret123',
      });
    expect(signup.status).toBe(201);

    const start = await agent
      .get('/api/auth/oauth/github/start')
      .query({ redirect_uri: 'http://localhost:4200/auth/callback', mode: 'link' });
    expect(start.status).toBe(302);
    const state = new URL(start.headers?.location).searchParams.get('state');
    expect(state).toBeTruthy();

    const originalFetch = global.fetch;
    global.fetch = jest.fn(async (url) => {
      const target = String(url || '');
      if (target.includes('github.com/login/oauth/access_token')) {
        return { json: async () => ({ access_token: 'test-gh-token' }) };
      }
      if (target.includes('api.github.com/user/emails')) {
        return { json: async () => ([
          { email: 'different-email@example.com', primary: true, verified: true },
        ]) };
      }
      if (target.includes('api.github.com/user')) {
        return {
          json: async () => ({
            id: 24680,
            login: 'linked_current_user',
            name: 'Linked Current User',
            email: 'different-email@example.com',
            avatar_url: 'https://avatars.test/linked-current.png',
          }),
        };
      }
      throw new Error(`Unexpected fetch url: ${target}`);
    });

    try {
      const callback = await agent
        .get('/api/auth/oauth/github/callback')
        .query({ code: 'oauth-code', state });

      expect(callback.status).toBe(302);
      const current = await User.findOne({ email: 'current-user@example.com' }).lean();
      expect(current).toBeTruthy();
      expect(current?.providers).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ provider: 'github', providerId: '24680' }),
        ])
      );
      expect(await User.countDocuments({})).toBe(1);
      expect(await AuthSession.countDocuments({ userId: signup.body.user._id, revokedAt: null })).toBe(1);
      const me = await agent.get('/api/auth/me');
      expect(me.body?.linkedProviders).toEqual(['github']);
      expect(me.body?.providers).toBeUndefined();
      expect(JSON.stringify(me.body)).not.toContain('24680');
    } finally {
      global.fetch = originalFetch;
    }
  });

  test('explicit link refuses a provider identity already owned by another account', async () => {
    const providerOwner = await User.create({
      email: 'provider-owner@example.com',
      username: 'provider_owner',
      passwordHash: 'hash',
      providers: [{ provider: 'github', providerId: 'already-owned-provider' }],
    });
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'link-conflict@example.com', username: 'link_conflict', password: 'secret123',
    });
    const start = await agent.get('/api/auth/oauth/github/start').query({
      redirect_uri: 'http://localhost:4200/auth/callback', mode: 'link',
    });
    const state = new URL(start.headers.location).searchParams.get('state');

    const originalFetch = global.fetch;
    global.fetch = jest.fn(async (url) => {
      const target = String(url || '');
      if (target.includes('github.com/login/oauth/access_token')) {
        return { json: async () => ({ access_token: 'test-gh-token' }) };
      }
      if (target.includes('api.github.com/user/emails')) {
        return { json: async () => ([{ email: 'provider-owner@example.com', primary: true, verified: true }]) };
      }
      if (target.includes('api.github.com/user')) {
        return { json: async () => ({ id: 'already-owned-provider', login: 'provider_owner' }) };
      }
      throw new Error(`Unexpected fetch url: ${target}`);
    });

    try {
      const callback = await agent.get('/api/auth/oauth/github/callback').query({ code: 'oauth-code', state });
      expect(callback.status).toBe(302);
      expect(new URL(callback.headers.location).searchParams.get('code')).toBe('OAUTH_PROVIDER_LINK_CONFLICT');
      const current = await User.findById(signup.body.user._id).lean();
      expect(current?.providers || []).toHaveLength(0);
      const claimedIdentity = await OAuthIdentity.findOne({
        provider: 'github', providerId: 'already-owned-provider',
      }).lean();
      expect(String(claimedIdentity?.userId)).toBe(String(providerOwner._id));
    } finally {
      global.fetch = originalFetch;
    }
  });

  test('ambiguous duplicate legacy provider owners fail closed without creating an identity claim', async () => {
    await User.create([
      {
        email: 'legacy-duplicate-one@example.com',
        username: 'legacy_duplicate_one',
        passwordHash: 'hash',
        providers: [{ provider: 'github', providerId: 'ambiguous-legacy-provider' }],
      },
      {
        email: 'legacy-duplicate-two@example.com',
        username: 'legacy_duplicate_two',
        passwordHash: 'hash',
        providers: [{ provider: 'github', providerId: 'ambiguous-legacy-provider' }],
      },
    ]);
    const agent = request.agent(app);
    const start = await agent.get('/api/auth/oauth/github/start').query({
      redirect_uri: 'http://localhost:4200/auth/callback', mode: 'login',
    });
    const state = new URL(start.headers.location).searchParams.get('state');
    const originalFetch = global.fetch;
    global.fetch = jest.fn(async (url) => {
      const target = String(url || '');
      if (target.includes('github.com/login/oauth/access_token')) {
        return { json: async () => ({ access_token: 'ambiguous-token' }) };
      }
      if (target.includes('api.github.com/user/emails')) {
        return { json: async () => ([{ email: 'legacy-duplicate-one@example.com', primary: true, verified: true }]) };
      }
      if (target.includes('api.github.com/user')) {
        return { json: async () => ({ id: 'ambiguous-legacy-provider', login: 'ambiguous_legacy' }) };
      }
      throw new Error(`Unexpected fetch url: ${target}`);
    });

    try {
      const callback = await agent.get('/api/auth/oauth/github/callback').query({ code: 'oauth-code', state });
      expect(callback.status).toBe(302);
      expect(new URL(callback.headers.location).searchParams.get('code'))
        .toBe('OAUTH_PROVIDER_IDENTITY_AMBIGUOUS');
      expect(await OAuthIdentity.countDocuments({
        provider: 'github', providerId: 'ambiguous-legacy-provider',
      })).toBe(0);
      expect(await User.countDocuments({
        providers: { $elemMatch: { provider: 'github', providerId: 'ambiguous-legacy-provider' } },
      })).toBe(2);
    } finally {
      global.fetch = originalFetch;
    }
  });

  test('parallel explicit links atomically assign one provider identity to only one account', async () => {
    const firstAgent = request.agent(app);
    const secondAgent = request.agent(app);
    const [firstSignup, secondSignup] = await Promise.all([
      firstAgent.post('/api/auth/signup').send({
        email: 'parallel-one@example.com', username: 'parallel_one', password: 'secret123',
      }),
      secondAgent.post('/api/auth/signup').send({
        email: 'parallel-two@example.com', username: 'parallel_two', password: 'secret123',
      }),
    ]);
    const [firstStart, secondStart] = await Promise.all([
      firstAgent.get('/api/auth/oauth/github/start').query({
        redirect_uri: 'http://localhost:4200/auth/callback', mode: 'link',
      }),
      secondAgent.get('/api/auth/oauth/github/start').query({
        redirect_uri: 'http://localhost:4200/auth/callback', mode: 'link',
      }),
    ]);
    const firstState = new URL(firstStart.headers.location).searchParams.get('state');
    const secondState = new URL(secondStart.headers.location).searchParams.get('state');

    const originalFetch = global.fetch;
    global.fetch = jest.fn(async (url) => {
      const target = String(url || '');
      if (target.includes('github.com/login/oauth/access_token')) {
        return { json: async () => ({ access_token: 'parallel-token' }) };
      }
      if (target.includes('api.github.com/user/emails')) {
        return { json: async () => ([{ email: 'parallel-provider@example.com', primary: true, verified: true }]) };
      }
      if (target.includes('api.github.com/user')) {
        return { json: async () => ({ id: 'parallel-provider-id', login: 'parallel_provider' }) };
      }
      throw new Error(`Unexpected fetch url: ${target}`);
    });

    try {
      const [firstResult, secondResult] = await Promise.all([
        firstAgent.get('/api/auth/oauth/github/callback').query({ code: 'first-code', state: firstState }),
        secondAgent.get('/api/auth/oauth/github/callback').query({ code: 'second-code', state: secondState }),
      ]);
      const codes = [firstResult, secondResult]
        .map((result) => new URL(result.headers.location).searchParams.get('code'));
      expect(codes.filter((code) => code === 'OAUTH_PROVIDER_LINK_CONFLICT')).toHaveLength(1);
      expect(codes.filter((code) => code === null)).toHaveLength(1);

      const users = await User.find({ _id: { $in: [firstSignup.body.user._id, secondSignup.body.user._id] } }).lean();
      const linkedUsers = users.filter((user) =>
        (user.providers || []).some((entry) => entry.provider === 'github' && entry.providerId === 'parallel-provider-id')
      );
      expect(linkedUsers).toHaveLength(1);
      const identity = await OAuthIdentity.findOne({ provider: 'github', providerId: 'parallel-provider-id' }).lean();
      expect(String(identity?.userId)).toBe(String(linkedUsers[0]._id));
      expect(await OAuthIdentity.countDocuments({ provider: 'github', providerId: 'parallel-provider-id' })).toBe(1);
    } finally {
      global.fetch = originalFetch;
    }
  });

  test('same account retry completes the legacy provider marker after a post-claim save failure', async () => {
    const agent = request.agent(app);
    const signup = await agent.post('/api/auth/signup').send({
      email: 'link-retry@example.com', username: 'link_retry', password: 'secret123',
    });
    const originalFetch = global.fetch;
    global.fetch = jest.fn(async (url) => {
      const target = String(url || '');
      if (target.includes('github.com/login/oauth/access_token')) {
        return { json: async () => ({ access_token: 'retry-token' }) };
      }
      if (target.includes('api.github.com/user/emails')) {
        return { json: async () => ([{ email: 'retry-provider@example.com', primary: true, verified: true }]) };
      }
      if (target.includes('api.github.com/user')) {
        return { json: async () => ({ id: 'retry-provider-id', login: 'retry_provider' }) };
      }
      throw new Error(`Unexpected fetch url: ${target}`);
    });

    try {
      const firstStart = await agent.get('/api/auth/oauth/github/start').query({
        redirect_uri: 'http://localhost:4200/auth/callback', mode: 'link',
      });
      const firstState = new URL(firstStart.headers.location).searchParams.get('state');
      const saveSpy = jest.spyOn(User.prototype, 'save').mockRejectedValueOnce(new Error('mock marker save failure'));
      const firstCallback = await agent.get('/api/auth/oauth/github/callback').query({ code: 'first-code', state: firstState });
      saveSpy.mockRestore();
      expect(firstCallback.status).toBe(302);
      expect(await OAuthIdentity.countDocuments({ providerId: 'retry-provider-id', userId: signup.body.user._id })).toBe(1);
      expect((await User.findById(signup.body.user._id).lean())?.providers || []).toHaveLength(0);

      const retryStart = await agent.get('/api/auth/oauth/github/start').query({
        redirect_uri: 'http://localhost:4200/auth/callback', mode: 'link',
      });
      const retryState = new URL(retryStart.headers.location).searchParams.get('state');
      const retried = await agent.get('/api/auth/oauth/github/callback').query({ code: 'retry-code', state: retryState });
      expect(new URL(retried.headers.location).searchParams.get('code')).toBeNull();
      expect((await User.findById(signup.body.user._id).lean())?.providers).toEqual(
        expect.arrayContaining([expect.objectContaining({ provider: 'github', providerId: 'retry-provider-id' })])
      );
    } finally {
      global.fetch = originalFetch;
    }
  });

  test('oauth start is rate-limited after repeated attempts from the same client', async () => {
    let lastResponse;
    for (let attempt = 0; attempt < 21; attempt += 1) {
      lastResponse = await request(app)
        .get('/api/auth/oauth/google/start')
        .query({ redirect_uri: 'http://localhost:4200/auth/callback' });
    }

    expect(lastResponse.status).toBe(429);
    expect(lastResponse.body?.code).toBe('AUTH_RATE_LIMITED');
    expect(lastResponse.body?.error).toBe('Too many OAuth attempts. Please wait and try again.');
  });
});

describe('GET /api/auth/me student pricing flags', () => {
  test('marks a school address as pending until verified, then eligible; consumer addresses get neither', async () => {
    const User = require('../models/User');
    const student = request.agent(app);
    const signup = await student.post('/api/auth/signup').send({
      email: 'ada@university.edu',
      username: 'ada_student_me',
      password: 'secret123',
    });
    expect(signup.status).toBe(201);

    let me = await student.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body).toEqual(expect.objectContaining({
      studentDiscountEligible: false,
      studentEmailPendingVerification: true,
    }));

    await User.updateOne({ email: 'ada@university.edu' }, { $set: { emailVerifiedAt: new Date() } });
    me = await student.get('/api/auth/me');
    expect(me.body).toEqual(expect.objectContaining({
      studentDiscountEligible: true,
      studentEmailPendingVerification: false,
    }));

    const consumer = request.agent(app);
    await consumer.post('/api/auth/signup').send({
      email: 'ada@gmail.com',
      username: 'ada_consumer_me',
      password: 'secret123',
    });
    const consumerMe = await consumer.get('/api/auth/me');
    expect(consumerMe.body).toEqual(expect.objectContaining({
      studentDiscountEligible: false,
      studentEmailPendingVerification: false,
    }));
  });
});
