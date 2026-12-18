import { browser } from '@wdio/globals'
import { restoreSession } from '../authSessionManager.js'
import { waitForPagePath } from '../page.js'
import {
  completeOriginTaskAnswersCustom,
  completeScottishOriginDetails,
  navigateToScotland
} from './movementOrigin.js'
import {
  completeScottishAfuDestination,
  completeScottishSlaughterDestination,
  completeTb15Destination
} from './destination.js'
import {
  completeFutureKeeperLicenceTask,
  completeLicenceTaskAnswersCustom
} from './receivingLicence.js'
import completeBiosecurityTask from './biosecurity.js'
import completeBiosecurityMapTask from './biosecurityMap.js'
import biosecurityAnswersPage from '../../page-objects/biosecurity/biosecurityAnswersPage.js'
import biosecurityMapAnswersPage from '../../page-objects/biosecurity-map/biosecurityMapAnswersPage.js'
import { getSubmissionPayload } from './submissionStub.js'
import destinationAnswersPage from '../../page-objects/destination/destinationAnswersPage.js'
import licenceAnswersPage from '../../page-objects/receiving-the-licence/licenceAnswersPage.js'
import taskListPage from '../../page-objects/taskListPage.js'
import finalAnswersPage from '../../page-objects/finalAnswersPage.js'
import submissionConfirmationPage from '../../page-objects/submissionConfirmationPage.js'

const applicantEmail = 'bruce.wayne@example.com'

const startSubmissionJourney = async () => {
  await destinationAnswersPage.open('/')
  await browser.deleteCookies('language')
  await restoreSession()
}

const reviewApplication = async () => {
  await waitForPagePath(taskListPage.pagePath)
  await taskListPage.selectReview()
  await waitForPagePath(finalAnswersPage.pagePath)
  await finalAnswersPage.verifyPageHeadingAndTitle()
}

export const submitApplication = async (correlation) => {
  await finalAnswersPage.selectADeclarationAndContinue()
  await waitForPagePath(submissionConfirmationPage.pagePath)

  const payload = await getSubmissionPayload(correlation)
  expect(payload.keyFacts.additionalInformation.value).toBe(correlation)
  return payload
}

export const reviewTb15Application = async (correlation) => {
  await startSubmissionJourney()
  await navigateToScotland()
  await completeScottishOriginDetails()
  await completeTb15Destination(correlation)
  await destinationAnswersPage.selectContinue()
  await completeFutureKeeperLicenceTask(applicantEmail)
  await licenceAnswersPage.selectContinue()
  await completeBiosecurityTask('no')
  await biosecurityAnswersPage.selectContinue()
  await completeBiosecurityMapTask()
  await biosecurityMapAnswersPage.selectContinue()
  await reviewApplication()
}

const submitOffFarmApplication = async (correlation) => {
  await destinationAnswersPage.selectContinue()
  await completeLicenceTaskAnswersCustom(applicantEmail, 'Bruce', 'Wayne')
  await licenceAnswersPage.selectContinue()
  await reviewApplication()
  return submitApplication(correlation)
}

export const submitScottishAfuApplication = async (correlation) => {
  await startSubmissionJourney()
  await completeScottishAfuDestination(correlation)
  return submitOffFarmApplication(correlation)
}

export const submitScottishSlaughterApplication = async (
  correlation,
  slaughterDate
) => {
  await startSubmissionJourney()
  await completeOriginTaskAnswersCustom('66/345/6789')
  await completeScottishSlaughterDestination(correlation, slaughterDate)
  return submitOffFarmApplication(correlation)
}
