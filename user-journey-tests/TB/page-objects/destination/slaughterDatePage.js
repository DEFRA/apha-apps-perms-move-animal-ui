import { DateBasePage } from '../../../base-pages/dateBasePage.js'
import { waitForPagePath } from '../../helpers/page.js'

const pageHeadingAndTitle = 'What date will the animals be slaughtered?'

class SlaughterDatePage extends DateBasePage {
  constructor() {
    super({
      pageId: 'date',
      errors: {
        noInputError: 'Enter the date for slaughter',
        noDayError: 'Slaughter date must include a day',
        noMonthError: 'Slaughter date must include a month',
        noYearError: 'Slaughter date must include a year'
      }
    })
  }

  pagePath = 'destination/date-of-slaughter'
  pageTitle = pageHeadingAndTitle
  pageHeading = pageHeadingAndTitle

  invalidDateError = 'Slaughter date must be a real date'
  monthFormatError = 'Month of slaughter must be a number between 1 and 12'
  yearDigitError = 'Year must include 4 numbers'
  pastDateError = 'Slaughter date must be in the future'

  get dateHint() {
    return $('#date-hint')
  }

  get dateLabels() {
    return $$('#date label')
  }

  async verifyQuestionLayout() {
    await expect(browser).toHaveTitle(this.pageTitle)
    await expect(this.getPageHeading()).toHaveText(this.pageHeading)
    await expect(this.dateHint).toHaveText('For example, 7 10 2025')
    await expect(this.dateLabels[0]).toHaveText('Day')
    await expect(this.dateLabels[1]).toHaveText('Month')
    await expect(this.dateLabels[2]).toHaveText('Year')
    await expect(this.getDayInput()).toBeDisplayed()
    await expect(this.getMonthInput()).toBeDisplayed()
    await expect(this.getYearInput()).toBeDisplayed()

    const day = await this.getDayInput().getLocation()
    const month = await this.getMonthInput().getLocation()
    const year = await this.getYearInput().getLocation()
    expect(month.x).toBeGreaterThan(day.x)
    expect(year.x).toBeGreaterThan(month.x)
    expect(month.y).toBe(day.y)
    expect(year.y).toBe(day.y)
    await expect(this.getContinueButton()).toBeDisplayed()
  }

  async dateErrorTest(
    parts,
    errorMessage,
    focus = 'day',
    highlightedFields = [focus]
  ) {
    await super.dateErrorTest(parts, errorMessage, focus)
    await waitForPagePath(this.pagePath)
    await expect(browser).toHaveTitle(`Error: ${this.pageTitle}`)
    await expect(this.errorLink(`date-${focus}`)).toHaveText(errorMessage)

    expect(await $$('#date .govuk-input--error').length).toBe(
      highlightedFields.length
    )
    for (const field of highlightedFields) {
      await expect(this.getInputField(`date-${field}`)).toHaveElementClass(
        'govuk-input--error'
      )
    }
  }

  async verifyDateValues({ day, month, year }) {
    await expect(this.getDayInput()).toHaveValue(day)
    await expect(this.getMonthInput()).toHaveValue(month)
    await expect(this.getYearInput()).toHaveValue(year)
  }
}

export default new SlaughterDatePage()
