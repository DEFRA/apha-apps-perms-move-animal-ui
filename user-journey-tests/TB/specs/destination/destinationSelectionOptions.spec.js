import destinationSelectionPage from '../../page-objects/destination/destinationSelectionPage.js'
import destinationCPHPage from '../../page-objects/destination/destinationCPHPage.js'
import { destinationVariants } from '../../helpers/testHelpers/movementOrigin.js'
import { navigateToRestrictedFarmDestinations } from '../../helpers/testHelpers/destination.js'
import { englishCph } from '../../helpers/constants.js'
import { verifyRadioButtonNumber, waitForElement } from '../../helpers/page.js'
import generalLicencePage from '../../page-objects/destination/generalLicencePage.js'
import signInPage from '../../page-objects/signInPage.js'
import {
  loginAndSaveSession,
  restoreSession
} from '../../helpers/authSessionManager.js'
import serviceUnavailablePage from '../../page-objects/destination/serviceUnavailablePage.js'
import otherDestinationTypePage from '../../page-objects/destination/otherDestinationTypePage.js'
import additionalInfoPage from '../../page-objects/destination/additionalInfoPage.js'

describe('Destination selection options test', () => {
  before(async () => {
    await loginAndSaveSession(signInPage)
  })

  beforeEach('Restore session', async () => {
    await restoreSession()
  })

  it('Should verify options when On the farm and AFU IS NOT option selected', async () => {
    await destinationVariants(true, false)
    await destinationSelectionPage.navigateToPageAndVerifyTitle()
    await verifyRadioButtonNumber(3)
    await destinationSelectionPage.selectTbRestrictedFarm(destinationCPHPage)
  })

  it('Should verify other selection when On the farm and AFU IS NOT option selected', async () => {
    await destinationVariants(true, false)
    await destinationSelectionPage.navigateToPageAndVerifyTitle()
    await destinationSelectionPage.selectOtherDestinationAndContinue(
      otherDestinationTypePage
    )
  })

  it('Should verify options when On the farm and AFU IS selected', async () => {
    await destinationVariants(true, true)
    await destinationSelectionPage.navigateToPageAndVerifyTitle()
    await verifyRadioButtonNumber(2)
    await destinationSelectionPage.selectAfuSaleAndContinue(destinationCPHPage)
  })

  it('Should retain the combined AFU and orange market option for English TB-restricted farms', async () => {
    await navigateToRestrictedFarmDestinations(englishCph)
    await verifyRadioButtonNumber(5)
    await destinationSelectionPage.verifyEnglishAfuOption()
    await destinationSelectionPage.selectAfuSaleAndContinue(additionalInfoPage)
  })

  it('Should verify options when Off the farm and AFU IS NOT selected', async () => {
    await destinationVariants(false, false)
    await destinationSelectionPage.navigateToPageAndVerifyTitle()
    await destinationSelectionPage.selectTBIsolationUnitAndContunue(
      serviceUnavailablePage
    )
    await waitForElement(serviceUnavailablePage.govUkMailLink)
    await serviceUnavailablePage.verifyWelshAndEnglishTranslations(false)
  })

  it('Should show existing licence guidance when moving off an AFU to slaughter', async () => {
    await destinationVariants(false, true)
    await destinationSelectionPage.navigateToPageAndVerifyTitle()
    await verifyRadioButtonNumber(3)
    await destinationSelectionPage.selectSlaughterRadioAndContinue(
      serviceUnavailablePage
    )
    await waitForElement(serviceUnavailablePage.govUkMailLink)
    await serviceUnavailablePage.verifyWelshAndEnglishTranslations(true)
  })

  it.skip('Should verify iso unit selection when Off the farm generates 2 options', async () => {
    await destinationVariants(false, false, true)
    await destinationSelectionPage.navigateToPageAndVerifyTitle()
    await verifyRadioButtonNumber(2)
    await destinationSelectionPage.selectSlaughterRadioAndContinue(
      generalLicencePage
    )
  })
})
