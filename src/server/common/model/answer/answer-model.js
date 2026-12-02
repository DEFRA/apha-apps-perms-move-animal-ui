import { NotImplementedError } from '../../helpers/not-implemented-error.js'
import { escapeHtml } from '../../helpers/escape-text.js'
/** @import {AnswerErrors, AnswerValidationResult} from './validation.js' */
/** @import {RawApplicationState} from '../state/state-manager.js' */
/** @import {Logger} from 'pino' */

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsdoc/require-returns-check */

/**
 * @typedef {{ href: string, text: string }} ViewErrorMessage
 * @typedef {{ type: string, value: any, displayText: string }} AnswerData
 */

/**
 * @template Payload
 * @class AnswerModel<Payload>
 */
export class AnswerModel {
  /** @type {Payload | undefined } */
  _data

  /** @type {RawApplicationState | undefined} */
  _context

  /** @type {string} */
  get type() {
    const type = 'text'
    return type
  }

  /** @returns {AnswerData} */
  get data() {
    return {
      type: this.type,
      value: this.toState(),
      displayText: this.displayText
    }
  }

  /**
   * @param {Payload} [data]
   * @param {RawApplicationState} [context]
   */
  constructor(data, context) {
    this._data = data === undefined ? undefined : this._extractFields(data)
    this._context = context
    Object.seal(this)
  }

  /**
   * @returns {unknown}
   */
  get value() {
    throw new NotImplementedError()
  }

  toState() {
    throw new NotImplementedError()
  }

  /**
   * @param {Payload} _data
   * @returns {Payload}
   */
  _extractFields(_data) {
    throw new NotImplementedError()
  }

  /**
   * @param {AnswerViewModelOptions['translate']} [_translate]
   * @returns {AnswerValidationResult}
   */
  validate(_translate) {
    throw new NotImplementedError()
  }

  /**
   * Validation that depends on an external service. Only called once
   * validate() has passed.
   * @param {Logger} _logger
   * @param {AnswerViewModelOptions['translate']} [_translate]
   * @returns {Promise<AnswerValidationResult>}
   */
  validateExternally(_logger, _translate) {
    return Promise.resolve({ isValid: true, errors: {} })
  }

  /**
   * @param {AnswerErrors} errors
   * @param {AnswerViewModelOptions['translate']} _translate
   * @returns {AnswerErrors}
   */
  localiseExternalErrors(errors, _translate) {
    return errors
  }

  /*
   * @param {AnswerErrors} errors
   * @returns {ViewErrorMessage[]}
   */
  static errorMessages(errors) {
    return Object.entries(errors).map(([key, value]) => ({
      text: value.text,
      href: `#${key}`
    }))
  }

  /**
   * @returns {string}
   */
  get displayText() {
    throw new NotImplementedError()
  }

  /**
   * @param {AnswerViewModelOptions['translate']} [_translate]
   * @param {string} [_locale]
   * @returns {string}
   */
  getDisplayText(_translate, _locale) {
    return this.displayText
  }

  /**
   * @returns {string}
   */
  get html() {
    return this.getHtml()
  }

  /**
   * @param {AnswerViewModelOptions['translate']} [translate]
   * @param {string} [locale]
   * @returns {string}
   */
  getHtml(translate, locale) {
    return (
      escapeHtml(this.getDisplayText(translate, locale))?.replace(
        /\r?\n/g,
        '<br />'
      ) ?? ''
    )
  }

  /**
   * @param {AnswerViewModelOptions} _options
   * @returns {Promise<any>}
   */
  async viewModel(_options) {
    return Promise.resolve({})
  }

  /**
   * @returns {string}
   */
  get template() {
    throw new NotImplementedError()
  }

  /**
   * @param {unknown} _data
   * @param {RawApplicationState} [_context]
   * @returns {unknown}
   */
  static fromState(_data, _context) {
    throw new NotImplementedError()
  }
}

/* eslint-disable jsdoc/valid-types */
/**
 * @template Payload
 * @typedef {{
 *   new(data?: Payload, context?: RawApplicationState): AnswerModel<Payload>;
 *   fromState(data: any, context?: RawApplicationState): AnswerModel<Payload>;
 *   errorMessages(errors: AnswerErrors): ViewErrorMessage[];
 * }} AnswerModelClass
 */
/* eslint-enable jsdoc/valid-types */

/**
 * @typedef {{[key:string]: string | undefined}} RawPayload
 */

/**
 * @typedef {{
 *   validate?: boolean,
 *   question: string,
 *   errors?: AnswerErrors,
 *   translate: (key: string | undefined, fallback: string, params?: Record<string, unknown>) => string
 * }} AnswerViewModelOptions
 */
