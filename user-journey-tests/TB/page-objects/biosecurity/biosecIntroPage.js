import {
  selectElement,
  selectLinkAndVerifyTitle,
  validateElementVisibleAndText,
  validateHrefOfElement,
  waitForElement
} from '../../helpers/page.js'
import { Page } from '../page.js'

const pageHeadingAndTitle = 'Biosecurity on your farm or premises'
const guidanceLinkHref =
  'https://www.gov.uk/guidance/protect-cattle-against-tb-infection-in-high-and-low-incidence-areas'

class BiosecIntroPage extends Page {
  pagePath = 'biosecurity/biosecurity-intro'
  pageHeading = pageHeadingAndTitle
  pageTitle = pageHeadingAndTitle

  get guidanceSummary() {
    return $('.govuk-details__summary-text')
  }

  get guidanceDetails() {
    return $('.govuk-details__text')
  }

  get guidanceLink() {
    return this.guidanceDetails.$('a')
  }

  async verifyWelshTranslation() {
    const welshHeading = 'Bioddiogelwch ar eich fferm neu ar eich safle'
    await selectLinkAndVerifyTitle(this.getLanguageLink('cy'), welshHeading)

    try {
      await validateElementVisibleAndText(this.getPageHeading(), welshHeading)
      const introduction = [
        'Rhaid i chi ateb y cwestiynau yn yr adran hon mor gywir ag y gallwch.',
        'Mae’n bwysig eich bod yn cymryd yr amser i ystyried eich mesurau bioddiogelwch a’r camau rydych chi’n eu cymryd i atal TB rhag lledaenu.',
        'Bydd milfeddyg yn adolygu eich atebion ac yn penderfynu ar ganlyniad eich cais.'
      ]
      for (const paragraph of introduction) {
        await validateElementVisibleAndText($('main'), paragraph)
      }

      await validateElementVisibleAndText(
        this.guidanceSummary,
        'Canllawiau bioddiogelwch'
      )
      await this.testDropdownFunctionality()
      await validateElementVisibleAndText(
        this.guidanceDetails,
        'Darllenwch y canllawiau GOV.UK ar'
      )
      await validateElementVisibleAndText(
        this.guidanceLink,
        'sut i ddiogelu gwartheg rhag haint TB'
      )
      await validateElementVisibleAndText(
        this.guidanceDetails,
        '(yn agor mewn tab newydd)'
      )
    } finally {
      await selectLinkAndVerifyTitle(this.getLanguageLink('en'), this.pageTitle)
    }
  }

  async testDropdownFunctionality() {
    const link = await this.guidanceLink

    if (await link.isClickable()) {
      throw new Error(
        'Expected link to NOT be clickable before expanding dropdown'
      )
    }

    await selectElement(this.guidanceSummary)
    await waitForElement(link)

    if (!(await link.isClickable())) {
      throw new Error('Expected link to be clickable after expanding dropdown')
    }

    await validateHrefOfElement(link, guidanceLinkHref)
  }
}

export default new BiosecIntroPage()
