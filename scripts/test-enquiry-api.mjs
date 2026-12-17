#!/usr/bin/env node
/**
 * Hits the local enquiry API with invalid and missing-config cases.
 * Usage: node scripts/test-enquiry-api.mjs
 * Requires: npm run dev (port 5200)
 */

const base = process.env.ENQUIRY_TEST_URL || 'http://127.0.0.1:5200/api/contact'

async function post(body) {
  const response = await fetch(base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
  const payload = await response.json().catch(() => ({}))
  return { status: response.status, payload }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

const valid = {
  firstName: 'Test',
  lastName: 'Visitor',
  email: 'visitor@example.com',
  phone: '+971500000000',
  company: 'Example Office',
  interest: 'General enquiry',
  message: 'This is a validation message for the enquiry API.',
  agree: true,
  website: '',
  source: 'script:test-enquiry-api',
}

const cases = [
  {
    name: 'rejects invalid email',
    body: { ...valid, email: 'not-an-email' },
    expectOk: false,
  },
  {
    name: 'rejects short phone',
    body: { ...valid, phone: '12' },
    expectOk: false,
  },
  {
    name: 'rejects short message',
    body: { ...valid, message: 'Hi' },
    expectOk: false,
  },
  {
    name: 'rejects missing consent',
    body: { ...valid, agree: false },
    expectOk: false,
  },
]

const results = []
for (const test of cases) {
  const result = await post(test.body)
  const ok = result.payload?.ok === true
  assert(ok === test.expectOk, `${test.name}: expected ok=${test.expectOk}, got ${JSON.stringify(result)}`)
  results.push(`${test.name}: HTTP ${result.status}`)
}

const live = await post(valid)
if (live.payload?.ok === true) {
  results.push(`valid payload: emailed (HTTP ${live.status})`)
} else {
  assert(live.status >= 400, `valid payload should fail without email config or succeed with it: ${JSON.stringify(live)}`)
  results.push(`valid payload without delivery: HTTP ${live.status} (${live.payload?.error || 'error'})`)
}

console.log(results.join('\n'))
console.log('Enquiry API validation checks passed.')
