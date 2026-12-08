import {
  getFirstJourneyPage,
  getFormContext,
  mapFormContextToAnswers
} from '../../../plugins/defra-forms/form-context.js'
import { SectionModel } from './section-model.js'
import { TerminalPageController } from '@defra/forms-engine-plugin/controllers/index.js'

/**
 * @import { Request } from '@hapi/hapi'
 * @import { FormContext } from "@defra/forms-engine-plugin/engine/types.js"
 * @import {
 *  SectionValidation,
 *  TaskDetailsViewModel,
 *  summaryViewModelData
 * } from './section-model.js'
 * @import { AnswerData } from '~/src/server/common/model/answer/answer-model.js'
 * @import { RawApplicationState } from '~/src/server/common/model/state/state-manager.js'
 */

export class SectionModelV2 extends SectionModel {
  /** @type {FormContext} */
  _data

  /** @type {string} */
  static journeySlug

  /** @param {FormContext} data */
  constructor(data) {
    super(data)
    this._data = data
  }

  /**
   * @param {string} questionKey
   * @returns {{ data: AnswerData } | undefined}
   */
  getSectionAnswer(questionKey) {
    const questionAnswer = mapFormContextToAnswers(this._data).find(
      (qa) => qa.questionKey === questionKey
    )

    return questionAnswer && { data: questionAnswer.answer }
  }

  /** @returns {SectionValidation} */
  validate() {
    const { errors } = this._data
    const firstPage = getFirstJourneyPage(this._data)

    if (errors?.length) {
      return {
        isValid: false,
        firstInvalidPageUrl: firstPage.getHref(firstPage.path)
      }
    }
    const finalPage = this._data.relevantPages.at(-1)

    if (finalPage instanceof TerminalPageController) {
      const previousPage = this._data.relevantPages.at(-2)
      return {
        isValid: false,
        firstInvalidPageUrl: previousPage.getHref(previousPage.path)
      }
    }

    return { isValid: true }
  }

  /**
   * @param {Request} req
   * @param {RawApplicationState} _state
   * @returns {Promise<SectionModelV2>}
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static async fromRequest(req, _state) {
    const formContext = await getFormContext(req, this.journeySlug)
    return new this(formContext)
  }

  get sectionData() {
    const questionAnswers = mapFormContextToAnswers(this._data).map(
      ({ question, questionKey, answer }) => ({
        question,
        questionKey,
        answer
      })
    )

    return {
      sectionKey: this.config.key,
      title: this.config.title,
      questionAnswers
    }
  }

  /**
   * @param {Request} _req
   * @param {string} redirectUri
   * @returns {summaryViewModelData[]}
   */
  summaryViewModel(_req, redirectUri) {
    const questionAnswers = mapFormContextToAnswers(this._data)

    return questionAnswers.map((qa) => ({
      key: qa.question,
      value: qa.answer.displayText,
      url: `${qa.slug}?returnUrl=${redirectUri}`,
      visuallyHiddenKey: qa.question,
      attributes: {
        'data-testid': `${qa.questionKey}-change-link`
      }
    }))
  }

  /**
   * @param {Request} req
   * @param {RawApplicationState} applicationState
   * @returns {Promise<TaskDetailsViewModel>}
   */
  async taskDetailsViewModel(req, applicationState) {
    const firstPage = getFirstJourneyPage(this._data)
    const { isValid } = this.validate()
    return {
      title: this.config.title,
      initialLink: firstPage.getHref(firstPage.path),
      summaryLink: this.config.summaryLink,
      isValid,
      isEnabled: await this.config.isEnabled(applicationState, req)
    }
  }
}
