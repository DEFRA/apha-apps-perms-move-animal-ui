import Joi from 'joi'
import { AnswerModel } from '../answer-model.js'
import {
  resolveValidationMessage,
  validateAnswerAgainstSchema
} from '../validation.js'
import { NotImplementedError } from '../../../helpers/not-implemented-error.js'

/** @import {AnswerViewModelOptions} from '../answer-model.js' */
/** @import {ValidationMessage} from '../validation.js' */

/**
 * @param {TextConfig} config
 * @param {AnswerViewModelOptions['translate']} [translate]
 * @returns {Joi.Schema}
 */
const textSchema = ({ payloadKey, validation, stripWhitespace }, translate) => {
  let stringValidation = Joi.string().trim().required()

  const emptyMessage = validation.empty
    ? resolveValidationMessage(validation.empty, translate)
    : ''
  const messages = {
    'any.required': emptyMessage,
    'string.empty': emptyMessage,
    'string.max': validation.maxLength
      ? resolveValidationMessage(validation.maxLength, translate)
      : ''
  }

  if (validation.maxLength) {
    stringValidation = stringValidation.max(validation.maxLength.value)
  }

  if (validation.pattern) {
    stringValidation = stringValidation.pattern(validation.pattern.regex)
    messages['string.pattern.base'] = resolveValidationMessage(
      validation.pattern,
      translate
    )
  }

  if (stripWhitespace) {
    stringValidation = stringValidation.replace(whitespaceRegex, '')
  }

  return Joi.object({
    [payloadKey]: stringValidation.messages(messages)
  })
}

const whitespaceRegex = /\s+/g

/**
 * export @typedef {{
 *  payloadKey: string,
 *  stripWhitespace?: boolean,
 *  type?: 'email',               // the default is text, so no need to specify
 *  spellcheck?: false,
 *  characterWidth?: 2 | 4 | 10 | 20,
 *  isPageHeading? : boolean,
 *  autocomplete?: string,
 *  hint?: string,
 *  hintI18nKey?: string,
 *  validation: {
 *    maxLength?: ValidationMessage & { value: number },
 *    empty?: ValidationMessage,
 *    pattern?: ValidationMessage & { regex: RegExp }
 *  }
 * }} TextConfig
 */

/**
 * @typedef {string} TextData
 */

/**
 * @template Payload
 * @augments {AnswerModel<Payload>}
 */
export class TextAnswer extends AnswerModel {
  // eslint-disable-next-line jsdoc/require-returns-check
  /** @returns {TextConfig} */
  get config() {
    return /** @type {any} */ (this.constructor).config
  }

  // eslint-disable-next-line jsdoc/require-returns-check
  /** @returns {TextConfig} */
  static get config() {
    throw new NotImplementedError()
  }

  /**
   * @returns {string | undefined}
   */
  get value() {
    return this._data?.[this.config.payloadKey]
  }

  get displayText() {
    return this.value ?? ''
  }

  get template() {
    return 'model/answer/text/text.njk'
  }

  /**
   * @returns {string | number | undefined}
   */
  toState() {
    let v = this.value?.trim() ?? ''

    if (this.config.stripWhitespace) {
      v = v.replace(whitespaceRegex, '')
    }
    return v
  }

  /**
   * @param {AnswerViewModelOptions['translate']} [translate]
   */
  validate(translate) {
    return validateAnswerAgainstSchema(
      textSchema(this.config, translate),
      this._data ?? {},
      translate
    )
  }

  /**
   * @param {AnswerViewModelOptions} options
   */
  async viewModel({ validate, question, translate }) {
    const {
      payloadKey,
      type,
      spellcheck,
      autocomplete,
      characterWidth,
      hint,
      hintI18nKey
    } = this.config

    const isPageHeading = this.config.isPageHeading ?? true

    const viewModel = {
      label: {
        text: question,
        classes: isPageHeading ? 'govuk-label--l' : 'govuk-label--m',
        isPageHeading
      },
      id: payloadKey,
      name: payloadKey,
      value: this.value
    }

    if (characterWidth) {
      viewModel.classes = `govuk-input--width-${characterWidth}`
    }

    if (autocomplete) {
      viewModel.autocomplete = autocomplete
    }

    if (type) {
      viewModel.type = type
    }

    if (hint) {
      viewModel.hint = {
        text: translate(hintI18nKey, hint)
      }
    }

    if (spellcheck === false) {
      viewModel.spellcheck = false
    }

    if (validate) {
      viewModel.errorMessage = this.validate(translate).errors[payloadKey]
    }

    return Promise.resolve(viewModel)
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
   * @param {string | number | undefined} state
   * @returns {TextAnswer}
   */
  static fromState(state) {
    return new this(
      state !== undefined ? { [this.config.payloadKey]: state } : {}
    )
  }
}
