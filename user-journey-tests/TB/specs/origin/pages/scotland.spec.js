import {
  loginAndSaveSession,
  restoreSession
} from '../../../helpers/authSessionManager.js'
import { waitForPagePath } from '../../../helpers/page.js'
import { verifyScotlandAnswer } from '../../../helpers/testHelpers/checkAnswers.js'
import {
  completeScottishOriginDetails,
  navigateToScotland
} from '../../../helpers/testHelpers/movementOrigin.js'
import checkAnswersPage from '../../../page-objects/origin/checkAnswersPage.js'
import fiftyPercentWarningPage from '../../../page-objects/origin/fiftyPercentWarningPage.js'
import scotlandPage from '../../../page-objects/origin/scotlandPage.js'
import signInPage from '../../../page-objects/signInPage.js'

describe('DSFAAP-3202 on-farm movements from unrestricted farms and markets', () => {
  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Navigate to the Scotland question', async () => {
    await restoreSession()
    await navigateToScotland()
  })

  it('Should display inline Yes and No options and focus Yes from the missing-answer error', async () => {
    await scotlandPage.verifyQuestionLayout()
    await scotlandPage.radioErrorTest()
  })

  it('Should ask for the origin CPH and address and show Yes on Check Answers', async () => {
    await completeScottishOriginDetails()
    await verifyScotlandAnswer(checkAnswersPage, 'Yes')
  })

  it('Should show the compensation warning after No, then Check Answers without an origin CPH', async () => {
    await scotlandPage.selectNoAndContinue(fiftyPercentWarningPage)
    await fiftyPercentWarningPage.verifyPageHeadingAndTitle()
    await fiftyPercentWarningPage.selectContinue()
    await waitForPagePath(checkAnswersPage.pagePath)
    await verifyScotlandAnswer(checkAnswersPage, 'No')
    await expect(checkAnswersPage.getChangeLink('parishNumber')).not.toExist()
  })
})
