import { config } from '~/src/config/config.js'
import { TextAnswer } from '../text/text.js'
import { matchCph } from '~/src/server/common/helpers/cph-number/cph-matching/index.js'
import { cphNumberRegex } from './cph-number-regex.js'
import {
  buildVisuallyHiddenText,
  resolveValidationMessage
} from '../validation.js'

/** @import { TextConfig } from '../text/text.js' */
/** @import { AnswerViewModelOptions } from '../answer-model.js' */
/** @import { AnswerErrors } from '../validation.js' */
/** @import { Logger } from 'pino' */

const invalidCphNumberError =
  'Enter the CPH number in the correct format, for example, 12/345/6789'
const emptyCphNumberError = 'Enter the farm or premises CPH number'
const unmatchedCphNumberError = {
  message:
    'The CPH number you entered cannot be found. Check the number and try again',
  i18nKey: 'common.answer.cphNumber.validation.unmatched'
}

/**
 * export @typedef {string} CphNumberData
 * @typedef {{ cphNumber: string }} CphNumberPayload
 */

/**
 * @augments {TextAnswer<CphNumberPayload>}
 */
export class CphNumberAnswer extends TextAnswer {
  /** @type {TextConfig} */
  static config = {
    payloadKey: 'cphNumber',
    stripWhitespace: true,
    autocomplete: 'cph-number',
    characterWidth: 10,
    hint: 'For example, 12/345/6789',
    hintI18nKey: 'common.answer.cphNumber.hint',
    validation: {
      maxLength: {
        value: 11,
        message: invalidCphNumberError,
        i18nKey: 'common.answer.cphNumber.validation.maxLength'
      },
      pattern: {
        regex: cphNumberRegex,
        message: invalidCphNumberError,
        i18nKey: 'common.answer.cphNumber.validation.pattern'
      },
      empty: {
        message: emptyCphNumberError,
        i18nKey: 'common.answer.cphNumber.validation.empty'
      }
    }
  }

  /**
   * Blocks the user only when SAM says the CPH doesn't exist. If SAM is
   * unavailable, or the cphValidation feature flag is off, the user can
   * still progress.
   * @param {Logger} logger
   * @param {AnswerViewModelOptions['translate']} [translate]
   */
  async validateExternally(logger, translate) {
    if (!config.get('featureFlags').cphValidation) {
      return { isValid: true, errors: {} }
    }

    const cph = String(this.toState())

    if ((await matchCph(cph, logger)) === 'not-matched') {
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

    return { isValid: true, errors: {} }
  }

  /**
   * @param {AnswerErrors} errors
   * @param {AnswerViewModelOptions['translate']} translate
   * @returns {AnswerErrors}
   */
  localiseExternalErrors(errors, translate) {
    const key = this.config.payloadKey
    if (!errors[key]) {
      return errors
    }

    return {
      ...errors,
      [key]: {
        ...errors[key],
        text: resolveValidationMessage(unmatchedCphNumberError, translate),
        visuallyHiddenText: buildVisuallyHiddenText(translate)
      }
    }
  }

  /**
   * @param {AnswerViewModelOptions} options
   */
  async viewModel(options) {
    const viewModel = await super.viewModel(options)

    if (options.validate && !viewModel.errorMessage) {
      viewModel.errorMessage = options.errors?.[this.config.payloadKey]
    }

    return viewModel
  }
}
