import { Page } from '../page-objects/page.js'

const pageHeadingAndTitle = 'Cookies'

class CookiesPage extends Page {
  pagePath = '/cookies'
  pageHeading = pageHeadingAndTitle
  pageTitle = pageHeadingAndTitle

  async verifyWelshAndEnglishTranslations() {
    await super.verifyPolicyTranslations(
      () => this.getCookiesFooterLink(),
      'Cwcis',
      "Ffeiliau bach yw cwcis sydd wedi'u cadw",
      'Cookies are small files saved on your phone'
    )
  }
}

export default new CookiesPage()
