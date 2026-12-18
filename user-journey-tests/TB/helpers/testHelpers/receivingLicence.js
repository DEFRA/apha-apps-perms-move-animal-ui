import emailPage from '../../page-objects/receiving-the-licence/emailPage.js'
import licenceAnswersPage from '../../page-objects/receiving-the-licence/licenceAnswersPage.js'
import ownerNamePage from '../../page-objects/receiving-the-licence/ownerNamePage.js'
import futureOwnerPage from '../../page-objects/receiving-the-licence/futureOwnerPage.js'
import yourNamePage from '../../page-objects/receiving-the-licence/yourNamePage.js'
import originEmailAddressPage from '../../page-objects/receiving-the-licence/originEmailAddressPage.js'
import destinationEmailAddressPage from '../../page-objects/receiving-the-licence/destinationEmailAddressPage.js'
import taskListPage from '../../page-objects/taskListPage.js'

import { validateElementVisibleAndText } from '../page.js'
import { navigateToTaskList } from './taskListNav.js'

// Default data
const defaultEmail = 'eoin.corr@esynergy.co.uk'
const defaultFirstName = 'Bruce'
const defaultLastName = 'Wayne'
const defaultYourFirstName = 'Clark'
const defaultYourLastName = 'Kent'
const defaultOriginEmail = 'origin@esynergy.co.uk'
const defaultDestinationEmail = 'eoin.corr@esynergy.co.uk'

// Helper function to complete the origin task
const completeLicenceTask = async ({
  email = defaultEmail,
  firstName = defaultFirstName,
  lastName = defaultLastName,
  yourFirstName = defaultYourFirstName,
  yourLastName = defaultYourLastName,
  originEmail = defaultOriginEmail,
  destinationEmail = defaultDestinationEmail,
  keeperPage = ownerNamePage,
  on = false
} = {}) => {
  await navigateToTaskList()
  await taskListPage.selectReceiveTheLicence(keeperPage)

  // When on-farm with TB restricted origin and destination, the flow includes yourNamePage, originEmailAddressPage, and destinationEmailAddressPage
  if (on) {
    await ownerNamePage.inputTextAndContinue(firstName, lastName, yourNamePage)
    await yourNamePage.inputTextAndContinue(
      yourFirstName,
      yourLastName,
      originEmailAddressPage
    )
    await originEmailAddressPage.inputTextAndContinue(
      originEmail,
      destinationEmailAddressPage
    )
    await destinationEmailAddressPage.inputTextAndContinue(
      destinationEmail,
      licenceAnswersPage
    )
  } else {
    await keeperPage.inputTextAndContinue(firstName, lastName, emailPage)
    await emailPage.inputTextAndContinue(email, licenceAnswersPage)
  }

  await licenceAnswersPage.verifyPageHeadingAndTitle()

  // For TB-restricted flow (on=true), check destinationEmail; otherwise check email
  if (on) {
    await validateElementVisibleAndText(
      licenceAnswersPage.getValue('destinationEmail'),
      destinationEmail
    )
  } else {
    await validateElementVisibleAndText(
      licenceAnswersPage.getValue('email'),
      email
    )
  }
}

// Predefined task completion function
export const completeLicenceTaskAnswers = async (on = false) => {
  await completeLicenceTask({ on }) // Uses default values
}

export const completeFutureKeeperLicenceTask = async (email) => {
  await completeLicenceTask({ email, keeperPage: futureOwnerPage })
}

// Customizable task completion function
export const completeLicenceTaskAnswersCustom = async (
  email,
  firstName,
  lastName,
  on = false
) => {
  await completeLicenceTask({ email, firstName, lastName, on })
}

export default completeLicenceTaskAnswers
