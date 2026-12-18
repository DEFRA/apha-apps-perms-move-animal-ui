import { randomUUID } from 'node:crypto'
import {
  createSubmissionStub,
  removeSubmissionStub
} from '../helpers/testHelpers/submissionStub.js'
import { submitScottishSlaughterApplication } from '../helpers/testHelpers/submission.js'
import { getSlaughterDateFixture } from '../helpers/testHelpers/dates.js'
import slaughterDatePage from '../page-objects/destination/slaughterDatePage.js'

describe('@submission DSFAAP-3167/3168/3169 Scottish slaughter submission', () => {
  let correlation
  let stubId

  beforeEach('Create a local Case Management stub', async () => {
    correlation = `QA-TB24-${randomUUID()}`
    stubId = undefined
    stubId = await createSubmissionStub(correlation)
  })

  afterEach('Remove the test stub and captured request', async () => {
    if (stubId) await removeSubmissionStub(stubId, correlation)
  })

  it('Should submit TB24 and the selected same-slaughter-date answer to Case Management', async () => {
    const { keyFacts, sections } =
      await submitScottishSlaughterApplication(correlation)
    expect(keyFacts.additionalInformation.value).toBe(correlation)
    expect(keyFacts.country.value).toBe('Scotland')
    expect(keyFacts.movementDirection.value).toBe('off')
    expect(keyFacts.licenceType.value).toBe('TB24')

    const destination = sections.find(
      ({ sectionKey }) => sectionKey === 'destination'
    )
    const sameSlaughterDate = destination.questionAnswers.find(
      ({ questionKey }) => questionKey === 'sameSlaughterDate'
    )
    expect(sameSlaughterDate).toMatchObject({
      question: 'Is the movement date the same as the slaughter date?',
      answer: { value: 'yes', displayText: 'Yes' }
    })
  })

  it('Should submit the normalised slaughter date and formatted display text to Case Management', async () => {
    const fixture = getSlaughterDateFixture()
    const { sections } = await submitScottishSlaughterApplication(
      correlation,
      fixture.input
    )
    const destination = sections.find(
      ({ sectionKey }) => sectionKey === 'destination'
    )
    const slaughterDate = destination.questionAnswers.find(
      ({ questionKey }) => questionKey === 'slaughterDate'
    )
    expect(slaughterDate).toMatchObject({
      questionKey: 'slaughterDate',
      question: slaughterDatePage.pageHeading,
      answer: {
        type: 'date',
        value: fixture.value,
        displayText: fixture.displayText
      }
    })
  })
})
