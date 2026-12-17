import { QuestionPage } from '~/src/server/common/model/page/question-page-model.js'
import { TbQuestionPageController } from '~/src/server/tb/question-page-controller.js'
import { RadioButtonAnswer } from '~/src/server/common/model/answer/radio-button/radio-button.js'
import { fiftyPercentWarningPage } from '../fifty-percent-warning/index.js'
import { originFarmCphPage } from '../origin-farm-cph/index.js'

/** @import { RadioButtonConfig } from '~/src/server/common/model/answer/radio-button/radio-button.js' */
/** @import { ServerRegisterPluginObject } from '@hapi/hapi' */

const questionKey = 'scotland'

export class Answer extends RadioButtonAnswer {
  /** @type { RadioButtonConfig } */
  static config = {
    payloadKey: questionKey,
    layout: 'inline',
    options: {
      yes: {
        label: 'Yes',
        labelI18nKey: 'tb.origin.scotland.options.yes.label'
      },
      no: { label: 'No', labelI18nKey: 'tb.origin.scotland.options.no.label' }
    },
    validation: {
      empty: {
        message: 'Select if the movement origin is in Scotland',
        i18nKey: 'tb.origin.scotland.validation.empty'
      }
    }
  }
}

export class ScotlandPage extends QuestionPage {
  urlPath = '/origin/scotland'

  questionKey = questionKey
  sectionKey = 'origin'
  question = 'Is the movement origin in Scotland?'
  questionI18nKey = 'tb.origin.scotland.question'

  Answer = Answer

  /** @param {Answer} answer */
  nextPage(answer) {
    if (answer.value === 'yes') {
      return originFarmCphPage
    }
    return fiftyPercentWarningPage
  }
}

export const scotlandPage = new ScotlandPage()

/** @satisfies {ServerRegisterPluginObject<void>} */
export const scotland = new TbQuestionPageController(scotlandPage).plugin()
