import { QuestionPage } from '~/src/server/common/model/page/question-page-model.js'
import { ExitPage } from '~/src/server/common/model/page/exit-page-model.js'
import SummaryPage from '~/src/server/common/model/page/summary-page/SummaryPageModel.js'
import { HiddenAnswer } from '../../answer/hidden/hidden.js'
import {
  createRequestTranslator,
  getLocale,
  translate
} from '../../../helpers/i18n/index.js'

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 * @import { Request } from '@hapi/hapi'
 * @import { Page } from '~/src/server/common/model/page/page-model.js'
 * @import { AnswerData, AnswerModel }  from '~/src/server/common/model/answer/answer-model.js'
 * @import { RawApplicationState } from '~/src/server/common/model/state/state-manager.js'
 */

/**
 * @typedef {{ kind: 'NonQuestion', page: Page }} NonQuestionPageAnswer
 * @typedef {{ kind: 'Question', page: QuestionPage, answer: AnswerModel }} QuestionPageAnswer
 */

/**
 * @typedef { (NonQuestionPageAnswer | QuestionPageAnswer)[] } SectionPayload
 * @typedef {{
 *  question: string,
 *  questionKey: string,
 *  answer: AnswerData
 * }} QuestionAnswer
 * @typedef {{
 *  sectionKey: string,
 *  title: string,
 *  questionAnswers: QuestionAnswer[]
 * }} SectionData
 */

/**
 * @typedef {{
 *  key: string,
 *  title: string,
 *  titleI18nKey?: string,
 *  plugin?: ServerRegisterPluginObject<void>,
 *  summaryLink: string,
 *  isEnabled: (app: RawApplicationState, req?: Request) => Promise<boolean> | boolean,
 *  isVisible: (app: RawApplicationState, req?: Request) => Promise<boolean> | boolean
 * }} SectionConfig
 */

/**
 * @typedef {{
 * key: string,
 * value: string,
 * url: string,
 * visuallyHiddenKey: string,
 * attributes: Record<string, string>
 * }} summaryViewModelData
 */

/**
 * @typedef {{
 *  title: string,
 *  initialLink: string,
 *  summaryLink: string,
 *  isValid: boolean,
 *  isEnabled: boolean
 * }} TaskDetailsViewModel
 */

/**
 * export @typedef {{ isValid: boolean, firstInvalidPageUrl?: string }} SectionValidation
 */

export class SectionModel {
  /** @type {SectionPayload} */
  _data

  /** @type {SectionConfig} */
  static config

  /** @type {(RawApplicationState) => QuestionPage} */
  static firstPageFactory

  /**
   * @returns {SectionConfig}
   */
  get config() {
    return /** @type {any} */ (this.constructor).config
  }

  /** @param {SectionPayload} data */
  constructor(data) {
    this._data = data
  }

  /**
   * @param {string} questionKey
   * @returns {AnswerModel<any> | undefined}
   */
  getSectionAnswer(questionKey) {
    return this._questionPageAnswers.find(
      ({ page }) => page.questionKey === questionKey
    )?.answer
  }

  _getFirstPage(applicationState) {
    return /** @type {typeof SectionModel} */ (
      this.constructor
    ).firstPageFactory(applicationState)
  }

  /** @returns {QuestionPageAnswer[]} */
  get _questionPageAnswers() {
    return this._data.filter((p) => p.kind === 'Question')
  }

  /** @returns {SectionValidation} */
  validate() {
    const finalPage = this._data.at(-1)?.page

    if (finalPage instanceof QuestionPage) {
      return { isValid: false, firstInvalidPageUrl: finalPage.urlPath }
    }

    if (finalPage instanceof ExitPage) {
      return {
        isValid: false,
        firstInvalidPageUrl: this._questionPageAnswers.at(-1)?.page.urlPath
      }
    }

    return { isValid: true }
  }

  /**
   * @param {Request} _req
   * @param {RawApplicationState} state
   * @returns {Promise<SectionModel>}
   */
  // eslint-disable-next-line @typescript-eslint/require-await
  static async fromRequest(_req, state) {
    return this.fromState(state)
  }

  /**
   * @param {RawApplicationState} data
   * @returns {SectionModel}
   */
  static fromState(data) {
    /** @type {SectionPayload} */
    const pages = []
    const sectionData = data[this.config.key]

    /** @type {Page} */
    let page = this.firstPageFactory(data)

    while (!(page instanceof ExitPage) && !(page instanceof SummaryPage)) {
      if (page instanceof QuestionPage) {
        const answer = page.Answer.fromState(
          sectionData?.[page.questionKey],
          data
        )
        pages.push({
          kind: 'Question',
          page,
          answer
        })
        if (!answer.validate().isValid) {
          break
        }
        page = page.nextPage(answer, data)
      } else {
        pages.push({ kind: 'NonQuestion', page })
        page = page.nextPage()
      }
    }

    if (!(page instanceof QuestionPage)) {
      pages.push({ kind: 'NonQuestion', page })
    }
    return new this(pages)
  }

  /**
   * @returns {SectionData}
   */
  get sectionData() {
    const questionAnswers = this._questionPageAnswers
      .filter(({ answer, page }) => {
        return !(answer instanceof HiddenAnswer || page.isInterstitial)
      })
      .map((questionPageAnswer) => ({
        question: questionPageAnswer.page.question,
        questionKey: questionPageAnswer.page.questionKey,
        answer: questionPageAnswer.answer.data
      }))

    return {
      sectionKey: this.config.key,
      title: this.config.title,
      questionAnswers
    }
  }

  /**
   * @param {Request} req
   * @param {string} redirectUri
   * @returns {summaryViewModelData[]}
   */
  summaryViewModel(req, redirectUri) {
    return this._questionPageAnswers
      .filter(({ page }) => !page.isInterstitial)
      .map(({ page, answer }) => {
        const translatedQuestion = translate(
          req,
          page.questionI18nKey,
          page.question
        )
        return {
          key: translatedQuestion,
          value: answer.getHtml(createRequestTranslator(req), getLocale(req)),
          changeText: translate(req, 'common.change', 'Change'),
          url: `${page.urlPath}?returnUrl=${redirectUri}`,
          visuallyHiddenKey: translatedQuestion,
          attributes: {
            'data-testid': `${page.questionKey}-change-link`
          }
        }
      })
  }

  /**
   * @param {Request} req
   * @param {RawApplicationState} applicationState
   * @returns {Promise<TaskDetailsViewModel>}
   */
  async taskDetailsViewModel(req, applicationState) {
    const sectionValidity = this.validate()
    return {
      title: translate(req, this.config.titleI18nKey, this.config.title),
      initialLink:
        sectionValidity.firstInvalidPageUrl ??
        this._getFirstPage(applicationState).urlPath,
      summaryLink: this.config.summaryLink,
      isValid: sectionValidity.isValid,
      isEnabled: await this.config.isEnabled(applicationState, req)
    }
  }
}
