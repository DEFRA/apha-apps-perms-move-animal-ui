import { describePageSnapshot } from '~/src/server/common/test-helpers/snapshot-page.js'
import { earTagsCalvesPage } from '../ear-tags-calves/index.js'
import { IdentificationWarningPage } from './index.js'

const pageUrl = '/identification/warning'

describe('IdentificationWarningPage', () => {
  let page

  beforeEach(() => {
    page = new IdentificationWarningPage()
  })

  it('should have the correct page title', () => {
    expect(page.pageTitle).toBe('Your application might be unsuccessful')
  })

  it('should have the correct section key', () => {
    expect(page.sectionKey).toBe('identification')
  })

  it('should have the correct URL path', () => {
    expect(page.urlPath).toBe(pageUrl)
  })

  it('should override redirects', () => {
    expect(page.overrideRedirects).toBe(true)
  })

  it('should have the correct view', () => {
    expect(page.view).toBe('tb/identification/warning/index')
  })

  it('should return the correct next page', () => {
    expect(page.nextPage()).toBe(earTagsCalvesPage)
  })

  it('should be able ot calculate the next page URL as a string for the template', async () => {
    expect((await page.viewProps()).continueUrl).toBe(earTagsCalvesPage.urlPath)
  })

  describePageSnapshot({
    describes: 'content',
    it: 'should render expected response and content',
    pageUrl
  })

  describePageSnapshot({
    describes: 'content.welsh',
    it: 'should render expected response and content',
    pageUrl: `${pageUrl}?lang=cy`
  })
})
