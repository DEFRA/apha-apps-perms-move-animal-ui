import { browser } from '@wdio/globals'
import {
  loginAndSaveSession,
  restoreSession
} from '../../helpers/authSessionManager.js'
import additionalInfoPage from '../../page-objects/destination/additionalInfoPage.js'
import destinationSelectionPage from '../../page-objects/destination/destinationSelectionPage.js'
import signInPage from '../../page-objects/signInPage.js'

describe('Additional info page test', () => {
  before('Log in', async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Restore session and navigate to page', async () => {
    await additionalInfoPage.open('/')
    await browser.deleteCookies('language')
    await restoreSession()
    await additionalInfoPage.navigateToPageAndVerifyTitle()
  })

  afterEach('Clear the language preference', async () => {
    await browser.deleteCookies('language')
  })

  it('Should input no text and verify next page', async () => {
    await additionalInfoPage.inputTextAndContinue('', destinationSelectionPage)
  })

  it('Should show an error when the 255-character limit is exceeded', async () => {
    await additionalInfoPage.singleInputErrorTest(
      'a'.repeat(256),
      additionalInfoPage.maxLengthError
    )
  })

  it('Should verify Welsh length-limit errors and restore English', async () => {
    await additionalInfoPage.verifyWelshAndEnglishErrorTranslations()
  })
})
