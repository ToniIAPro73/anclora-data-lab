import assert from 'node:assert/strict'
import test from 'node:test'
import { isDataLabQaApplicant } from '../src/lib/qaAccessRequest'

const env = {
  DATA_LAB_ACCESS_REQUEST_SCOPE: 'qa',
  DATA_LAB_QA_APPLICANT_EMAIL: 'tonipmi.test@gmail.com',
} as NodeJS.ProcessEnv

test('only the configured QA applicant uses the isolated Data Lab intake', () => {
  assert.equal(isDataLabQaApplicant(' TONIPMI.TEST@gmail.com ', env), true)
  assert.equal(isDataLabQaApplicant('other@example.com', env), false)
})

test('ordinary production routing remains active if the QA switch or allowlist is absent', () => {
  assert.equal(isDataLabQaApplicant('tonipmi.test@gmail.com', { ...env, DATA_LAB_ACCESS_REQUEST_SCOPE: '' }), false)
  assert.equal(isDataLabQaApplicant('tonipmi.test@gmail.com', { ...env, DATA_LAB_QA_APPLICANT_EMAIL: '' }), false)
})
