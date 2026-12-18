import {
  selectElement,
  validateElementVisibleAndText,
  waitForPagePath
} from '../../helpers/page.js'
import { verifyWelshSummaryRow } from '../../helpers/testHelpers/checkAnswers.js'
import completeDestinationTask from '../../helpers/testHelpers/destination.js'
import completeOriginTaskAnswers from '../../helpers/testHelpers/movementOrigin.js'
import additionalInfoPage from '../../page-objects/destination/additionalInfoPage.js'
import contactTbRestrictedFarmExitPage from '../../page-objects/destination/contactTbRestrictedFarmExitPage.js'
import destinationAnswersPage from '../../page-objects/destination/destinationAnswersPage.js'
import destinationSelectionPage from '../../page-objects/destination/destinationSelectionPage.js'
import generalLicencePage from '../../page-objects/destination/generalLicencePage.js'
import ownBothOriginAndDestinationPage from '../../page-objects/destination/ownBothOriginAndDestinationPage.js'
import taskListPage from '../../page-objects/taskListPage.js'
import signInPage from '../../page-objects/signInPage.js'
import {
  loginAndSaveSession,
  restoreSession
} from '../../helpers/authSessionManager.js'

describe('Check your answers test - destination', () => {
  before('Sign in and complete origin task', async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Restore session and navigate to page', async () => {
    await restoreSession()
    await completeOriginTaskAnswers()
  })

  it('Should verify slaughter answer and change link', async () => {
    await completeDestinationTask('slaughter')
    await validateElementVisibleAndText(
      await destinationAnswersPage.getValue('destinationType'),
      'Slaughter'
    )

    await verifyWelshSummaryRow(
      destinationAnswersPage,
      'destinationType',
      'I ble mae’r anifeiliaid yn mynd?',
      'Lladd'
    )

    await selectElement(
      await destinationAnswersPage.getChangeLink('destinationType')
    )
    await expect(destinationSelectionPage.slaughterRadio).toBeSelected()

    await destinationSelectionPage.selectContinue()
    await generalLicencePage.selectContinueLink()
    await validateElementVisibleAndText(
      await destinationAnswersPage.getValue('destinationType'),
      'Slaughter'
    )
  })

  it('Should verify dedicated sale for TB answer and change link', async () => {
    await completeDestinationTask('dedicated')
    await validateElementVisibleAndText(
      await destinationAnswersPage.getValue('destinationType'),
      'Approved finishing units and TB sales at orange markets'
    )

    await selectElement(
      await destinationAnswersPage.getChangeLink('destinationType')
    )
    await expect(destinationSelectionPage.afuSaleRadio).toBeSelected()

    await destinationSelectionPage.selectContinue()
    await validateElementVisibleAndText(
      await destinationAnswersPage.getValue('destinationType'),
      'Approved finishing units and TB sales at orange markets'
    )
  })

  it('Should verify approved finishing unit answer and change link', async () => {
    await completeDestinationTask('approved')
    await validateElementVisibleAndText(
      await destinationAnswersPage.getValue('destinationType'),
      'Approved finishing units and TB sales at orange markets'
    )

    await selectElement(
      await destinationAnswersPage.getChangeLink('destinationType')
    )
    await expect(destinationSelectionPage.afuSaleRadio).toBeSelected()

    await destinationSelectionPage.selectContinue()
    await validateElementVisibleAndText(
      await destinationAnswersPage.getValue('destinationType'),
      'Approved finishing units and TB sales at orange markets'
    )
  })

  it('Should verify continue link', async () => {
    await completeDestinationTask('approved')
    await validateElementVisibleAndText(
      await destinationAnswersPage.getValue('destinationType'),
      'Approved finishing units and TB sales at orange markets'
    )

    await destinationAnswersPage.selectContinue()
    await waitForPagePath(taskListPage.pagePath)
  })

  it('Should save additional information below and at the 255-character limit through the change link', async () => {
    await completeDestinationTask('approved')

    for (const answer of ['a'.repeat(254), 'b'.repeat(255)]) {
      await selectElement(
        destinationAnswersPage.getChangeLink('additionalInfo')
      )
      await additionalInfoPage.inputTextAndContinue(
        answer,
        destinationAnswersPage
      )
      await expect(
        destinationAnswersPage.getValue('additionalInfo')
      ).toHaveText(answer)
    }
  })

  it('Should handle "Another destination" as an exit page & redirect users back to the preceding question', async () => {
    await completeDestinationTask('dedicated')
    await validateElementVisibleAndText(
      await destinationAnswersPage.getValue('destinationType'),
      'Approved finishing units and TB sales at orange markets'
    )

    await selectElement(
      await destinationAnswersPage.getChangeLink('destinationType')
    )
    await destinationSelectionPage.selectOtherDestinationAndContinue(
      ownBothOriginAndDestinationPage
    )
    await ownBothOriginAndDestinationPage.selectNoAndContinue(
      contactTbRestrictedFarmExitPage
    )
    await contactTbRestrictedFarmExitPage.selectBackLink()
    await waitForPagePath(ownBothOriginAndDestinationPage.pagePath)
  })
})
