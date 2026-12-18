import { browser } from '@wdio/globals'
import {
  loginAndSaveSession,
  restoreSession
} from '../../helpers/authSessionManager.js'
import {
  completeOriginTaskAnswers,
  completeOriginTaskAnswersCustom
} from '../../helpers/testHelpers/movementOrigin.js'
import { completeScottishSlaughterDestination } from '../../helpers/testHelpers/destination.js'
import { navigateToTaskList } from '../../helpers/testHelpers/taskListNav.js'
import destinationSelectionPage from '../../page-objects/destination/destinationSelectionPage.js'
import generalLicencePage from '../../page-objects/destination/generalLicencePage.js'
import signInPage from '../../page-objects/signInPage.js'
import taskListPage from '../../page-objects/taskListPage.js'

describe('DSFAAP-3167 slaughter routing with Scotland enabled', () => {
  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Restore session and language', async () => {
    await destinationSelectionPage.open('/')
    await browser.deleteCookies('language')
    await restoreSession()
  })

  it('Should collect the slaughter details for a Scottish TB-restricted origin', async () => {
    await completeOriginTaskAnswersCustom('66/345/6789')
    await completeScottishSlaughterDestination()
  })

  it('Should retain general-licence guidance for an English TB-restricted origin', async () => {
    await completeOriginTaskAnswers()
    await navigateToTaskList()
    await taskListPage.selectMovementDestination(destinationSelectionPage)
    await destinationSelectionPage.selectSlaughterRadioAndContinue(
      generalLicencePage
    )
    await generalLicencePage.verifyPageHeadingAndTitle()
  })
})
