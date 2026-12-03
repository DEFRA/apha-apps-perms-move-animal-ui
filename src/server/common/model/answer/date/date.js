import { AnswerModel } from '../answer-model.js'
import { NotImplementedError } from '../../../helpers/not-implemented-error.js'
import {
  isFutureDate,
  isPastDate,
  MONTH_DAYS,
  toBSTDate,
  YEAR_MONTHS
} from './date-utils.js'
import {
  allFieldsError,
  fieldError,
  isDigits,
  isFourDigits,
  isMissing,
  isZeroPaddedDigitBetween,
  isValidDate
} from './date-validation-utils.js'
import {
  buildVisuallyHiddenText,
  resolveValidationMessage
} from '../validation.js'

/** @import {AnswerViewModelOptions} from '../answer-model.js' */
/** @import {AnswerValidationResult, ValidationMessage} from '../validation.js' */
/** @import {DateData} from './date-utils.js' */

/**
 * export @typedef {{
 *  isPageHeading?: boolean,
 *  hint: string,
 *  hintI18nKey?: string,
 *  validation: {
 *    missingDate: ValidationMessage,
 *    missingDay: ValidationMessage,
 *    missingMonth: ValidationMessage,
 *    missingYear: ValidationMessage,
 *    invalidDay: ValidationMessage,
 *    invalidMonth: ValidationMessage,
 *    invalidYear: ValidationMessage,
 *    invalidDate: ValidationMessage,
 *    nonFourDigitYear: ValidationMessage,
 *    futureDate?: ValidationMessage,
 *    pastDate?: ValidationMessage
 *  }
 * }} DateConfig
 */

/**
 * @typedef {AnswerValidationResult & {subfields: (keyof DateData)[]}} ValidationResultWithSubfields
 */

/**
 * @typedef {{day: string, month: string, year: string}} CompleteDateFields
 */

/**
 * @augments {AnswerModel<DateData>}
 */
export class DateAnswer extends AnswerModel {
  get type() {
    const type = 'date'
    return type
  }

  // eslint-disable-next-line jsdoc/require-returns-check
  /** @returns {DateConfig} */
  get config() {
    return /** @type {any} */ (this.constructor).config
  }

  // eslint-disable-next-line jsdoc/require-returns-check
  /** @returns {DateConfig} */
  static get config() {
    throw new NotImplementedError()
  }

  /**
   * @returns {DateData | undefined}
   */
  get value() {
    return this._data
  }

  get displayText() {
    return this.getDisplayText()
  }

  /**
   * @param {AnswerViewModelOptions['translate']} [_translate]
   * @param {string} [locale]
   * @returns {string}
   */
  getDisplayText(_translate, locale) {
    const date = toBSTDate(this.value)
    return `${date.getDate()} ${date.toLocaleString(locale ?? 'default', { month: 'long' })} ${date.getFullYear()}`
  }

  get template() {
    return 'model/answer/date/date.njk'
  }

  /**
   * @returns {DateData}
   */
  toState() {
    const day = this.value?.day
    const month = this.value?.month
    const year = this.value?.year

    return {
      day: day !== undefined ? Number(day.trim()).toString() : '',
      month: month !== undefined ? Number(month.trim()).toString() : '',
      year: year !== undefined ? year.trim() : ''
    }
  }

  /**
   * @param {AnswerViewModelOptions['translate']} [translate]
   * @returns {ValidationResultWithSubfields}
   */
  validate(translate) {
    const { validation } = this.config

    if (this.value === undefined) {
      return allFieldsError(
        resolveValidationMessage(validation.missingDate, translate)
      )
    }

    const fields = {
      year: this.value.year?.trim() ?? '',
      month: this.value.month?.trim() ?? '',
      day: this.value.day?.trim() ?? ''
    }

    const missingFieldError = this._validateMissingFields(fields, translate)
    if (missingFieldError) {
      return missingFieldError
    }

    const invalidFieldError = this._validateFieldFormats(fields, translate)
    if (invalidFieldError) {
      return invalidFieldError
    }

    return this._validateDate(fields, this.value, translate)
  }

  /**
   * @param {CompleteDateFields} fields
   * @param {AnswerViewModelOptions['translate']} [translate]
   * @returns {ValidationResultWithSubfields | undefined}
   */
  _validateMissingFields({ day, month, year }, translate) {
    const isMissingDay = isMissing(day)
    const isMissingMonth = isMissing(month)
    const isMissingYear = isMissing(year)

    if (isMissingDay && isMissingMonth && isMissingYear) {
      return allFieldsError(
        resolveValidationMessage(this.config.validation.missingDate, translate)
      )
    }
    if (isMissingDay) {
      return fieldError(
        'day',
        resolveValidationMessage(this.config.validation.missingDay, translate)
      )
    }
    if (isMissingMonth) {
      return fieldError(
        'month',
        resolveValidationMessage(this.config.validation.missingMonth, translate)
      )
    }
    if (isMissingYear) {
      return fieldError(
        'year',
        resolveValidationMessage(this.config.validation.missingYear, translate)
      )
    }

    return undefined
  }

  /**
   * @param {CompleteDateFields} fields
   * @param {AnswerViewModelOptions['translate']} [translate]
   * @returns {ValidationResultWithSubfields | undefined}
   */
  _validateFieldFormats({ day, month, year }, translate) {
    const { validation } = this.config

    if (!isZeroPaddedDigitBetween(day, 1, MONTH_DAYS)) {
      return fieldError(
        'day',
        resolveValidationMessage(validation.invalidDay, translate)
      )
    }

    if (!isZeroPaddedDigitBetween(month, 1, YEAR_MONTHS)) {
      return fieldError(
        'month',
        resolveValidationMessage(validation.invalidMonth, translate)
      )
    }

    if (!isDigits(year)) {
      return fieldError(
        'year',
        resolveValidationMessage(validation.invalidYear, translate)
      )
    }
    if (!isFourDigits(year)) {
      return fieldError(
        'year',
        resolveValidationMessage(validation.nonFourDigitYear, translate)
      )
    }

    return undefined
  }

  /**
   * @param {CompleteDateFields} fields
   * @param {DateData} originalFields
   * @param {AnswerViewModelOptions['translate']} [translate]
   * @returns {ValidationResultWithSubfields}
   */
  _validateDate(fields, originalFields, translate) {
    const { validation } = this.config

    if (!isValidDate(fields)) {
      return allFieldsError(
        resolveValidationMessage(validation.invalidDate, translate)
      )
    }

    if (validation.futureDate && isFutureDate(originalFields)) {
      return allFieldsError(
        resolveValidationMessage(validation.futureDate, translate)
      )
    }

    if (validation.pastDate && isPastDate(originalFields)) {
      return allFieldsError(
        resolveValidationMessage(validation.pastDate, translate)
      )
    }

    return {
      isValid: true,
      errors: {},
      subfields: []
    }
  }

  /**
   * @param {AnswerViewModelOptions} options
   */
  async viewModel({ validate, question, translate }) {
    const {
      isValid,
      errors = {},
      subfields = []
    } = validate ? this.validate(translate) : { isValid: true }

    const classesWithErrors = (subfieldErroring, originalClasses) => {
      return subfieldErroring
        ? `${originalClasses} govuk-input--error`
        : originalClasses
    }

    const errorMessage = isValid
      ? {}
      : {
          text:
            errors['date-day']?.text ??
            errors['date-month']?.text ??
            errors['date-year']?.text,
          visuallyHiddenText: buildVisuallyHiddenText(translate)
        }

    const isPageHeading = this.config.isPageHeading ?? true
    const { hint, hintI18nKey } = this.config

    const viewModel = {
      fieldset: {
        legend: {
          text: question,
          classes: isPageHeading
            ? 'govuk-fieldset__legend--l'
            : 'govuk-fieldset__legend--m',
          isPageHeading
        }
      },
      id: 'date',
      hint: {
        text: translate(hintI18nKey, hint)
      },
      items: [
        {
          classes: classesWithErrors(
            subfields.includes('day'),
            'govuk-input--width-2'
          ),
          name: 'day',
          label: translate('common.answer.date.day', 'Day'),
          value: this.value?.day
        },
        {
          classes: classesWithErrors(
            subfields.includes('month'),
            'govuk-input--width-2'
          ),
          name: 'month',
          label: translate('common.answer.date.month', 'Month'),
          value: this.value?.month
        },
        {
          classes: classesWithErrors(
            subfields.includes('year'),
            'govuk-input--width-4'
          ),
          name: 'year',
          label: translate('common.answer.date.year', 'Year'),
          value: this.value?.year
        }
      ]
    }

    if (validate) {
      viewModel.errorMessage = errorMessage
    }

    return Promise.resolve(viewModel)
  }

  /**
   * @param {DateData} fields
   */
  _extractFields({ day, month, year }) {
    return /** @type {DateData} */ ({ day, month, year })
  }

  /**
   * @param {DateData| undefined} state
   * @returns {DateAnswer}
   */
  static fromState(state) {
    return new this(state)
  }
}
