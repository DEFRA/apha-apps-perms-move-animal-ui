import { QuestionPage } from '~/src/server/common/model/page/question-page-model.js'
import { slaughterDatePage } from '../slaughter-date/index.js'
import { additionalInfoPage } from '../additional-info/index.js'
import { RadioButtonAnswer } from '~/src/server/common/model/answer/radio-button/radio-button.js'
import { TbQuestionPageController } from '../../question-page-controller.js'

/** @import { RadioButtonConfig } from '~/src/server/common/model/answer/radio-button/radio-button.js' */
/** @import { ServerRegisterPluginObject } from '@hapi/hapi' */

const questionKey = 'sameSlaughterDate'

export class Answer extends RadioButtonAnswer {
  /** @type { RadioButtonConfig } */
  static config = {
    payloadKey: questionKey,
    options: {
      yes: {
        label: 'Yes',
        labelI18nKey: 'tb.destination.sameSlaughterDate.options.yes.label'
      },
      no: {
        label: 'No',
        labelI18nKey: 'tb.destination.sameSlaughterDate.options.no.label'
      },
      notSure: {
        label: 'I’m not sure',
        labelI18nKey: 'tb.destination.sameSlaughterDate.options.notSure.label'
      }
    },
    validation: {
      empty: {
        message:
          'Select if the movement date is the same as the slaughter date?',
        i18nKey: 'tb.destination.sameSlaughterDate.validation.empty'
      }
    }
  }
}

export class SameSlaughterDatePage extends QuestionPage {
  urlPath = '/destination/same-slaughter-date'
  questionKey = questionKey
  sectionKey = 'destination'
  question = 'Is the movement date the same as the slaughter date?'
  questionI18nKey = 'tb.destination.sameSlaughterDate.question'

  Answer = Answer

  /** @param {RadioButtonAnswer<Answer>} answer */
  nextPage(answer) {
    if (answer.value === 'no') {
      return slaughterDatePage
    }
    return additionalInfoPage
  }
}

export const sameSlaughterDatePage = new SameSlaughterDatePage()

/** @satisfies {ServerRegisterPluginObject<void>} */
export const sameSlaughterDate = new TbQuestionPageController(
  sameSlaughterDatePage
).plugin()
