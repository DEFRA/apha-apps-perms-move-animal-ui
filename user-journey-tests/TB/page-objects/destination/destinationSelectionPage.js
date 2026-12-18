import {
  validateElementVisibleAndText,
  waitForPagePath
} from '../../helpers/page.js'
import { Page } from '../page.js'

const pageHeadingAndTitle = 'Where are the animals going to?'

const pageId = 'destinationType'

class DestinationSelectionPage extends Page {
  pagePath = 'destination/type-of-destination'
  pageHeading = pageHeadingAndTitle
  pageTitle = pageHeadingAndTitle
  destinationSelectionError = 'Select where the animals are going'

  get tbRestrictedRadio() {
    return $('input[value="tb-restricted-farm"]')
  }

  get slaughterRadio() {
    return $('input[value="slaughter"]')
  }

  get dedicatedSaleRadio() {
    return $('input[value="dedicated-sale"]')
  }

  get approvedFinishingRadio() {
    return $('input[value="afu"]')
  }

  get tbIsolationUnit() {
    return $('input[value="iso-unit"]')
  }

  get otherDestinationRadio() {
    return $('input[value="other"]')
  }

  get afuSaleRadio() {
    return $('input[value="afu-or-market"]')
  }

  async verifyScottishAfuOption() {
    const option = this.approvedFinishingRadio.parentElement()
    await validateElementVisibleAndText(
      option.$('label'),
      'Approved finishing unit (AFU)'
    )
    await validateElementVisibleAndText(
      option.$('.govuk-hint'),
      'Including enhanced with grazing (AFUE)'
    )
    await expect(this.afuSaleRadio).not.toExist()
  }

  async verifyEnglishAfuOption() {
    await validateElementVisibleAndText(
      this.afuSaleRadio.parentElement().$('label'),
      'Approved finishing units and TB sales at orange markets'
    )
    await expect(this.approvedFinishingRadio).not.toExist()
  }

  radioFieldError() {
    return super.getErrorElement(pageId)
  }

  summaryErrorLink() {
    return super.getErrorLink(pageId)
  }

  async selectTbRestrictedFarm(nextPage) {
    await super.selectRadioAndContinue(this.tbRestrictedRadio)
    await waitForPagePath(nextPage.pagePath)
  }

  async selectSlaughterRadioAndContinue(nextPage) {
    await super.selectRadioAndContinue(this.slaughterRadio)
    await waitForPagePath(nextPage.pagePath)
  }

  async selectDedicatedSaleAndContinue(nextPage) {
    await super.selectRadioAndContinue(this.dedicatedSaleRadio)
    await waitForPagePath(nextPage.pagePath)
  }

  async selectApprovedFinishingAndContinue(nextPage) {
    await super.selectRadioAndContinue(this.approvedFinishingRadio)
    await waitForPagePath(nextPage.pagePath)
  }

  async selectTBIsolationUnitAndContunue(nextPage) {
    await super.selectRadioAndContinue(this.tbIsolationUnit)
    await waitForPagePath(nextPage.pagePath)
  }

  async selectAfuSaleAndContinue(nextPage) {
    await super.selectRadioAndContinue(this.afuSaleRadio)
    await waitForPagePath(nextPage.pagePath)
  }

  async selectOtherDestinationAndContinue(nextPage) {
    await super.selectRadioAndContinue(this.otherDestinationRadio)
    await waitForPagePath(nextPage.pagePath)
  }

  async destinationSelectionErrorTest() {
    await super.selectContinue()
    await super.verifyErrorsOnPage(
      this.radioFieldError(),
      this.destinationSelectionError
    )
    await super.verifySummaryErrorLink(
      this.summaryErrorLink(),
      this.slaughterRadio
    )
  }
}

export default new DestinationSelectionPage()
