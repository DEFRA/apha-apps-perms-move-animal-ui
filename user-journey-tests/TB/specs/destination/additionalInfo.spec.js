import { loginAndSaveSession } from '../../helpers/authSessionManager.js'
import { waitForElement } from '../../helpers/page.js'
import additionalInfoPage from '../../page-objects/destination/additionalInfoPage.js'
import destinationSelectionPage from '../../page-objects/destination/destinationSelectionPage.js'
import fiftyPercentWarningPage from '../../page-objects/destination/fiftyPercentWarningPage.js'
import signInPage from '../../page-objects/signInPage.js'

describe('Additional info page test', () => {
  beforeEach('Log in and navigate to page', async () => {
    await loginAndSaveSession(signInPage)
    await additionalInfoPage.navigateToPageAndVerifyTitle()
  })

  it('Should accept blank additional information and show the warning before the missing destination question', async () => {
    await waitForElement(additionalInfoPage.additionInfoInput)
    await additionalInfoPage.selectContinue()
    await fiftyPercentWarningPage.verifyAndContinue(destinationSelectionPage)
  })
})
