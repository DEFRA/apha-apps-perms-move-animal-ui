import { browser } from '@wdio/globals'
import { restoreSession } from '../authSessionManager.js'
import { waitForPagePath } from '../page.js'
import { completeOriginTaskAnswersCustom } from './movementOrigin.js'
import { completeScottishSlaughterDestination } from './destination.js'
import { completeLicenceTaskAnswersCustom } from './receivingLicence.js'
import { getSubmissionPayload } from './submissionStub.js'
import destinationAnswersPage from '../../page-objects/destination/destinationAnswersPage.js'
import licenceAnswersPage from '../../page-objects/receiving-the-licence/licenceAnswersPage.js'
import taskListPage from '../../page-objects/taskListPage.js'
import finalAnswersPage from '../../page-objects/finalAnswersPage.js'
import submissionConfirmationPage from '../../page-objects/submissionConfirmationPage.js'

export const submitScottishSlaughterApplication = async (
  correlation,
  slaughterDate
) => {
  await destinationAnswersPage.open('/')
  await browser.deleteCookies('language')
  await restoreSession()

  await completeOriginTaskAnswersCustom('66/345/6789')
  await completeScottishSlaughterDestination(correlation, slaughterDate)
  await destinationAnswersPage.selectContinue()
  await completeLicenceTaskAnswersCustom(
    'bruce.wayne@example.com',
    'Bruce',
    'Wayne'
  )
  await licenceAnswersPage.selectContinue()
  await taskListPage.selectReview()
  await finalAnswersPage.verifyPageHeadingAndTitle()
  await finalAnswersPage.selectADeclarationAndContinue()
  await waitForPagePath(submissionConfirmationPage.pagePath)

  const payload = await getSubmissionPayload(correlation)
  expect(payload.keyFacts.additionalInformation.value).toBe(correlation)
  return payload
}
