/**
 * src/tests/unit/security.hardening.test.js
 * Automated verification tests for security fixes:
 *  - No stack trace leakage in globalErrorHandler (even in development)
 *  - Google OAuth CSRF state generation, persistence, verification, expiry & single-use
 *  - Strict + case-sensitive routing on /auth/google (blocks /auth/google/ and /auth/Google)
 *  - No secret admin login URL leakage in requireAdmin 401 responses
 *  - Nginx config Basic Auth hardening checks
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import http from 'node:http';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

import { globalErrorHandler } from '../../common/errors/errorHandler.js';
import { BadRequestError } from '../../common/errors/AppError.js';
import { AdminAuthController } from '../../modules/auth/controllers/adminAuth.controller.js';
import adminAuthRoutes from '../../modules/auth/routes/adminAuth.routes.js';
import { requireAdmin } from '../../modules/auth/middleware/requireAdmin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../../../..');

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    redirectedTo: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    redirect(url) {
      this.statusCode = 302;
      this.redirectedTo = url;
      return this;
    }
  };
  return res;
}

describe('1. globalErrorHandler — never leaks stack traces', () => {
  it('omits stack and internal paths for operational BadRequestError even when NODE_ENV=development', () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    try {
      const err = new BadRequestError("Entity key 'xxx' không hợp lệ.");
      const req = { method: 'GET', originalUrl: '/api/v1/public/xxx' };
      const res = createMockRes();

      globalErrorHandler(err, req, res, () => {});

      assert.equal(res.statusCode, 400);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error, "Entity key 'xxx' không hợp lệ.");
      assert.equal('stack' in res.body, false);
      assert.equal('isOperational' in res.body, false);
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });

  it('omits stack and returns generic 500 message for unexpected errors even when NODE_ENV=development', () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    try {
      const err = new Error('Simulated crash at C:\\Users\\Administrator\\Websites\\secret.js');
      const req = { method: 'GET', originalUrl: '/api/v1/public/crash' };
      const res = createMockRes();

      globalErrorHandler(err, req, res, () => {});

      assert.equal(res.statusCode, 500);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error, 'Lỗi hệ thống nội bộ. Vui lòng thử lại sau.');
      assert.equal('stack' in res.body, false);
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });
});

describe('2. Google OAuth CSRF state protection', () => {
  it('initiateGoogleAuth saves random state in session and includes it in Google redirect URL', (_, done) => {
    passport.use('google', new GoogleStrategy({
      clientID: 'test-client-id',
      clientSecret: 'test-client-secret',
      callbackURL: 'https://sit.tvu.edu.vn/auth/google/callback'
    }, (_at, _rt, profile, cb) => cb(null, profile)));

    let savedBeforeRedirect = false;
    const req = {
      protocol: 'https',
      get: (header) => (header.toLowerCase() === 'host' ? 'sit.tvu.edu.vn' : ''),
      session: {
        save(cb) {
          savedBeforeRedirect = true;
          cb(null);
        }
      }
    };
    const res = {
      statusCode: 200,
      headers: {},
      setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
      end() {
        try {
          assert.equal(savedBeforeRedirect, true);
          assert.equal(this.statusCode, 302);
          const location = this.headers.location || '';
          const parsed = new URL(location);
          const stateParam = parsed.searchParams.get('state');
          assert.ok(stateParam && /^[a-f0-9]{64}$/.test(stateParam), `Expected 64-hex state, got: ${stateParam}`);
          assert.equal(req.session.oauthState.value, stateParam);
          assert.ok(req.session.oauthState.expiresAt > Date.now());
          done();
        } catch (e) {
          done(e);
        }
      }
    };

    AdminAuthController.initiateGoogleAuth(req, res, done);
  });

  it('verifyOAuthState blocks missing, mismatched, and expired states', () => {
    const validHex = 'a'.repeat(64);

    // Missing state
    const reqMissing = {
      query: {},
      session: { oauthState: { value: validHex, expiresAt: Date.now() + 60000 }, save: (cb) => cb() }
    };
    const resMissing = createMockRes();
    let nextCalled = false;
    AdminAuthController.verifyOAuthState(reqMissing, resMissing, () => { nextCalled = true; });
    assert.equal(nextCalled, false);
    assert.equal(resMissing.redirectedTo, '/auth/google/failed?code=invalid_state');
    assert.equal(reqMissing.session.oauthState, undefined);

    // Mismatched state
    const reqMismatch = {
      query: { state: 'b'.repeat(64) },
      session: { oauthState: { value: validHex, expiresAt: Date.now() + 60000 }, save: (cb) => cb() }
    };
    const resMismatch = createMockRes();
    AdminAuthController.verifyOAuthState(reqMismatch, resMismatch, () => { nextCalled = true; });
    assert.equal(nextCalled, false);
    assert.equal(resMismatch.redirectedTo, '/auth/google/failed?code=invalid_state');

    // Expired state
    const reqExpired = {
      query: { state: validHex },
      session: { oauthState: { value: validHex, expiresAt: Date.now() - 1000 }, save: (cb) => cb() }
    };
    const resExpired = createMockRes();
    AdminAuthController.verifyOAuthState(reqExpired, resExpired, () => { nextCalled = true; });
    assert.equal(nextCalled, false);
    assert.equal(resExpired.redirectedTo, '/auth/google/failed?code=invalid_state');
  });

  it('verifyOAuthState allows matching state exactly once (prevents replay)', () => {
    const validHex = 'c'.repeat(64);
    const session = {
      oauthState: { value: validHex, expiresAt: Date.now() + 60000 },
      save: (cb) => cb()
    };

    const req1 = { query: { state: validHex }, session };
    const res1 = createMockRes();
    let firstPassed = false;
    AdminAuthController.verifyOAuthState(req1, res1, () => { firstPassed = true; });
    assert.equal(firstPassed, true);
    assert.equal(session.oauthState, undefined);

    // Replay attempt with same state must fail
    const req2 = { query: { state: validHex }, session };
    const res2 = createMockRes();
    let secondPassed = false;
    AdminAuthController.verifyOAuthState(req2, res2, () => { secondPassed = true; });
    assert.equal(secondPassed, false);
    assert.equal(res2.redirectedTo, '/auth/google/failed?code=invalid_state');
  });
});

describe('3. adminAuth.routes.js — strict + case-sensitive /auth/google routing', () => {
  it('rejects /auth/google/ and /auth/Google with 404 while handling exact /auth/google', async () => {
    passport.use('google', new GoogleStrategy({
      clientID: 'test-client-id',
      clientSecret: 'test-client-secret',
      callbackURL: 'http://localhost:5000/auth/google/callback'
    }, (_at, _rt, profile, cb) => cb(null, profile)));

    const testApp = express();
    testApp.use((req, _res, next) => {
      req.session = { save: (cb) => cb(null) };
      next();
    });
    testApp.use('/', adminAuthRoutes);
    testApp.use((_req, res) => res.status(404).json({ success: false, error: 'Not Found' }));

    const server = http.createServer(testApp);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();

    const request = (urlPath) => new Promise((resolve, reject) => {
      http.get({ hostname: '127.0.0.1', port, path: urlPath }, (res) => {
        res.resume();
        resolve({ status: res.statusCode, location: res.headers.location });
      }).on('error', reject);
    });

    try {
      const exact = await request('/auth/google');
      assert.equal(exact.status, 302);
      assert.ok(exact.location.includes('accounts.google.com'));
      assert.ok(new URL(exact.location).searchParams.get('state'));

      const trailingSlash = await request('/auth/google/');
      assert.equal(trailingSlash.status, 404);

      const upperCase = await request('/auth/Google');
      assert.equal(upperCase.status, 404);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

describe('4. requireAdmin — does not leak secret admin login URL', () => {
  it('returns 401 without redirectTo field when unauthenticated', async () => {
    const req = { session: {} };
    const res = createMockRes();
    let nextCalled = false;

    await requireAdmin(req, res, () => { nextCalled = true; });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.equal('redirectTo' in res.body, false);
  });
});

describe('5. nginx.conf — Basic Auth bypass & Windows NTFS hardening checks', () => {
  const nginxConf = fs.readFileSync(path.join(repoRoot, 'nginx.conf'), 'utf8');

  it('removes rewrite to /__fit_admin_internal/ and protects /sit-portal-9x7k/ directly with auth_basic + alias', () => {
    assert.equal(nginxConf.includes('__fit_admin_internal'), false);
    const portalBlock = nginxConf.match(/location \^~ \/sit-portal-9x7k\/\s*\{[\s\S]*?\}/);
    assert.ok(portalBlock, 'Expected location ^~ /sit-portal-9x7k/ block');
    assert.ok(portalBlock[0].includes('auth_basic '), 'Missing auth_basic in /sit-portal-9x7k/');
    assert.ok(portalBlock[0].includes('alias '), 'Missing alias in /sit-portal-9x7k/');
    assert.equal(portalBlock[0].includes('rewrite '), false, 'Must not use rewrite in /sit-portal-9x7k/');
  });

  it('protects /auth/google with case-insensitive optional trailing-slash regex', () => {
    const authGoogleBlock = nginxConf.match(/location ~\* \^\/auth\/google\/\?\$\s*\{[\s\S]*?\}/);
    assert.ok(authGoogleBlock, 'Expected location ~* ^/auth/google/?$ block');
    assert.ok(authGoogleBlock[0].includes('auth_basic '), 'Missing auth_basic in /auth/google');
  });

  it('blocks legacy /admin and /admin-login paths case-insensitively', () => {
    assert.ok(
      nginxConf.includes('location ~* ^/(admin-login(\\.html)?|admin(\\.html)?)(/.*)?$ { return 404; }'),
      'Expected case-insensitive 404 block for legacy admin paths'
    );
  });
});
