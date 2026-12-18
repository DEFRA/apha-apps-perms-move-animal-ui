import { browser } from '@wdio/globals'
import originTypePage from '../../../page-objects/origin/originTypePage.js'
import toFromFarmPage from '../../../page-objects/origin/toFromFarmPage.js'
import scotlandPage from '../../../page-objects/origin/scotlandPage.js'
import { verifyRadioButtonNumber } from '../../../helpers/page.js'
import signInPage from '../../../page-objects/signInPage.js'
import {
  loginAndSaveSession,
  restoreSession
} from '../../../helpers/authSessionManager.js'

describe('origin type page test (off farm)', () => {
  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Restore session and navigate to origin type page', async () => {
    await originTypePage.open('/')
    await browser.deleteCookies('language')
    await restoreSession()
    await toFromFarmPage.navigateToPageAndVerifyTitle(false)
    await toFromFarmPage.selectOffFarmAndContinue(originTypePage)
    await originTypePage.verifyPageHeadingAndTitle()
  })

  afterEach('Clear the language preference', async () => {
    await browser.deleteCookies('language')
  })

  it('Should select the Welsh AFU option, verify its hint and restore English', async () => {
    await originTypePage.verifyWelshAndEnglishTranslations()
  })

  it('Should verify that the page errors when no option is selected', async () => {
    await verifyRadioButtonNumber(5)
    await originTypePage.originTypeErrorTest(1)
  })

  it('Should verify Welsh missing-selection errors and restore English', async () => {
    await originTypePage.verifyWelshAndEnglishErrorTranslations()
  })
})

describe('origin type page test (on farm)', () => {
  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Restore session, select on farm, and navigate', async () => {
    await restoreSession()
    await toFromFarmPage.navigateToPageAndVerifyTitle(false)
    await toFromFarmPage.selectOnFarmAndContinue(originTypePage)
    await originTypePage.verifyPageHeadingAndTitle()
  })

  it('Should verify that on farm options are loaded (if on farm was previously selected)', async () => {
    await verifyRadioButtonNumber(4)
  })

  it('Should route unrestricted farms and markets to the Scotland origin question', async () => {
    await originTypePage.selectUnrestrictedPremisesAndContinue(scotlandPage)
    await scotlandPage.verifyPageHeadingAndTitle()
  })
})
