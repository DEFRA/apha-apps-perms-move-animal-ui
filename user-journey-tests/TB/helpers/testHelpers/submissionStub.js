import { randomUUID } from 'node:crypto'
import { browser } from '@wdio/globals'

const wiremockUrl = 'http://127.0.0.1:3100'
export const caseManagementStubUrl = `${wiremockUrl}/qa-case-management`

const requestPattern = (correlation) => ({
  method: 'POST',
  url: '/qa-case-management/submit',
  bodyPatterns: [
    {
      matchesJsonPath: {
        expression: '$.keyFacts.additionalInformation.value',
        equalTo: correlation
      }
    }
  ]
})

async function wiremockAdmin(path, method, body) {
  const response = await fetch(`${wiremockUrl}/__admin/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(5000)
  })
  if (!response.ok) {
    throw new Error(`WireMock ${method} ${path}: ${response.status}`)
  }
  return response
}

export async function createSubmissionStub(correlation) {
  if (
    process.env.CASE_MANAGEMENT_URL !== caseManagementStubUrl ||
    !['localhost', '127.0.0.1', '[::1]'].includes(
      new URL(browser.options.baseUrl).hostname
    )
  ) {
    throw new Error(
      `Submission tests require a local UI started with CASE_MANAGEMENT_URL=${caseManagementStubUrl}; set the same value when running WebdriverIO`
    )
  }

  const id = randomUUID()
  await wiremockAdmin('mappings', 'POST', {
    id,
    request: requestPattern(correlation),
    response: {
      status: 200,
      jsonBody: { message: `QA-${id}` },
      headers: { 'Content-Type': 'application/json' }
    }
  })
  return id
}

export async function getSubmissionPayload(correlation) {
  const response = await wiremockAdmin(
    'requests/find',
    'POST',
    requestPattern(correlation)
  )
  const { requests } = await response.json()
  expect(requests).toHaveLength(1)
  return JSON.parse(requests[0].body)
}

export async function removeSubmissionStub(id, correlation) {
  await wiremockAdmin('requests/remove', 'POST', requestPattern(correlation))
  await wiremockAdmin(`mappings/${id}`, 'DELETE')
}
