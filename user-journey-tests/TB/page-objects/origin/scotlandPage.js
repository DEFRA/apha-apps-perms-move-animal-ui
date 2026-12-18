import { RadioButtonBasePage } from '../base-pages/radioButtonBasePage.js'
import {
  validateElementVisibleAndText,
  verifyRadioButtonNumber
} from '../../helpers/page.js'

const pageHeadingAndTitle = 'Is the movement origin in Scotland?'

class ScotlandPage extends RadioButtonBasePage {
  constructor() {
    super({
      pageId: 'scotland',
      valueArray: ['yes', 'no'],
      noInputError: 'Select if the movement origin is in Scotland'
    })
  }

  pagePath = 'origin/scotland'
  pageHeading = pageHeadingAndTitle
  pageTitle = pageHeadingAndTitle

  async verifyQuestionLayout() {
    await this.verifyPageHeadingAndTitle()
    await verifyRadioButtonNumber(2)
    await expect($('.govuk-radios')).toHaveElementClass('govuk-radios--inline')
    await validateElementVisibleAndText(
      this.yesRadio.parentElement().$('label'),
      'Yes'
    )
    await validateElementVisibleAndText(
      this.noRadio.parentElement().$('label'),
      'No'
    )
  }

  async selectYesAndContinue(nextPage) {
    await super.selectRadioAndContinue('yes', nextPage)
  }

  async selectNoAndContinue(nextPage) {
    await super.selectRadioAndContinue('no', nextPage)
  }
}

export default new ScotlandPage()
