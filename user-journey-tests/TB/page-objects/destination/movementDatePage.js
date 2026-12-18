import { DateBasePage } from '../../../base-pages/dateBasePage.js'

const pageHeadingAndTitle =
  'What date will the animals move off the farm or premises?'

class MovementDatePage extends DateBasePage {
  constructor() {
    super({ pageId: 'date' })
  }

  pagePath = 'destination/date-of-movement'
  pageTitle = pageHeadingAndTitle
  pageHeading = pageHeadingAndTitle
}

export default new MovementDatePage()
