import Joi from 'joi'

import { NotImplementedError } from '../../../helpers/not-implemented-error.js'
import { AnswerModel } from '../answer-model.js'
import {
  resolveValidationMessage,
  validateAnswerAgainstSchema
} from '../validation.js'
import { ensureArray } from '../../../helpers/ensure-array.js'

/** @import {AnswerViewModelOptions} from '../answer-model.js' */
/** @import {RawApplicationState} from '~/src/server/common/model/state/state-manager.js' */

/**
 * @param {CheckboxConfig} config
 * @param {AnswerViewModelOptions['translate']} [translate]
 * @returns {Joi.Schema}
 */
const createCheckboxSchema = (config, translate) => {
  const optionSchema = config.validation.dynamicOptions
    ? Joi.string()
    : Joi.string().valid(...Object.keys(config.options))

  let optionsSchema = Joi.array().required().items(optionSchema)

  const { empty } = config.validation
  if (empty) {
    const emptyOptionText = resolveValidationMessage(empty, translate)
    optionsSchema = optionsSchema.min(1).messages({
      'array.min': emptyOptionText
    })
  }

  optionsSchema = optionsSchema
    .custom((value, helpers) => {
      const selectedOptions = value || []
      const exclusiveOptions = selectedOptions.filter(
        (option) => config.options[option]?.exclusive === true
      )

      if (exclusiveOptions.length > 1) {
        return helpers.error('checkbox.multipleExclusive')
      }

      if (exclusiveOptions.length > 0 && selectedOptions.length > 1) {
        return helpers.error('checkbox.exclusive')
      }

      return value
    })
    .messages({
      'checkbox.exclusive':
        config.validation.exclusive?.message ??
        'You cannot select "{{#label}}" with other options',
      'checkbox.multipleExclusive':
        config.validation.multipleExclusive?.message ??
        'You cannot select multiple exclusive options'
    })

  return Joi.object({ [config.payloadKey]: optionsSchema }).required()
}

/**
 * @typedef {{
 *   label: string,
 *   labelI18nKey?: string,
 *   hint?: string,
 *   hintI18nKey?: string,
 *   exclusive?: boolean
 * }} CheckboxOption
 * @typedef {{
 *   payloadKey: string,
 *   options: Record<string, CheckboxOption>,
 *   hint?: string,
 *   hintI18nKey?: string,
 *   isPageHeading? : boolean,
 *   isQuestionHeading? : boolean,
 *   validation: {
 *     dynamicOptions?: boolean,
 *     empty?: { message: string, i18nKey?: string },
 *     exclusive?: {message: string}
 *     multipleExclusive?: {message: string}
 *   }
 * }} CheckboxConfig
 */

/**
 * @typedef {string[]} CheckboxData
 */

/**
 * @template Payload
 * @augments AnswerModel<Payload>
 */
export class CheckboxAnswer extends AnswerModel {
  // eslint-disable-next-line jsdoc/require-returns-check
  /** @returns {CheckboxConfig} */
  get config() {
    return /** @type {any} */ (this.constructor).config
  }

  /** @type {string} */
  get type() {
    const type = 'checkbox'
    return type
  }

  // eslint-disable-next-line jsdoc/require-returns-check
  /** @returns {CheckboxConfig} */
  static get config() {
    throw new NotImplementedError()
  }

  get value() {
    return this._data !== undefined
      ? ensureArray(this._data?.[this.config.payloadKey])
      : undefined
  }

  get template() {
    return 'model/answer/checkbox/checkbox.njk'
  }

  get displayText() {
    return this.getDisplayText()
  }

  /** @param {AnswerViewModelOptions['translate']} [translate] */
  getDisplayText(translate) {
    const data = ensureArray(this._data?.[this.config.payloadKey])

    if (data.length === 0) {
      return translate?.('common.answer.checkbox.none', 'None') ?? 'None'
    }
    return Object.values(data)
      .map((item) => {
        const option = this.config.options[item]
        return translate?.(option.labelI18nKey, option.label) ?? option.label
      })
      .join('\n\n')
  }

  /**
   * @param {AnswerViewModelOptions} options
   */
  async viewModel({ question, validate, translate }) {
    const values = this.value
    const { payloadKey, options, hint, hintI18nKey } = this.config

    const isPageHeading = this.config.isPageHeading ?? true
    const isQuestionHeading = this.config.isQuestionHeading ?? false

    let legendClasses
    if (isPageHeading) {
      legendClasses = 'govuk-fieldset__legend--l'
    } else if (isQuestionHeading) {
      legendClasses = 'govuk-fieldset__legend--m'
    } else {
      legendClasses = ''
    }

    const viewModel = {
      name: payloadKey,
      id: payloadKey,
      fieldset: {
        legend: {
          text: question,
          classes: legendClasses,
          isPageHeading
        }
      },
      items: Object.entries(options).map(([value, option]) => {
        if (value === 'divider') {
          return {
            divider: translate(option.labelI18nKey, option.label)
          }
        }

        const labelText = translate(option.labelI18nKey, option.label)
        const hintText = option.hint
          ? translate(option.hintI18nKey, option.hint)
          : undefined

        const checkboxOption = {
          text: labelText,
          value,
          attributes: {
            'data-testid': `${value}-checkbox`
          },
          checked: (values ?? []).includes(value)
        }

        if (option.exclusive) {
          checkboxOption.behaviour = 'exclusive'
        }

        if (hintText) {
          checkboxOption.hint = {
            text: hintText
          }
        }

        return checkboxOption
      })
    }

    if (hint) {
      viewModel.hint = { text: translate(hintI18nKey, hint) }
    }

    if (validate) {
      viewModel.errorMessage =
        this.validate(translate).errors[this.config.payloadKey]
    }

    return Promise.resolve(viewModel)
  }

  /**
   * @returns {CheckboxData | undefined}
   */
  toState() {
    return ensureArray(this._data?.[this.config.payloadKey])
  }

  /**
   * @param {AnswerViewModelOptions['translate']} [translate]
   */
  validate(translate) {
    /**
     * Here we could be coming from the task list / summary or from the question page:
     *
     * When coming from the task list / summary, this._data will be undefined if that question was never answered (continue clicked and validation passed)
     * and it will be { [key]: value[] | [] } if the question was answered previously
     *
     * When coming from the question page, this._data will always be defined as { [key]: value | undefined }
     * It will have a value (string or array of strings) if the user selected something
     * but if no selection has been made value will be undefined, which we want to pass validation if the question allows it
     *
     */
    const key = this.config.payloadKey
    const dataToValidate =
      key in (this._data ?? {})
        ? {
            [key]: ensureArray(this._data?.[key])
          } // question already answered
        : undefined /// question never answered

    return validateAnswerAgainstSchema(
      createCheckboxSchema(this.config, translate),
      dataToValidate,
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
   * @param {string[] | undefined} state
   * @param {RawApplicationState} [context]
   * @returns {CheckboxAnswer}
   */
  static fromState(state, context) {
    return new this(
      state !== undefined ? { [this.config.payloadKey]: state } : undefined,
      context
    )
  }
}
