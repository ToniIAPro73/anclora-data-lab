import test from 'node:test'
import assert from 'node:assert/strict'
import { buildIdentityLogoutUrl } from '@/lib/anclora-identity/logoutUrl'

test('logout URL targets the central end-session endpoint and returns to the product origin', () => {
  const url = new URL(
    buildIdentityLogoutUrl({
      issuerUrl: 'https://anclora-identity.anclora.com',
      clientId: 'data-lab',
      redirectUri: 'https://datalab.anclora.com/api/auth/anclora-identity/callback',
    }),
  )
  assert.equal(url.origin + url.pathname, 'https://anclora-identity.anclora.com/session/end')
  assert.equal(url.searchParams.get('client_id'), 'data-lab')
  assert.equal(url.searchParams.get('post_logout_redirect_uri'), 'https://datalab.anclora.com/')
})
