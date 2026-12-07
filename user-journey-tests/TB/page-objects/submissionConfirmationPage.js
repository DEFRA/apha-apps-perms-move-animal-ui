import {
  selectLinkAndVerifyTitle,
  validateElementVisibleAndText
} from '../helpers/page.js'
import { Page } from './page.js'

class SubmissionConfirmationPage extends Page {
  pagePath = 'tb/submit/confirmation'
  pageTitle = 'Your animal disease movement licence application'
  pageHeading = 'Application submitted'

  get slaText() {
    return $('[data-testid="sla-text"]')
  }

  async verifyWelshTranslation() {
    const panelBody = $('.govuk-panel__body')
    const reference = panelBody.$('b')
    const feedbackLink = $('main a[target="_blank"]')

    await this.verifyPageHeadingAndTitle()
    await expect(reference).toBeDisplayed()
    const referenceNumber = await reference.getText()
    expect(referenceNumber).not.toBe('')
    const feedbackUrl = await feedbackLink.getAttribute('href')
    await selectLinkAndVerifyTitle(
      this.getLanguageLink('cy'),
      'Eich cais am drwydded symud clefyd anifeiliaid'
    )

    try {
      await expect($('html')).toHaveAttribute('lang', 'cy')
      await validateElementVisibleAndText(
        this.getPageHeading(),
        "Cais wedi'i gyflwyno"
      )
      await validateElementVisibleAndText(panelBody, 'Eich cyfeirnod')
      await expect(reference).toHaveText(referenceNumber)
      await expect($('h2=Beth nesaf')).toBeDisplayed()
      await validateElementVisibleAndText(
        this.slaText,
        'Gall gymryd hyd at 5 diwrnod gwaith'
      )
      await validateElementVisibleAndText(
        $('main'),
        'Rydym wedi anfon e-bost cadarnhau atoch.'
      )
      await validateElementVisibleAndText(
        feedbackLink,
        'Beth oedd eich barn am y gwasanaeth hwn?'
      )
      await expect(feedbackLink).toHaveAttribute('href', feedbackUrl)
    } finally {
      await selectLinkAndVerifyTitle(this.getLanguageLink('en'), this.pageTitle)
    }

    await expect(reference).toHaveText(referenceNumber)
  }
}

export default new SubmissionConfirmationPage()
