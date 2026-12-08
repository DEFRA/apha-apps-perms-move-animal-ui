import { getCountryFromCph } from '~/src/server/common/helpers/cph-country.js'
import {
  CphNumberAnswer,
  unmatchedCphNumberError
} from '~/src/server/common/model/answer/cph-number/cph-number.js'
import {
  buildVisuallyHiddenText,
  resolveValidationMessage
} from '~/src/server/common/model/answer/validation.js'

/** @import { AnswerViewModelOptions } from '~/src/server/common/model/answer/answer-model.js' */

/**
 * A CPH number whose county code must be in use. This is checked in validate()
 * so that it doesn't depend on SAM or the cphValidation feature flag.
 */
export class TbCphNumberAnswer extends CphNumberAnswer {
  /**
   * @param {AnswerViewModelOptions['translate']} [translate]
   */
  validate(translate) {
    const result = super.validate(translate)

    if (!result.isValid || getCountryFromCph(String(this.toState()))) {
      return result
    }

    return {
      isValid: false,
      errors: {
        [this.config.payloadKey]: {
          text: resolveValidationMessage(unmatchedCphNumberError, translate),
          visuallyHiddenText: buildVisuallyHiddenText(translate)
        }
      }
    }
  }
}
