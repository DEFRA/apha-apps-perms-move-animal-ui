import { QuestionPage } from '../../../common/model/page/question-page-model.js'
import { TbQuestionPageController } from '../../question-page-controller.js'
import { cphNumberPage } from '~/src/server/tb/origin/cph-number/index.js'
import { OriginTypeAnswer } from '../../../common/model/answer/origin-type/origin-type.js'
import { originFarmCphPage } from '../origin-farm-cph/index.js'
import { fiftyPercentWarningPage } from '../fifty-percent-warning/index.js'
import { originContactTbRestrictedFarmPage } from '../contact-tb-restricted-farm/index.js'
import { originTypeOtherPage } from '../origin-type-other/index.js'
import { scotlandPage } from '../scotland/index.js'
import { config } from '~/src/config/config.js'

/** @import { AnswerErrors } from "~/src/server/common/model/answer/validation.js" */
/** @import { RawApplicationState } from '../../../common/model/state/state-manager.js' */

export class OriginTypePage extends QuestionPage {
  urlPath = '/origin/type-of-origin'
  sectionKey = 'origin'
  question = 'Which type of premises are the animals moving off?'
  questionI18nKey = 'tb.origin.originType.question'
  questionKey = 'originType'

  Answer = OriginTypeAnswer

  /**
   * @param {OriginTypeAnswer} answer
   * @param {RawApplicationState} context
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  nextPage(answer, context) {
    const isOnFarm = context.origin?.onOffFarm === 'on'

    if (isOnFarm) {
      return this._onFarmNextPage(answer)
    } else {
      return this._offFarmNextPage(answer)
    }
  }

  /**
   * @param {OriginTypeAnswer} answer
   */
  _offFarmNextPage(answer) {
    if (answer.value === 'unrestricted-farm') {
      return originContactTbRestrictedFarmPage
    }

    if (answer.value === 'other') {
      return originTypeOtherPage
    }

    return cphNumberPage
  }

  /**
   * @param {OriginTypeAnswer} answer
   */
  _onFarmNextPage(answer) {
    if (answer.value === 'market' || answer.value === 'unrestricted-farm') {
      return config.get('featureFlags').scotlandEnabled
        ? scotlandPage
        : fiftyPercentWarningPage
    }

    if (answer.value === 'other') {
      return originTypeOtherPage
    }
    return originFarmCphPage
  }

  /** @param {AnswerErrors} errors */
  errorMessages(errors) {
    return Object.entries(errors).map(([key, value]) => ({
      text: value.text,
      href: `#${key}`
    }))
  }
}

export const originTypePage = new OriginTypePage()

/**
 * @satisfies {ServerRegisterPluginObject<void>}
 */
export const originType = new TbQuestionPageController(
  new OriginTypePage()
).plugin()

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 */
