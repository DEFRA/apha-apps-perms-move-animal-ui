/* eslint-disable lines-between-class-members */
import { verifyStaticPageTranslations } from '../../../shared/static-page-translations.js'
import { Page } from '../page.js'

const pageHeadingAndTitle = 'Your application might be unsuccessful'

class IdentificationWarningPage extends Page {
  pagePath = 'identification/warning'
  pageTitle = pageHeadingAndTitle
  pageHeading = pageHeadingAndTitle

  async verifyWelshAndEnglishTranslations() {
    await verifyStaticPageTranslations(this, {
      title: 'Efallai na fydd eich cais yn llwyddiannus',
      welsh: [
        'Mae’n bosibl y bydd y llo yn 42 diwrnod oed neu’n hŷn tra byddwn yn adolygu eich cais.',
        'Rhaid profi lloi 42 diwrnod oed neu hŷn am TB er mwyn cael trwydded.',
        'Bwrw ymlaen'
      ],
      english: [
        'There’s a possibility the calf will be 42 days old or older while we review your application.',
        'Calves 42 days old or older must be tested for TB for a licence to be granted.'
      ]
    })
  }
}

export default new IdentificationWarningPage()
