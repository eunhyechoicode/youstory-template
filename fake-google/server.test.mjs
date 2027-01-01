// Signs in with openid-client, the library an app would use for the real Google too.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import * as oidc from 'openid-client';
import { createFakeGoogle } from './server.mjs';

const PORT = 9055;
const issuer = `http://localhost:${PORT}`;
const redirectUri = 'http://localhost:3000/auth/callback';
const settings = { issuer, clientId: 'id', clientSecret: 'secret', redirectUris: [redirectUri] };
const server = createFakeGoogle(settings);
before(() => new Promise((resolve) => server.listen(PORT, 'localhost', resolve)));
after(() => server.close());

const discover = (secret = 'secret') =>
  oidc.discovery(new URL(issuer), 'id', secret, undefined, { execute: [oidc.allowInsecureRequests] });

const signIn = async (config, account, change = {}) => {
  const verifier = oidc.randomPKCECodeVerifier();
  const nonce = oidc.randomNonce();
  const state = oidc.randomState();
  const address = oidc.buildAuthorizationUrl(config, {
    redirect_uri: redirectUri, scope: 'openid email profile', state, nonce,
    code_challenge: await oidc.calculatePKCECodeChallenge(verifier), code_challenge_method: 'S256', ...change,
  });
  const shown = await fetch(address);
  const body = new URLSearchParams(address.searchParams);
  body.set('account', account);
  const answer = await fetch(`${issuer}/authorize`, { method: 'POST', body, redirect: 'manual' });
  const back = answer.headers.get('location') && new URL(answer.headers.get('location'));
  return { shown, back, checks: { pkceCodeVerifier: verifier, expectedNonce: nonce, expectedState: state } };
};

test('a person signs in, and keeps the same sub the next time', async () => {
  const config = await discover();
  const claims = [];
  for (let round = 0; round < 2; round += 1) {
    const { shown, back, checks } = await signIn(config, 'mina@example.com');
    assert.equal(shown.status, 200);
    const tokens = await oidc.authorizationCodeGrant(config, back, checks);
    claims.push(tokens.claims());
    const info = await oidc.fetchUserInfo(config, tokens.access_token, tokens.claims().sub);
    assert.equal(info.email, 'mina@example.com');
  }
  assert.equal(claims[0].email_verified, true);
  assert.equal(claims[0].name, '미나');
  assert.equal(claims[0].sub, claims[1].sub);
});

test('a code works once', async () => {
  const config = await discover();
  const { back, checks } = await signIn(config, 'joon@example.com');
  await oidc.authorizationCodeGrant(config, back, checks);
  await assert.rejects(oidc.authorizationCodeGrant(config, back, checks), { error: 'invalid_grant' });
});

test('a wrong verifier and a wrong secret are refused', async () => {
  const config = await discover();
  const first = await signIn(config, 'joon@example.com');
  const checks = { ...first.checks, pkceCodeVerifier: oidc.randomPKCECodeVerifier() };
  await assert.rejects(oidc.authorizationCodeGrant(config, first.back, checks), { error: 'invalid_grant' });
  const second = await signIn(config, 'joon@example.com');
  const wrong = await discover('wrong');
  await assert.rejects(oidc.authorizationCodeGrant(wrong, second.back, second.checks));
});

test('cancel goes back with access_denied', async () => {
  const { back } = await signIn(await discover(), '');
  assert.equal(back.searchParams.get('error'), 'access_denied');
});

test('an address that is not registered is never sent a code', async () => {
  const { shown, back } = await signIn(await discover(), 'mina@example.com', {
    redirect_uri: 'http://localhost:3000/"><script>',
  });
  assert.equal(shown.status, 400);
  assert.equal(back, null);
  assert.ok(!(await shown.text()).includes('<script>'));
});
