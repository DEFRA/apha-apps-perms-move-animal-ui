import { SingleTextInputPage } from '../base-pages/singleTextInputPage.js'
import * as page from '../../helpers/page.js'

const pageId = 'additionalInfo'
const pageHeadingAndTitle = 'Enter any additional information (optional)'

class AdditionalInfoPage extends SingleTextInputPage {
  constructor() {
    super({ pageId })
  }

  pagePath = 'destination/any-additional-info'
  pageTitle = pageHeadingAndTitle
  pageHeading = pageHeadingAndTitle
  maxLengthError = 'Your answer must be no longer than 255 characters'

  get additionInfoInput() {
    return this.textInput()
  }

  async verifyWelshAndEnglishErrorTranslations() {
    await page.selectElement(this.getLanguageLink('cy'))
    await page.typeIntoElement(this.textInput(), 'a'.repeat(256))
    await this.selectContinue('Bwrw ymlaen')
    await this.verifyWelshErrorsAndRestoreEnglish(
      this.inputFieldError(),
      'Ni ddylai eich ateb fod yn hirach na 255 o nodau',
      this.maxLengthError
    )
  }
}

export default new AdditionalInfoPage()
