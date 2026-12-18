import { AnswersBasePage } from '../base-pages/answersBasePage.js'

const pageHeadingAndTitle =
  'Check your answers before you continue your application'

class DestinationAnswersPage extends AnswersBasePage {
  pagePath = 'destination/check-answers'
  pageHeading = pageHeadingAndTitle
  pageTitle = pageHeadingAndTitle

  changeLinks = {
    destinationType: '[data-testid="destinationType-change-link"]',
    parishNumber: '[data-testid="destinationFarmCph-change-link"]',
    address: '[data-testid="destinationFarmAddress-change-link"]',
    maxAnimals: '[data-testid="howManyAnimals-change-link"]',
    reason: '[data-testid="reasonForMovement-change-link"]',
    restockAnimals: '[data-testid="restockAnimals-change-link"]',
    restockReasons: '[data-testid="restockReasons-change-link"]',
    restockAdditionalInfo: '[data-testid="restockAdditionalInfo-change-link"]',
    sameSlaughterDate: '[data-testid="sameSlaughterDate-change-link"]',
    slaughterDate: '[data-testid="slaughterDate-change-link"]',
    additionalInfo: '[data-testid="additionalInfo-change-link"]'
  }

  async verifySameSlaughterDateAnswer(answer) {
    await expect(this.getQuestion('sameSlaughterDate')).toHaveText(
      'Is the movement date the same as the slaughter date?'
    )
    await expect(this.getValue('sameSlaughterDate')).toHaveText(answer)
  }
}

export default new DestinationAnswersPage()
