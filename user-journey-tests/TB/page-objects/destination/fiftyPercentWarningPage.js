import { Page } from '../page.js'
import * as page from '../../helpers/page.js'
import { verifyStaticPageTranslations } from '../../../shared/static-page-translations.js'

const pageHeadingAndTitle = 'Reduction in TB compensation'

class FiftyPercentWarningPage extends Page {
  pagePath = '/destination/fifty-percent-warning'
  pageHeading = pageHeadingAndTitle
  pageTitle = pageHeadingAndTitle

  get getYourCattleTestedLink() {
    return $('a=GOV.UK Bovine TB guidance page')
  }

  async verifyAndContinue(nextPage) {
    await page.waitForPagePath(this.pagePath)
    await this.verifyPageHeadingAndTitle()
    await this.selectContinue()
    await page.waitForPagePath(nextPage.pagePath)
  }

  async verifyGetYourCattleTestedLink() {
    await page.selectLinkAndVerifyTitleInNewTab(
      this.getYourCattleTestedLink,
      'Bovine TB: get your cattle tested in England - GOV.UK'
    )
  }

  async verifyWelshAndEnglishTranslations() {
    await verifyStaticPageTranslations(this, {
      title: 'Gostyngiad mewn iawndal TB',
      welsh: ['gostyngiad o 50% mewn iawndal.'],
      english: ['will receive a 50% reduction in compensation.']
    })
  }
}

export default new FiftyPercentWarningPage()
