import { DateAnswer } from '../date/date.js'

/** @import {DateConfig} from '../date/date.js' */

export class CalfDob extends DateAnswer {
  /** @type {DateConfig} */
  static config = {
    hint: 'For example, 7 3 2025',
    hintI18nKey: 'tb.identification.oldestCalfDob.hint',
    validation: {
      missingDate: {
        message: 'Enter the oldest calf’s date of birth',
        i18nKey: 'tb.identification.oldestCalfDob.validation.missingDate'
      },
      missingDay: {
        message: 'Date of birth of the oldest calf must include a day',
        i18nKey: 'tb.identification.oldestCalfDob.validation.missingDay'
      },
      missingMonth: {
        message: 'Date of birth of the oldest calf must include a month',
        i18nKey: 'tb.identification.oldestCalfDob.validation.missingMonth'
      },
      missingYear: {
        message: 'Date of birth of the oldest calf must include a year',
        i18nKey: 'tb.identification.oldestCalfDob.validation.missingYear'
      },
      invalidDay: {
        message: 'Day of birth must be a real date',
        i18nKey: 'tb.identification.oldestCalfDob.validation.invalidDay'
      },
      invalidMonth: {
        message:
          'Month of birth of the oldest calf must be a number between 1 and 12',
        i18nKey: 'tb.identification.oldestCalfDob.validation.invalidMonth'
      },
      invalidYear: {
        message: 'Year of birth must be a real date',
        i18nKey: 'tb.identification.oldestCalfDob.validation.invalidYear'
      },
      nonFourDigitYear: {
        message: 'Year of birth must include 4 numbers',
        i18nKey: 'tb.identification.oldestCalfDob.validation.nonFourDigitYear'
      },
      invalidDate: {
        message: 'Day of birth must be a real date',
        i18nKey: 'tb.identification.oldestCalfDob.validation.invalidDate'
      },
      futureDate: {
        message:
          'Date of birth of the oldest calf must be today or in the past',
        i18nKey: 'tb.identification.oldestCalfDob.validation.futureDate'
      }
    }
  }
}
