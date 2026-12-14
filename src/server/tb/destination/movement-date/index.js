import { TbQuestionPageController } from '~/src/server/tb/question-page-controller.js'
import { DateAnswer } from '~/src/server/common/model/answer/date/date.js'
import { QuestionPage } from '~/src/server/common/model/page/question-page-model.js'
import { additionalInfoPage } from '../additional-info/index.js'
import { isScotlandAndEnabled } from '../../helpers/scotland/index.js'
import { differentSlaughterDatePage } from '../different-slaughter-date/index.js'

/** @import { DateConfig } from '~/src/server/common/model/answer/date/date.js' */
/** @import { ServerRegisterPluginObject } from '@hapi/hapi' */

const questionKey = 'movementDate'

export class Answer extends DateAnswer {
  /** @type { DateConfig } */
  static config = {
    hint: 'For example, 7 10 2025',
    hintI18nKey: 'tb.destination.movementDate.hint',
    validation: {
      invalidDate: {
        message:
          'Date the animals will move off the farm or premises must be a real date',
        i18nKey: 'tb.destination.movementDate.validation.invalidDate'
      },
      missingDate: {
        message:
          'Enter the date the animals will move off the farm or premises',
        i18nKey: 'tb.destination.movementDate.validation.missingDate'
      },
      missingDay: {
        message:
          'Date the animals will move off the farm or premises must include a day',
        i18nKey: 'tb.destination.movementDate.validation.missingDay'
      },
      missingMonth: {
        message:
          'Date the animals will move off the farm or premises must include a month',
        i18nKey: 'tb.destination.movementDate.validation.missingMonth'
      },
      missingYear: {
        message:
          'Date the animals will move off the farm or premises must include a year',
        i18nKey: 'tb.destination.movementDate.validation.missingYear'
      },
      invalidDay: {
        message:
          'Day the animals will move off the farm or premises must be a real date',
        i18nKey: 'tb.destination.movementDate.validation.invalidDay'
      },
      invalidMonth: {
        message:
          'Month the animals will move off the farm or premises must be a number between 1 and 12',
        i18nKey: 'tb.destination.movementDate.validation.invalidMonth'
      },
      invalidYear: {
        message:
          'Year the animals will move off the farm or premises must be a real date',
        i18nKey: 'tb.destination.movementDate.validation.invalidYear'
      },
      nonFourDigitYear: {
        message:
          'Year the animals will move off the farm or premises must be a real date',
        i18nKey: 'tb.destination.movementDate.validation.nonFourDigitYear'
      },
      pastDate: {
        message: 'Date of movement must be today or after',
        i18nKey: 'tb.destination.movementDate.validation.pastDate'
      }
    }
  }
}

export class MovementDatePage extends QuestionPage {
  urlPath = '/destination/date-of-movement'

  questionKey = questionKey
  sectionKey = 'destination'
  question = 'What date will the animals move off the farm or premises?'
  questionI18nKey = 'tb.destination.movementDate.question'

  Answer = Answer

  nextPage(_answer, context) {
    if (isScotlandAndEnabled(context)) {
      return differentSlaughterDatePage
    }
    return additionalInfoPage
  }
}

export const movementDatePage = new MovementDatePage()

/** @satisfies {ServerRegisterPluginObject<void>} */
export const movementDate = new TbQuestionPageController(
  movementDatePage
).plugin()
