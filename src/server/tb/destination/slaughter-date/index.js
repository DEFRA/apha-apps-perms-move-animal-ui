import { QuestionPage } from '~/src/server/common/model/page/question-page-model.js'
import { TbQuestionPageController } from '~/src/server/tb/question-page-controller.js'
import { DateAnswer } from '~/src/server/common/model/answer/date/date.js'
import { additionalInfoPage } from '../additional-info/index.js'

/** @import { DateConfig } from '~/src/server/common/model/answer/date/date.js' */
/** @import { ServerRegisterPluginObject } from '@hapi/hapi' */

const questionKey = 'slaughterDate'

export class Answer extends DateAnswer {
  /** @type { DateConfig } */
  static config = {
    hint: 'For example, 7 3 2025',
    hintI18nKey: 'tb.destination.slaughterDate.hint',
    validation: {
      missingDate: {
        message: 'Enter the date for slaughter',
        i18nKey: 'tb.destination.slaughterDate.validation.missingDate'
      },
      missingDay: {
        message: 'Slaughter date must include a day',
        i18nKey: 'tb.destination.slaughterDate.validation.missingDay'
      },
      missingMonth: {
        message: 'Slaughter date must include a month',
        i18nKey: 'tb.destination.slaughterDate.validation.missingMonth'
      },
      missingYear: {
        message: 'Slaughter date must include a year',
        i18nKey: 'tb.destination.slaughterDate.validation.missingYear'
      },
      invalidDay: {
        message: 'Slaughter date must be a real date',
        i18nKey: 'tb.destination.slaughterDate.validation.invalidDay'
      },
      invalidMonth: {
        message: 'Month of slaughter must be a number between 1 and 12',
        i18nKey: 'tb.destination.slaughterDate.validation.invalidMonth'
      },
      invalidYear: {
        message: 'Slaughter date must be a real date',
        i18nKey: 'tb.destination.slaughterDate.validation.invalidYear'
      },
      nonFourDigitYear: {
        message: 'Year must include 4 numbers',
        i18nKey: 'tb.destination.slaughterDate.validation.nonFourDigitYear'
      },
      invalidDate: {
        message: 'Slaughter date must be a real date',
        i18nKey: 'tb.destination.slaughterDate.validation.invalidDate'
      },
      pastDate: {
        message: 'Slaughter date must be in the future',
        i18nKey: 'tb.destination.slaughterDate.validation.futureDate'
      }
    }
  }
}

export class SlaughterDatePage extends QuestionPage {
  urlPath = '/destination/date-of-slaughter'

  questionKey = questionKey
  sectionKey = 'destination'
  question = 'What date will the animals be slaughtered?'
  questionI18nKey = 'tb.destination.slaughterDate.question'

  Answer = Answer

  nextPage() {
    return additionalInfoPage
  }
}

export const slaughterDatePage = new SlaughterDatePage()

/** @satisfies {ServerRegisterPluginObject<void>} */
export const slaughterDate = new TbQuestionPageController(
  slaughterDatePage
).plugin()
