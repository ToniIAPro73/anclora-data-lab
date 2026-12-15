import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { authenticateDataLabAdmin } from '../src/lib/datalab-auth'

// Ecosystem standard "no credential prefill": authentication screens ship with empty e-mail/password fields, and no
// environment variable can become a credential or be rendered into the browser.
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : /\.(ts|tsx|js|jsx|mjs)$/.test(name) ? [path] : []
  })
}

test('no source file reads the legacy USER_TEXT / PASS_TEXT / UTILIZAR_USER_TEXT autofill variables', () => {
  const offenders = walk(join(__dirname, '..', 'src')).filter((file) => /\b(USER_TEXT|PASS_TEXT|UTILIZAR_USER_TEXT)\b/.test(readFileSync(file, 'utf8')))
  assert.deepEqual(offenders, [])
})

test('admin authentication ignores the legacy autofill variables', () => {
  const saved = { ...process.env }
  process.env.UTILIZAR_USER_TEXT = 'true'
  process.env.USER_TEXT = 'sentinel-user'
  process.env.PASS_TEXT = 'sentinel-pass'
  delete process.env.DATALAB_ADMIN_USERNAME
  delete process.env.DATALAB_ADMIN_PASSWORD
  try {
    assert.equal(authenticateDataLabAdmin('sentinel-user', 'sentinel-pass'), null)
  } finally {
    process.env = saved
  }
})
