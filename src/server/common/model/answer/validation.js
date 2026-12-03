/** @import { Schema } from 'joi' */
/** @import {AnswerViewModelOptions} from './answer-model.js' */

/**
 * export @typedef {{message: string, i18nKey?: string}} ValidationMessage
 * @typedef {{text: string, visuallyHiddenText?: string}} ValidationError
 * @typedef {{[key:string]: ValidationError}} AnswerErrors
 * export @typedef {{
 *   isValid: boolean,
 *   errors: AnswerErrors
 * }} AnswerValidationResult
 */

/**
 * @param {ValidationMessage | string} validationMessage
 * @param {AnswerViewModelOptions['translate']} [translate]
 * @param {Record<string, unknown>} [params]
 * @returns {string}
 */
export const resolveValidationMessage = (
  validationMessage,
  translate,
  params
) => {
  if (typeof validationMessage === 'string') {
    return validationMessage
  }

  if (!validationMessage.i18nKey || !translate) {
    return validationMessage.message
  }

  return params
    ? translate(validationMessage.i18nKey, validationMessage.message, params)
    : translate(validationMessage.i18nKey, validationMessage.message)
}

/**
 * @param {Schema} schema
 * @param {object} value
 * @param {AnswerViewModelOptions['translate']} [translate]
 * @returns {AnswerValidationResult}
 */
export const validateAnswerAgainstSchema = (schema, value, translate) => {
  const { error } = schema.validate(value, {
    abortEarly: false,
    allowUnknown: true
  })

  if (error === undefined) {
    return { isValid: true, errors: {} }
  } else {
    const errors = error.details?.map((x) => {
      return [
        x.context?.label ?? '',
        {
          text: x.message,
          visuallyHiddenText: buildVisuallyHiddenText(translate)
        }
      ]
    })

    return {
      isValid: false,
      errors: Object.fromEntries(errors ?? [])
    }
  }
}

/**
 * @param {AnswerViewModelOptions['translate']} [translate]
 * @returns {string}
 */
export const buildVisuallyHiddenText = (translate) => {
  const title = translate?.('common.errors.title', 'Error') ?? 'Error'
  return title === '' ? 'Error' : title
}
