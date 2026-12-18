import { TbQuestionPageController } from '../../question-page-controller.js'
import {
  isScotlandAndEnabled,
  isWalesAndEnabled
} from '../../helpers/country/index.js'
import { AdditionalInfoAnswer } from '../../../common/model/answer/additional-info/additional-info.js'
import { QuestionPage } from '../../../common/model/page/question-page-model.js'
import { destinationSummaryPage } from '../summary/index.js'
import { fiftyPercentWarningWalesPage } from '../fifty-percent-warning-wales/index.js'
import { fiftyPercentWarningPage } from '../fifty-percent-warning/index.js'

export class AdditionalInfoPage extends QuestionPage {
  urlPath = '/destination/any-additional-info'
  sectionKey = 'destination'
  question = 'Enter any additional information (optional)'
  questionI18nKey = 'tb.destination.additionalInfo.question'
  questionKey = 'additionalInfo'

  Answer = AdditionalInfoAnswer

  nextPage(_answer, context) {
    if (context.origin?.onOffFarm === 'off' || isScotlandAndEnabled(context)) {
      return destinationSummaryPage
    }
    if (isWalesAndEnabled(context)) {
      return fiftyPercentWarningWalesPage
    }
    return fiftyPercentWarningPage
  }
}

export const additionalInfoPage = new AdditionalInfoPage()

/**
 * @satisfies {ServerRegisterPluginObject<void>}
 */
export const additionalInfo = new TbQuestionPageController(
  additionalInfoPage
).plugin()

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 */
