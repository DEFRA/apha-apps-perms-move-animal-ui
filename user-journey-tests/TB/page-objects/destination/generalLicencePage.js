import { verifyStaticPageTranslations } from '../../../shared/static-page-translations.js'
import { selectElement } from '../../helpers/page.js'
import { Page } from '../page.js'

const pageHeadingAndTitle = 'Check if you have a general licence'

class GeneralLicencePage extends Page {
  pagePath = 'destination/use-general-licence'
  pageHeading = pageHeadingAndTitle
  pageTitle = pageHeadingAndTitle

  get continueLink() {
    return $('a=Continue')
  }

  async verifyWelshAndEnglishTranslations() {
    await verifyStaticPageTranslations(this, {
      title: 'Cadarnhau a oes gennych chi drwydded gyffredinol',
      welsh: [
        'Dylech gael trwydded gyffredinol yn y pecyn gwybodaeth',
        'Mae’r drwydded hon yn caniatáu i chi symud anifeiliaid o fferm dan gyfyngiadau TB i’w lladd.',
        'Os nad oes gennych drwydded gyffredinol, gallwch fwrw ymlaen i wneud cais am un newydd.'
      ],
      english: [
        'You should have a general licence in the information pack sent to you',
        'This licence allows you to move animals from a TB restricted farm to slaughter.',
        'If you do not have a general licence, you can continue to apply for a new one.'
      ],
      links: [
        {
          selector: '[data-testid="app-page-body"] a',
          href: '/destination/any-additional-info',
          text: 'Bwrw ymlaen'
        }
      ]
    })
  }

  selectContinueLink() {
    return selectElement(this.continueLink)
  }
}

export default new GeneralLicencePage()
