import finalAnswersPage from '../page-objects/finalAnswersPage.js'
import submissionConfirmationPage from '../page-objects/submissionConfirmationPage.js'
import taskListPage from '../page-objects/taskListPage.js'
import { completeApplicationOnFarm } from '../helpers/testHelpers/finalAnswers.js'
import signInPage from '../page-objects/signInPage.js'
import { loginAndSaveSession } from '../helpers/authSessionManager.js'
import {
  selectLinkAndVerifyTitle,
  validateElementVisibleAndText,
  validateHrefOfElement
} from '../helpers/page.js'

describe('Check your final answers test', () => {
  before('Navigate to check answers page', async () => {
    await loginAndSaveSession(signInPage)

    await completeApplicationOnFarm({
      licence: {
        firstNameDefault: 'firstName',
        lastNameDefault: 'lastName',
        emailDefault: 'eoin.corr@esynergy.co.uk'
      }
    })
  })

  it('shows the final review and declaration in Welsh', async () => {
    const welshHeading = 'Gwiriwch eich atebion cyn i chi anfon eich cais'
    await selectLinkAndVerifyTitle(
      finalAnswersPage.getLanguageLink('cy'),
      welshHeading
    )

    try {
      await validateElementVisibleAndText(
        finalAnswersPage.getPageHeading(),
        welshHeading
      )
      await expect($('h2=Cyrchfan y symudiad')).toBeDisplayed()
      await validateElementVisibleAndText(
        finalAnswersPage.getQuestion('reason'),
        'Beth yw’r rheswm dros symud?'
      )
      await validateElementVisibleAndText(
        finalAnswersPage.getValue('reason'),
        'Ailstocio arferol'
      )
      const animalQuestion =
        'Pa fathau o anifeiliaid ydych chi’n eu hailstocio?'
      await validateElementVisibleAndText(
        finalAnswersPage.getQuestion('restockAnimals'),
        animalQuestion
      )
      await validateElementVisibleAndText(
        finalAnswersPage.getValue('restockAnimals'),
        'Gwartheg'
      )
      const changeLink = finalAnswersPage.getChangeLink('restockAnimals')
      await validateElementVisibleAndText(changeLink, 'Newid')
      await validateHrefOfElement(
        changeLink,
        '/destination/restocking-additional-info-animal-type?returnUrl=/tb/submit/check-answers'
      )
      expect(
        (
          await changeLink
            .$('.govuk-visually-hidden')
            .getProperty('textContent')
        ).trim()
      ).toBe(animalQuestion)

      await validateElementVisibleAndText(
        $('main legend'),
        'Cyn i chi gyflwyno eich cais, rhaid i chi roi tic yn un o’r blychau datganiad.'
      )
      await validateElementVisibleAndText(
        $('label[for="confirmation"]'),
        'Mae manylion fy fferm neu fy safle yn gywir hyd eithaf fy ngwybodaeth'
      )
      await validateElementVisibleAndText(
        $('label[for="confirmation-3"]'),
        'Rwy’n cyflwyno ar ran rhywun arall ac yn cadarnhau bod y manylion a roddwyd yn gywir hyd eithaf fy ngwybodaeth'
      )
      await validateElementVisibleAndText(
        $('.govuk-checkboxes__divider'),
        'neu'
      )
    } finally {
      await selectLinkAndVerifyTitle(
        finalAnswersPage.getLanguageLink('en'),
        finalAnswersPage.pageTitle
      )
    }
  })

  it('Should verify the back link is history -1', async () => {
    await taskListPage.navigateToPageAndVerifyTitle()
    await taskListPage.selectReview()
    await finalAnswersPage.verifyPageHeadingAndTitle()
    await finalAnswersPage.selectBackLink()

    await taskListPage.movementOriginLink.isDisplayed()
  })

  it('should error on submission if checkbox is not selected', async () => {
    await finalAnswersPage.navigateToPageAndVerifyTitle()
    await finalAnswersPage.submissionErrorTest()
  })

  it('should be able to successfully submit', async () => {
    await finalAnswersPage.navigateToPageAndVerifyTitle()
    await finalAnswersPage.selectADeclarationAndContinue()
    await submissionConfirmationPage.verifyPageHeadingAndTitle()
  })
})
