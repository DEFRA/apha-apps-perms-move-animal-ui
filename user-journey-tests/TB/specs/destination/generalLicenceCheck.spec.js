import { browser } from '@wdio/globals'
import { loginAndSaveSession } from '../../helpers/authSessionManager.js'
import { selectElement, waitForPagePath } from '../../helpers/page.js'
import additionalInfoPage from '../../page-objects/destination/additionalInfoPage.js'
import generalLicencePage from '../../page-objects/destination/generalLicencePage.js'
import signInPage from '../../page-objects/signInPage.js'

describe('General licence page test', () => {
  before('Log in', async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Clear the language preference and navigate to page', async () => {
    await generalLicencePage.open('/')
    await browser.deleteCookies('language')
    await generalLicencePage.navigateToPageAndVerifyTitle()
  })

  afterEach('Clear the language preference', async () => {
    await browser.deleteCookies('language')
  })

  it('Should translate the general licence guidance and Continue link', async () => {
    await generalLicencePage.verifyWelshAndEnglishTranslations()
  })

  it('Should continue to the additional information page', async () => {
    await selectElement(generalLicencePage.continueLink)
    await waitForPagePath(additionalInfoPage.pagePath)
  })
})
