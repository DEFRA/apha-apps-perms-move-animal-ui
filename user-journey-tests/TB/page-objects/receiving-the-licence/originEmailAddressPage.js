/* eslint-disable lines-between-class-members */
import { SingleTextInputPage } from '../base-pages/singleTextInputPage.js'
import * as page from '../../helpers/page.js'

const pageId = 'originEmail'
const pageHeadingAndTitle = 'What is the email address for the origin premises?'
const invalidFormatError = 'Enter the email address in a valid format'
const noInputError = 'Enter the email address for the origin premises'

class OriginEmailAddressPage extends SingleTextInputPage {
  constructor() {
    super({ pageId, noInputError, invalidFormatError })
  }

  pageHeading = pageHeadingAndTitle
  pageTitle = pageHeadingAndTitle
  pagePath = 'receiving-the-licence/origin-email-address'

  async verifyWelshAndEnglishErrorTranslations() {
    await page.selectElement(this.getLanguageLink('cy'))
    await page.typeIntoElement(this.textInput(), 'invalid-email')
    await this.selectContinue('Bwrw ymlaen')
    await this.verifyWelshErrorsAndRestoreEnglish(
      this.inputFieldError(),
      'Nodwch y cyfeiriad e-bost mewn fformat dilys',
      this.invalidFormatError
    )
  }
}

export default new OriginEmailAddressPage()
