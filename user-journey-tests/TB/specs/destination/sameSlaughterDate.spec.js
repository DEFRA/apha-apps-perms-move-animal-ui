import { browser } from '@wdio/globals'
import {
  loginAndSaveSession,
  restoreSession
} from '../../helpers/authSessionManager.js'
import { getFutureDateParts } from '../../helpers/testHelpers/dates.js'
import { navigateToSameSlaughterDate } from '../../helpers/testHelpers/destination.js'
import { completeOriginTaskAnswersCustom } from '../../helpers/testHelpers/movementOrigin.js'
import { selectElement } from '../../helpers/page.js'
import additionalInfoPage from '../../page-objects/destination/additionalInfoPage.js'
import destinationAnswersPage from '../../page-objects/destination/destinationAnswersPage.js'
import sameSlaughterDatePage from '../../page-objects/destination/sameSlaughterDatePage.js'
import slaughterDatePage from '../../page-objects/destination/slaughterDatePage.js'
import signInPage from '../../page-objects/signInPage.js'

describe('DSFAAP-3168 same slaughter date question', () => {
  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach(
    'Restore session and complete the Scottish slaughter journey',
    async () => {
      await sameSlaughterDatePage.open('/')
      await browser.deleteCookies('language')
      await restoreSession()
      await completeOriginTaskAnswersCustom('66/345/6789')
      await navigateToSameSlaughterDate()
    }
  )

  it('Should display the question with three vertical radio options and Continue', async () => {
    await sameSlaughterDatePage.verifyQuestionLayout()
  })

  it('Should show missing-answer errors and focus Yes from the summary link', async () => {
    await sameSlaughterDatePage.sameSlaughterDateErrorTest()
  })

  it('Should route Yes to additional information and show it in Check Answers', async () => {
    await sameSlaughterDatePage.selectYesAndContinue(additionalInfoPage)
    await additionalInfoPage.inputTextAndContinue('', destinationAnswersPage)
    await destinationAnswersPage.verifySameSlaughterDateAnswer('Yes')
  })

  it('Should route I’m not sure to additional information and show it in Check Answers', async () => {
    await sameSlaughterDatePage.selectNotSureAndContinue(additionalInfoPage)
    await additionalInfoPage.inputTextAndContinue('', destinationAnswersPage)
    await destinationAnswersPage.verifySameSlaughterDateAnswer('I’m not sure')
  })

  it('Should collect a separate date for No and remove it from Check Answers when changed to I’m not sure', async () => {
    await sameSlaughterDatePage.selectNoAndContinue(slaughterDatePage)
    await slaughterDatePage.verifyPageHeadingAndTitle()
    await slaughterDatePage.enterDateAndContinue(
      getFutureDateParts(8),
      additionalInfoPage
    )
    await additionalInfoPage.inputTextAndContinue('', destinationAnswersPage)
    await destinationAnswersPage.verifySameSlaughterDateAnswer('No')
    await expect(
      destinationAnswersPage.getValue('slaughterDate')
    ).toBeDisplayed()

    await selectElement(
      destinationAnswersPage.getChangeLink('sameSlaughterDate')
    )
    await sameSlaughterDatePage.verifyPageHeadingAndTitle()
    await expect(sameSlaughterDatePage.noRadio).toBeSelected()
    await sameSlaughterDatePage.selectNotSureAndContinue(destinationAnswersPage)
    await destinationAnswersPage.verifySameSlaughterDateAnswer('I’m not sure')
    await expect(
      destinationAnswersPage.getChangeLink('slaughterDate')
    ).not.toExist()
  })
})
