import { Page } from '../page.js'

const pageHeadingAndTitle = 'Is the movement origin in Scotland?'

class ScotlandPage extends Page {
  pagePath = 'origin/scotland'
  pageHeading = pageHeadingAndTitle
  pageTitle = pageHeadingAndTitle
}

export default new ScotlandPage()
