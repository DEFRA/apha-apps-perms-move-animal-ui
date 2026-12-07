import { browser, $ } from '@wdio/globals'
import * as page from './page-helpers.js'
import { secureDeviceArray } from './constants.js'

class Page {
  get pagePath() {
    throw new Error('Page path not provided')
  }

  get pageHeading() {
    throw new Error('Page heading not provided')
  }

  get pageTitle() {
    throw new Error('Page title not provided')
  }

  getPageHeading() {
    return $('h1')
  }

  getIntroText() {
    return $('[data-testid="app-page-body"] > p')
  }

  getFeedbackLink() {
    return $('[data-testid="feedback-link"]')
  }

  getFeedbackBannerText() {
    return $('.govuk-phase-banner__text')
  }

  getLanguageLink(language) {
    return $(`.govuk-language-navigation a[lang="${language}"]`)
  }

  getPrivateBetaBanner() {
    return $('.govuk-phase-banner__content__tag')
  }

  getBackLink() {
    return $('.govuk-back-link')
  }

  getContinueButton(text = 'Continue') {
    return $(`button=${text}`)
  }

  getHelpFooterText() {
    return $('[data-testid="help-footer-text"]')
  }

  getPrivacyFooterLink() {
    return $('[data-testid="privacy-policy-link"]')
  }

  getPricacyFooterLink() {
    return this.getPrivacyFooterLink()
  }

  getCookiesFooterLink() {
    return $('[data-testid="cookies-link"]')
  }

  getAccessibilityFooterLink() {
    return $('[data-testid="accessibility-statement-link"]')
  }

  getAccountManagementLink() {
    return $('[data-testid="manage-account-link"]')
  }

  getSignOutLink() {
    return $('[data-testid="sign-out-link"]')
  }

  getErrorSummary() {
    return $('.govuk-error-summary')
  }

  get skipToMainContent() {
    return $('a.govuk-skip-link')
  }

  getPageTitle() {
    return browser.getTitle()
  }

  getInputField(id) {
    return $(`#${id}`)
  }

  getErrorElement(id) {
    return $(`#${id}-error`)
  }

  getErrorLink(id) {
    return $(`[href="#${id}"]`)
  }

  async verifyFeedbackLink(text) {
    await page.validateElementVisibleAndText(this.getFeedbackLink(), text)
  }

  async verifyPrivateBetaBanner(
    feedbackText = 'feedback',
    bannerText = 'Beta'
  ) {
    await this.verifyFeedbackLink(feedbackText)
    await page.validateElementVisibleAndText(
      this.getPrivateBetaBanner(),
      bannerText
    )
  }

  async verifyFooter() {
    await page.validateElementVisibleAndText(
      this.getHelpFooterText(),
      'If you need help with the service you can call 03000 200 301'
    )
    await page.validateElementVisibleAndText(
      this.getPrivacyFooterLink(),
      'Privacy'
    )
    await page.validateHrefOfElement(
      this.getPrivacyFooterLink(),
      '/privacy-policy'
    )

    await page.validateElementVisibleAndText(
      this.getCookiesFooterLink(),
      'Cookies'
    )
    await page.validateHrefOfElement(this.getCookiesFooterLink(), '/cookies')

    await page.validateElementVisibleAndText(
      this.getAccessibilityFooterLink(),
      'Accessibility statement'
    )
    await page.validateHrefOfElement(
      this.getAccessibilityFooterLink(),
      '/accessibility-statement'
    )
  }

  async verifyAccountManagementAppears() {
    await page.validateElementVisibleAndText(this.getSignOutLink(), 'Sign out')
    await page.validateElementVisibleAndText(
      this.getAccountManagementLink(),
      'Manage account'
    )
  }

  async navigateToPageAndVerifyTitle(preview = true) {
    const defraIdEnabled =
      (process.env.DEFRA_ID_ENABLED || '').trim().toLowerCase() !== 'false'
    await page.loadPageAndVerifyTitle(this.pagePath, this.pageTitle, preview)
    await this.verifyPrivateBetaBanner()
    await this.verifyFooter()

    if (
      defraIdEnabled &&
      this.pagePath !== '/' &&
      this.pagePath !== 'privacy-policy'
    ) {
      await this.verifyAccountManagementAppears()
    }
  }

  async verifyPageHeadingAndTitle() {
    await page.validateElementVisibleAndText(
      this.getPageHeading(),
      this.pageHeading
    )
    await page.verifyPageTitle(this.pageTitle)
  }

  async verifyPolicyTranslations(
    getFooterLink,
    welshTitle,
    welshIntro,
    englishIntro,
    welshFooterText = welshTitle
  ) {
    await page.selectElement(this.getLanguageLink('cy'))
    await page.validateElementVisibleAndText(getFooterLink(), welshFooterText)
    await page.selectElement(getFooterLink())
    await page.waitForPagePath(this.pagePath)
    await page.verifyPageTitle(welshTitle)
    await page.validateElementVisibleAndText(this.getPageHeading(), welshTitle)
    await page.validateElementVisibleAndText(this.getIntroText(), welshIntro)

    await page.selectLinkAndVerifyTitle(
      this.getLanguageLink('en'),
      this.pageTitle
    )
    await this.verifyPageHeadingAndTitle()
    await page.validateElementVisibleAndText(this.getIntroText(), englishIntro)
  }

  async selectBackLink() {
    const { pageLoad } = await browser.getTimeouts()
    await browser.waitUntil(
      async () =>
        (await browser.execute(() => globalThis.document.readyState)) ===
        'complete',
      {
        timeout: pageLoad,
        timeoutMsg: 'Page did not finish loading before selecting the Back link'
      }
    )
    await page.selectElement(this.getBackLink())
  }

  async selectContinue(text) {
    await page.selectElement(this.getContinueButton(text))
    if (secureDeviceArray.includes(browser.capabilities?.deviceName)) {
      await page.checkForSecurityPopUpAndResolve()
    }
  }

  async verifyRadioIsSelected(element) {
    try {
      await expect(element).toBeSelected()
    } catch (error) {
      throw new Error(
        `Failed to verify radio button selection for element - ${await element.selector}: ${error}`
      )
    }
  }

  async verifyErrorsOnPage(element, errorMessage) {
    await page.validateElementVisibleAndText(element, errorMessage)
    await page.validateElementVisibleAndText(
      this.getErrorSummary(),
      errorMessage
    )
  }

  async verifyWelshErrorsAndRestoreEnglish(element, welshError, englishError) {
    const summaryTitle = this.getErrorSummary().$('.govuk-error-summary__title')
    const prefix = element.$('.govuk-visually-hidden')

    await this.verifyErrorsOnPage(element, welshError)
    await expect(summaryTitle).toHaveText('Mae problem')
    expect((await prefix.getProperty('textContent')).trim()).toBe('Gwall:')

    await page.selectElement(this.getLanguageLink('en'))
    await this.verifyErrorsOnPage(element, englishError)
    await expect(summaryTitle).toHaveText('There is a problem')
    expect((await prefix.getProperty('textContent')).trim()).toBe('Error:')
  }

  async verifySummaryErrorLink(linkElement, fieldElement) {
    await page.selectElement(linkElement)
    await browser.waitUntil(async () => await fieldElement.isFocused(), {
      timeoutMsg: `Expected summary error link to focus ${await fieldElement.selector}`
    })
  }

  async verifyErrorsNotVisible(errorElements = []) {
    const visibleErrors = []

    for (const errorElement of errorElements) {
      if (errorElement && (await errorElement.isDisplayed())) {
        visibleErrors.push(await errorElement.getText())
      }
    }

    if (visibleErrors.length > 0) {
      throw new Error(
        `The following errors are visible: ${visibleErrors.join(', ')}`
      )
    }
  }

  async selectRadioAndContinue(element, hidden = true) {
    await page.selectElement(element, hidden)
    await this.selectContinue()
  }

  async selectSkipToMainContentLink() {
    const skipLink = await this.skipToMainContent
    await browser.execute((el) => el.click(), skipLink)
  }

  async open(path) {
    await browser.url(path)
  }
}

export { Page }
