// A stand-in for Google's sign-in, for development and tests only. It speaks OpenID Connect the way
// Google does, so an app changes only its settings to use the real one. No dependencies.
import { createHash, createSign, generateKeyPairSync, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const CODE_LIFETIME_MS = 60_000;
const TOKEN_LIFETIME_SECONDS = 3600;
const KEY_ID = 'fake-google-key';
const SCOPES = ['openid', 'email', 'profile'];

export const ACCOUNTS = [
  { email: 'admin@example.com', name: '운영자' },
  { email: 'mina@example.com', name: '미나' },
  { email: 'joon@example.com', name: '준' },
];

const base64url = (value) => Buffer.from(value).toString('base64url');
const sha256 = (text) => createHash('sha256').update(text).digest();
const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
// Google's `sub` is a number that never changes for one person: here it comes from the email.
const subjectOf = (email) => BigInt(`0x${sha256(email).toString('hex').slice(0, 16)}`).toString();

class OAuthError extends Error {
  constructor(code, description, status = 400) {
    super(description);
    Object.assign(this, { code, status });
  }
}

const page = (body) => `<!DOCTYPE html><html lang="ko"><meta charset="utf-8">
<meta name="viewport" content="width=device-width"><title>가짜 구글 로그인</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:400px;margin:48px auto;padding:0 16px}
button,input{font:inherit;width:100%;padding:12px;margin:4px 0;box-sizing:border-box;text-align:left}
p{color:#555}</style><body>${body}</body></html>`;

const readForm = async (request) => {
  let text = '';
  for await (const chunk of request) {
    text += chunk;
    if (text.length > 20_000) throw new OAuthError('invalid_request', 'The body is too large', 413);
  }
  return new URLSearchParams(text);
};

const clientOf = (request, form) => {
  const header = request.headers.authorization ?? '';
  if (!header.startsWith('Basic ')) return [form.get('client_id'), form.get('client_secret')];
  const text = Buffer.from(header.slice(6), 'base64').toString();
  const colon = text.indexOf(':');
  return [text.slice(0, colon), text.slice(colon + 1)].map(decodeURIComponent);
};

export const createFakeGoogle = ({ issuer, clientId, clientSecret, redirectUris }) => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const codes = new Map();
  const accessTokens = new Map();

  const signToken = (claims) => {
    const header = { alg: 'RS256', kid: KEY_ID, typ: 'JWT' };
    const input = [header, claims].map((part) => base64url(JSON.stringify(part))).join('.');
    return `${input}.${createSign('RSA-SHA256').update(input).sign(privateKey, 'base64url')}`;
  };

  // As at Google, a wrong client or redirect address is shown here and never sent to that address.
  const checkRequest = (query) => {
    if (query.get('client_id') !== clientId) {
      throw new OAuthError('invalid_client', 'The OAuth client was not found.', 401);
    }
    if (!redirectUris.includes(query.get('redirect_uri'))) {
      throw new OAuthError('redirect_uri_mismatch', `Not registered: ${query.get('redirect_uri')}`);
    }
    if (query.get('response_type') !== 'code') {
      throw new OAuthError('unsupported_response_type', 'response_type must be code');
    }
    if (!(query.get('scope') ?? '').split(' ').includes('openid')) {
      throw new OAuthError('invalid_scope', 'scope must include openid');
    }
    if (query.has('code_challenge') && query.get('code_challenge_method') !== 'S256') {
      throw new OAuthError('invalid_request', 'code_challenge_method must be S256');
    }
  };

  const showAccounts = (query) => {
    checkRequest(query);
    const hidden = [...query]
      .map(([name, value]) => `<input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(value)}">`)
      .join('');
    const buttons = ACCOUNTS.map(
      ({ email, name }) =>
        `<button name="account" value="${email}" data-testid="account-${email}">${name} (${email})</button>`,
    ).join('');
    return page(`<h1>가짜 구글 로그인</h1><p>개발과 테스트에만 씁니다.</p>
<form method="post" action="/authorize">${hidden}${buttons}
<button name="account" value="" data-testid="account-cancel">취소</button></form>
<form method="post" action="/authorize">${hidden}<p><label>다른 이메일
<input name="account" type="email" required data-testid="account-other"></label></p>
<button data-testid="account-other-submit">이 이메일로 로그인</button></form>`);
  };

  const finishAuthorize = (form) => {
    checkRequest(form);
    const back = new URL(form.get('redirect_uri'));
    if (form.has('state')) back.searchParams.set('state', form.get('state'));
    const email = form.get('account')?.trim().toLowerCase();
    if (!email) {
      back.searchParams.set('error', 'access_denied');
      return back.href;
    }
    const code = `4/${randomBytes(24).toString('base64url')}`;
    codes.set(code, {
      email,
      redirectUri: form.get('redirect_uri'),
      nonce: form.get('nonce'),
      challenge: form.get('code_challenge'),
      expiresAt: Date.now() + CODE_LIFETIME_MS,
    });
    back.searchParams.set('code', code);
    return back.href;
  };

  const profileOf = (email) => ({
    sub: subjectOf(email),
    email,
    email_verified: true,
    name: ACCOUNTS.find((account) => account.email === email)?.name ?? email.split('@')[0],
  });

  const giveToken = async (request) => {
    const form = await readForm(request);
    const [id, secret] = clientOf(request, form);
    if (id !== clientId || secret !== clientSecret) {
      throw new OAuthError('invalid_client', 'The client id or secret is wrong', 401);
    }
    if (form.get('grant_type') !== 'authorization_code') {
      throw new OAuthError('unsupported_grant_type', 'grant_type must be authorization_code');
    }
    const grant = codes.get(form.get('code'));
    codes.delete(form.get('code'));
    const verifier = form.get('code_verifier') ?? '';
    const valid =
      grant &&
      grant.expiresAt > Date.now() &&
      grant.redirectUri === form.get('redirect_uri') &&
      (!grant.challenge || sha256(verifier).toString('base64url') === grant.challenge);
    if (!valid) throw new OAuthError('invalid_grant', 'The code is wrong, used or expired');
    const now = Math.floor(Date.now() / 1000);
    const profile = profileOf(grant.email);
    const accessToken = `ya29.${randomBytes(24).toString('base64url')}`;
    accessTokens.set(accessToken, { profile, expiresAt: Date.now() + TOKEN_LIFETIME_SECONDS * 1000 });
    return {
      access_token: accessToken,
      expires_in: TOKEN_LIFETIME_SECONDS,
      scope: SCOPES.join(' '),
      token_type: 'Bearer',
      id_token: signToken({
        iss: issuer,
        azp: clientId,
        aud: clientId,
        ...profile,
        ...(grant.nonce && { nonce: grant.nonce }),
        iat: now,
        exp: now + TOKEN_LIFETIME_SECONDS,
      }),
    };
  };

  const userInfo = (request) => {
    const token = (request.headers.authorization ?? '').replace(/^Bearer /, '');
    const entry = accessTokens.get(token);
    if (!entry || entry.expiresAt < Date.now()) {
      throw new OAuthError('invalid_token', 'The access token is wrong or expired', 401);
    }
    return entry.profile;
  };

  const discovery = {
    issuer,
    authorization_endpoint: `${issuer}/authorize`,
    token_endpoint: `${issuer}/token`,
    userinfo_endpoint: `${issuer}/userinfo`,
    jwks_uri: `${issuer}/jwks`,
    response_types_supported: ['code'],
    subject_types_supported: ['public'],
    id_token_signing_alg_values_supported: ['RS256'],
    scopes_supported: SCOPES,
    token_endpoint_auth_methods_supported: ['client_secret_post', 'client_secret_basic'],
    code_challenge_methods_supported: ['S256'],
  };
  const keys = {
    keys: [{ ...publicKey.export({ format: 'jwk' }), kid: KEY_ID, use: 'sig', alg: 'RS256' }],
  };

  return createServer(async (request, response) => {
    const send = (status, type, body, headers = {}) =>
      response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', ...headers }).end(body);
    const json = (value) => send(200, 'application/json', JSON.stringify(value));
    const url = new URL(request.url, issuer);
    const route = `${request.method} ${url.pathname}`;
    try {
      if (route === 'GET /.well-known/openid-configuration') return json(discovery);
      if (route === 'GET /jwks') return json(keys);
      if (route === 'GET /authorize') {
        return send(200, 'text/html; charset=utf-8', showAccounts(url.searchParams));
      }
      if (route === 'POST /authorize') {
        return send(303, 'text/plain', '', { location: finishAuthorize(await readForm(request)) });
      }
      if (route === 'POST /token') return json(await giveToken(request));
      if (route === 'GET /userinfo') return json(userInfo(request));
      return send(404, 'text/plain', 'Not found');
    } catch (error) {
      const { code = 'server_error', status = 500, message } = error;
      if (url.pathname === '/authorize') {
        const text = `<h1>로그인할 수 없습니다</h1><p>${escapeHtml(code)}: ${escapeHtml(message)}</p>`;
        return send(status, 'text/html; charset=utf-8', page(text));
      }
      return send(status, 'application/json', JSON.stringify({ error: code, error_description: message }));
    }
  });
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.env.NODE_ENV === 'production') {
    console.error('The fake Google lets anyone sign in as anyone: it does not run in production.');
    process.exit(1);
  }
  // The same settings the app reads, so the two cannot differ.
  const { OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, OIDC_REDIRECT_URI } = process.env;
  const missing = Object.entries({ OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, OIDC_REDIRECT_URI }).filter(([, value]) => !value);
  if (missing.length > 0) {
    console.error(`Missing settings: ${missing.map(([name]) => name).join(', ')}. Run npm run setup first.`);
    process.exit(1);
  }
  const port = Number(process.env.FAKE_GOOGLE_PORT ?? 9000);
  const issuer = `http://localhost:${port}`;
  const server = createFakeGoogle({
    issuer,
    clientId: OIDC_CLIENT_ID,
    clientSecret: OIDC_CLIENT_SECRET,
    redirectUris: [OIDC_REDIRECT_URI],
  });
  // Only this computer can reach it.
  server.listen(port, 'localhost', () => console.log(`fake Google: ${issuer}`));
}
