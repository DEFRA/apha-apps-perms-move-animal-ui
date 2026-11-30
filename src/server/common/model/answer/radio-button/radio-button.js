import Joi from 'joi'
import { AnswerModel } from '../answer-model.js'
import {
  resolveValidationMessage,
  validateAnswerAgainstSchema
} from '../validation.js'
import { NotImplementedError } from '../../../helpers/not-implemented-error.js'

/** @import {AnswerViewModelOptions} from '../answer-model.js' */
/** @import {ValidationMessage} from '../validation.js' */
/** @import {RawApplicationState} from '~/src/server/common/model/state/state-manager.js' */

/* eslint-disable jsdoc/require-returns-check */

/**
 * @param {RadioButtonConfig} config
 * @param {AnswerViewModelOptions['translate']} [translate]
 * @returns {Joi.Schema}
 */
const createRadioSchema = (config, translate) => {
  const { empty } = config.validation
  const emptyOptionText = resolveValidationMessage(empty, translate)
  return Joi.object({
    [config.payloadKey]: Joi.string()
      .required()
      .valid(...Object.keys(config.options))
      .messages({
        'any.required': emptyOptionText,
        'any.valid': emptyOptionText,
        'string.empty': emptyOptionText,
        'any.only': emptyOptionText
      })
  })
}

/**
 * @param {RawApplicationState | undefined} context
 * @param {RadioButtonConfig | RadioButtonConfigFactory} config
 * @returns {RadioButtonConfig}
 */
const handleConfig = (context, config) => {
  if (typeof config === 'function') {
    return config(context ?? {})
  } else {
    return config
  }
}

/**
 * @typedef {{ label: string, hint?: string, labelI18nKey?: string, hintI18nKey?: string }} RadioOption
 * @typedef {'inline' | 'stacked'} RadioButtonLayout
 * export @typedef {{
 *  payloadKey: string,
 *  hint?: string,
 *  hintI18nKey?: string,
 *  options: Record<string, RadioOption>,
 *  validation: {
 *    empty: string | ValidationMessage
 *  }
 * layout?: RadioButtonLayout,
 * isQuestionHeading?: false
 * }} RadioButtonConfig
 */

/**
 * @typedef {(app: RawApplicationState) => RadioButtonConfig} RadioButtonConfigFactory
 */

/**
 * @template Payload
 * @augments AnswerModel<Payload>
 */
export class RadioButtonAnswer extends AnswerModel {
  // eslint-disable-next-line jsdoc/require-returns-check
  /** @returns {RadioButtonConfig} */
  get config() {
    return handleConfig(
      this._context,
      /** @type {any} */ (this.constructor).config
    )
  }

  // eslint-disable-next-line jsdoc/require-returns-check
  /** @returns {RadioButtonConfig | RadioButtonConfigFactory} */
  static get config() {
    throw new NotImplementedError()
  }

  /**
   * @returns {Payload | undefined}
   */
  toState() {
    return this.value ?? ''
  }

  get value() {
    return this._data?.[this.config.payloadKey]
  }

  get displayText() {
    return this.getDisplayText()
  }

  /** @param {AnswerViewModelOptions['translate']} [translate] */
  getDisplayText(translate) {
    const option = this.config.options[this.value]
    return option
      ? (translate?.(option.labelI18nKey, option.label) ?? option.label)
      : ''
  }

  get template() {
    return 'model/answer/radio-button/radio-button.njk'
  }

  /**
   * @param {string | undefined} state
   * @param {RawApplicationState} [context]
   * @returns {RadioButtonAnswer}
   */
  static fromState(state, context) {
    return new this(
      state !== undefined
        ? { [handleConfig(context, this.config).payloadKey]: state }
        : undefined,
      context
    )
  }

  /**
   * @param {AnswerViewModelOptions['translate']} [translate]
   */
  validate(translate) {
    return validateAnswerAgainstSchema(
      createRadioSchema(this.config, translate),
      this._data ?? {},
      translate
    )
  }

  /**
   * @param {Payload} fields
   */
  _extractFields(fields) {
    return /** @type {Payload} */ ({
      [this.config.payloadKey]: fields[this.config.payloadKey]
    })
  }

  /**
   * @param {AnswerViewModelOptions} options
   */
  async viewModel({ validate, question, translate }) {
    const {
      options,
      payloadKey,
      layout,
      hint,
      isQuestionHeading = true
    } = this.config
    const items = Object.entries(options).map(([key, value]) => {
      const labelText = translate(value.labelI18nKey, value.label)
      const hintText = value.hint
        ? translate(value.hintI18nKey, value.hint)
        : undefined

      return {
        id: key,
        value: key,
        text: labelText,
        hint: {
          text: hintText
        }
      }
    })
    items[0].id = payloadKey

    const model = {
      fieldset: {
        legend: {
          text: question,
          isPageHeading: isQuestionHeading,
          classes: isQuestionHeading
            ? 'govuk-fieldset__legend--l'
            : 'govuk-fieldset__legend govuk-fieldset__legend--m'
        }
      },
      name: payloadKey,
      id: payloadKey,
      value: this.value,
      items,
      classes: layout === 'inline' ? 'govuk-radios--inline' : ''
    }

    if (hint) {
      model.hint = { text: translate(this.config.hintI18nKey, hint) }
    }

    if (validate) {
      model.errorMessage = this.validate(translate).errors[payloadKey]
    }
    return Promise.resolve(model)
  }
}
