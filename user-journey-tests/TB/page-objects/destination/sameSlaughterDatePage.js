import { RadioButtonBasePage } from '../base-pages/radioButtonBasePage.js'
import { verifyRadioButtonNumber, waitForPagePath } from '../../helpers/page.js'

const pageHeadingAndTitle =
  'Is the movement date the same as the slaughter date?'

class SameSlaughterDatePage extends RadioButtonBasePage {
  constructor() {
    super({
      pageId: 'sameSlaughterDate',
      valueArray: ['yes', 'no', 'notSure'],
      noInputError:
        'Select if the movement date is the same as the slaughter date'
    })
  }

  pagePath = 'destination/same-slaughter-date'
  pageTitle = pageHeadingAndTitle
  pageHeading = pageHeadingAndTitle

  async verifyQuestionLayout() {
    await expect(browser).toHaveTitle(this.pageTitle)
    await expect(this.getPageHeading()).toHaveText(this.pageHeading)
    await verifyRadioButtonNumber(3)

    let previousY = -Infinity
    for (const [index, label] of ['Yes', 'No', 'I’m not sure'].entries()) {
      const radio = this[`${this.valueArray[index]}Radio`]
      const item = radio.parentElement()
      await expect(item).toBeDisplayed()
      await expect(item.$('label')).toHaveText(label)
      const y = await item.getLocation('y')
      expect(y).toBeGreaterThan(previousY)
      previousY = y
    }
    await expect(this.getContinueButton()).toBeDisplayed()
  }

  async sameSlaughterDateErrorTest() {
    await super.radioErrorTest()
    await waitForPagePath(this.pagePath)
    await expect(browser).toHaveTitle(`Error: ${this.pageTitle}`)
    await expect(this.summaryErrorLink()).toHaveText(this.noInputError)
  }

  async selectYesAndContinue(nextPage) {
    await super.selectRadioAndContinue('yes', nextPage)
  }

  async selectNoAndContinue(nextPage) {
    await super.selectRadioAndContinue('no', nextPage)
  }

  async selectNotSureAndContinue(nextPage) {
    await super.selectRadioAndContinue('notSure', nextPage)
  }
}

export default new SameSlaughterDatePage()
