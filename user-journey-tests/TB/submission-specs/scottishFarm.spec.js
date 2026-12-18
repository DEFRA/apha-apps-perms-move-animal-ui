import { randomUUID } from 'node:crypto'
import { verifyScotlandAnswer } from '../helpers/testHelpers/checkAnswers.js'
import {
  reviewTb15Application,
  submitApplication,
  submitScottishAfuApplication
} from '../helpers/testHelpers/submission.js'
import {
  createSubmissionStub,
  removeSubmissionStub
} from '../helpers/testHelpers/submissionStub.js'
import finalAnswersPage from '../page-objects/finalAnswersPage.js'

describe('@submission Scottish farm submissions', () => {
  let correlation
  let stubId

  beforeEach('Create a local Case Management stub', async () => {
    correlation = `QA-Scotland-${randomUUID()}`
    stubId = undefined
    stubId = await createSubmissionStub(correlation)
  })

  afterEach('Remove the test stub and captured request', async () => {
    if (stubId) await removeSubmissionStub(stubId, correlation)
  })

  it('DSFAAP-3202 should retain Yes on the application review and submit TB15', async () => {
    await reviewTb15Application(correlation)
    await verifyScotlandAnswer(finalAnswersPage, 'Yes')

    const { keyFacts } = await submitApplication(correlation)
    expect(keyFacts.licenceType.value).toBe('TB15')
  })

  it('DSFAAP-3203 should submit TB16 for a Scottish TB-restricted farm moving to an AFU', async () => {
    const { keyFacts } = await submitScottishAfuApplication(correlation)
    expect(keyFacts.country.value).toBe('Scotland')
    expect(keyFacts.licenceType.value).toBe('TB16')
  })
})
