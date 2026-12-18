import howManyAnimalsPage from '../../page-objects/destination/howManyAnimalsPage.js'
import reasonForMovementPage from '../../page-objects/destination/reasonForMovementPage.js'
import additionalInfoPage from '../../page-objects/destination/additionalInfoPage.js'
import signInPage from '../../page-objects/signInPage.js'
import { navigateToScottishAfuAnimalCount } from '../../helpers/testHelpers/destination.js'
import {
  loginAndSaveSession,
  restoreSession
} from '../../helpers/authSessionManager.js'

describe('How many animals page spec', () => {
  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Restore session and navigate to page', async () => {
    await restoreSession()
    await howManyAnimalsPage.navigateToPageAndVerifyTitle()
  })

  it('Should verify that page errors when nothing is entered', async () => {
    await howManyAnimalsPage.singleInputErrorTest(
      '',
      howManyAnimalsPage.noInputError
    )
  })

  it('Should verify that page errors when something other than a number is entered', async () => {
    await howManyAnimalsPage.singleInputErrorTest(
      'test',
      howManyAnimalsPage.invalidFormatError
    )
  })

  it('Should input correct input and continue without error', async () => {
    await howManyAnimalsPage.inputTextAndContinue('550', reasonForMovementPage)
  })
})

describe('DSFAAP-3203 Scottish TB-restricted farm to an AFU', () => {
  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  it('Should offer a standalone AFU and route the animal count directly to additional information', async () => {
    await restoreSession()
    await navigateToScottishAfuAnimalCount()
    await howManyAnimalsPage.inputTextAndContinue('1', additionalInfoPage)
    await additionalInfoPage.verifyPageHeadingAndTitle()
  })
})
