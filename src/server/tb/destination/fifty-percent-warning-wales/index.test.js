import { describePageSnapshot } from '../../../common/test-helpers/snapshot-page.js'
import { destinationSummaryPage } from '../summary/index.js'
import { FiftyPercentWarningWalesPage } from './index.js'

const sectionKey = 'destination'
const heading = 'Reduction in TB compensation'
const urlKey = 'fifty-percent-warning-wales'
const view = 'tb/destination/fifty-percent-warning-wales/index'
const pageUrl = '/destination/fifty-percent-warning-wales'

const page = new FiftyPercentWarningWalesPage()

describe('FiftyPercentWarningWalesPage', () => {
  it('should have correct url path', () => {
    expect(page.urlPath).toBe(pageUrl)
  })

  it('should have the correct sectionKey', () => {
    expect(page.sectionKey).toBe(sectionKey)
  })

  it('should have the correct question', () => {
    expect(page.pageHeading).toBe(heading)
  })

  it('should have the correct questionKey', () => {
    expect(page.urlKey).toBe(urlKey)
  })

  it('should have the correct view', () => {
    expect(page.view).toBe(view)
  })

  it('should override redirects', () => {
    expect(page.overrideRedirects).toBe(true)
  })

  it('should know the next page is the summary page', () => {
    expect(page.nextPage().urlPath).toBe(destinationSummaryPage.urlPath)
  })

  it('should be able ot calculate the next page URL as a string for the template', async () => {
    expect((await page.viewProps()).continueUrl).toBe(
      destinationSummaryPage.urlPath
    )
  })
})

describePageSnapshot({
  describes: 'FiftyPercentWarningWalesPage',
  it: 'should render the expected content',
  pageUrl: page.urlPath
})

describePageSnapshot({
  describes: 'FiftyPercentWarningWalesPage.welsh',
  it: 'should render the expected content',
  pageUrl: `${page.urlPath}?lang=cy`
})
