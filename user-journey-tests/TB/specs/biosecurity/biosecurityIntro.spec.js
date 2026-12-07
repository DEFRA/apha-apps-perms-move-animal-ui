import signInPage from '../../page-objects/signInPage.js'
import {
  loginAndSaveSession,
  restoreSession
} from '../../helpers/authSessionManager.js'
import biosecIntroPage from '../../page-objects/biosecurity/biosecIntroPage.js'
import { selectElement, waitForPagePath } from '../../helpers/page.js'
import keptSeparatelyPage from '../../page-objects/biosecurity/keptSeparatelyPage.js'

describe('Biosecurity intro page test', () => {
  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Restore session and navigate to page', async () => {
    await restoreSession()
    await biosecIntroPage.navigateToPageAndVerifyTitle()
  })

  it('Should verify the page dropdown', async () => {
    await biosecIntroPage.testDropdownFunctionality()
  })

  it('Should show the introduction and expanded guidance in Welsh', async () => {
    await biosecIntroPage.verifyWelshTranslation()
  })

  it('Should verify continue navigates you to correct page', async () => {
    await biosecIntroPage.selectContinue()
    await waitForPagePath(keptSeparatelyPage.pagePath)
  })

  it('Should keep Welsh selected when continuing to the next question', async () => {
    await selectElement(biosecIntroPage.getLanguageLink('cy'))
    await expect($('html')).toHaveAttribute('lang', 'cy')

    try {
      await selectElement($('button=Bwrw ymlaen'))
      await waitForPagePath(keptSeparatelyPage.pagePath)
      await expect($('html')).toHaveAttribute('lang', 'cy')
    } finally {
      await selectElement(keptSeparatelyPage.getLanguageLink('en'))
    }
  })
})
