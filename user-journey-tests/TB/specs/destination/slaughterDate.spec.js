import { browser } from '@wdio/globals'
import {
  loginAndSaveSession,
  restoreSession
} from '../../helpers/authSessionManager.js'
import {
  getFutureDateParts,
  getSlaughterDateFixture
} from '../../helpers/testHelpers/dates.js'
import { navigateToSameSlaughterDate } from '../../helpers/testHelpers/destination.js'
import { completeOriginTaskAnswersCustom } from '../../helpers/testHelpers/movementOrigin.js'
import { selectElement, waitForPagePath } from '../../helpers/page.js'
import additionalInfoPage from '../../page-objects/destination/additionalInfoPage.js'
import destinationAnswersPage from '../../page-objects/destination/destinationAnswersPage.js'
import sameSlaughterDatePage from '../../page-objects/destination/sameSlaughterDatePage.js'
import slaughterDatePage from '../../page-objects/destination/slaughterDatePage.js'
import signInPage from '../../page-objects/signInPage.js'

describe('DSFAAP-3169 slaughter date question', () => {
  let validDate

  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Restore session and navigate to page', async () => {
    await slaughterDatePage.open('/')
    await browser.deleteCookies('language')
    await restoreSession()
    await completeOriginTaskAnswersCustom('66/345/6789')
    await navigateToSameSlaughterDate()
    await sameSlaughterDatePage.selectNoAndContinue(slaughterDatePage)
    validDate = getSlaughterDateFixture().value
  })

  it('Should display the heading, hint, inline date fields and Continue', async () => {
    await slaughterDatePage.verifyQuestionLayout()
  })

  it('Should show a missing-date error and highlight all fields when blank', async () => {
    await slaughterDatePage.dateErrorTest(
      {},
      slaughterDatePage.noInputError,
      'day',
      ['day', 'month', 'year']
    )
  })

  it('Should show a day error when Day is missing', async () => {
    await slaughterDatePage.dateErrorTest(
      { ...validDate, day: '' },
      slaughterDatePage.noDayError
    )
  })

  it('Should show a month error when Month is missing', async () => {
    await slaughterDatePage.dateErrorTest(
      { ...validDate, month: '' },
      slaughterDatePage.noMonthError,
      'month'
    )
  })

  it('Should show a year error when Year is missing', async () => {
    await slaughterDatePage.dateErrorTest(
      { ...validDate, year: '' },
      slaughterDatePage.noYearError,
      'year'
    )
  })

  it('Should prioritise Day when Day and Month are missing', async () => {
    await slaughterDatePage.dateErrorTest(
      { year: validDate.year },
      slaughterDatePage.noDayError
    )
  })

  it('Should prioritise Month when Month and Year are missing', async () => {
    await slaughterDatePage.dateErrorTest(
      { day: validDate.day },
      slaughterDatePage.noMonthError,
      'month'
    )
  })

  it('Should reject an invalid day', async () => {
    await slaughterDatePage.dateErrorTest(
      { ...validDate, day: '32' },
      slaughterDatePage.invalidDateError
    )
  })

  it('Should reject an invalid month', async () => {
    await slaughterDatePage.dateErrorTest(
      { ...validDate, month: '13' },
      slaughterDatePage.monthFormatError,
      'month'
    )
  })

  it('Should reject a non-numeric year', async () => {
    await slaughterDatePage.dateErrorTest(
      { ...validDate, year: 'year' },
      slaughterDatePage.invalidDateError,
      'year'
    )
  })

  it('Should reject a year without four digits', async () => {
    await slaughterDatePage.dateErrorTest(
      { ...validDate, year: validDate.year.slice(-2) },
      slaughterDatePage.yearDigitError,
      'year'
    )
  })

  it('Should reject an impossible calendar date and highlight all fields', async () => {
    await slaughterDatePage.dateErrorTest(
      { day: '31', month: '4', year: validDate.year },
      slaughterDatePage.invalidDateError,
      'day',
      ['day', 'month', 'year']
    )
  })

  it('Should reject a past date and highlight all fields', async () => {
    await slaughterDatePage.dateErrorTest(
      getFutureDateParts(-7),
      slaughterDatePage.pastDateError,
      'day',
      ['day', 'month', 'year']
    )
  })

  it('Should normalise whitespace and leading zeros and display D Month YYYY in Check Answers', async () => {
    const fixture = getSlaughterDateFixture()
    await slaughterDatePage.enterDateAndContinue(
      fixture.input,
      additionalInfoPage
    )
    await additionalInfoPage.inputTextAndContinue('', destinationAnswersPage)
    await expect(
      destinationAnswersPage.getQuestion('slaughterDate')
    ).toHaveText(slaughterDatePage.pageHeading)
    await expect(destinationAnswersPage.getValue('slaughterDate')).toHaveText(
      fixture.displayText
    )

    await selectElement(destinationAnswersPage.getChangeLink('slaughterDate'))
    await waitForPagePath(slaughterDatePage.pagePath)
    await slaughterDatePage.verifyDateValues(fixture.value)
  })
})
