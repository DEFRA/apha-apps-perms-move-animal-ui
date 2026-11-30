import Joi from 'joi'
import { resolveValidationMessage } from '../validation.js'

/** @import {AnswerViewModelOptions} from '../answer-model.js' */

/**
 * @param {AnswerViewModelOptions['translate']} [translate]
 */
const baseFormSchema = (translate) =>
  Joi.object({
    crumb: Joi.string().required(),
    file: Joi.object().required()
  })
    .required()
    .messages({
      'any.required': resolveValidationMessage(
        {
          message: 'You need to upload your biosecurity map',
          i18nKey: 'tb.biosecurityMap.uploadPlan.validation.required'
        },
        translate
      )
    })

/** @param {AnswerViewModelOptions['translate']} [translate] */
const baseStatus = (translate) => ({
  metadata: Joi.object().required(),
  form: baseFormSchema(translate),
  numberOfRejectedFiles: Joi.number().equal(0)
})

/** @param {AnswerViewModelOptions['translate']} [translate] */
export const finalSchema = (translate) =>
  Joi.object({
    metadata: Joi.object({
      uploadId: Joi.string().required(),
      uploadUrl: Joi.string().required(),
      statusUrl: Joi.string().required()
    }).required(),
    status: Joi.object({
      ...baseStatus(translate),
      uploadStatus: Joi.string().valid('ready').required(),
      form: baseFormSchema(translate).keys({
        file: Joi.object({
          s3Key: Joi.string().required()
        }).required()
      })
    }).required()
  }).required()

/** @param {AnswerViewModelOptions['translate']} [translate] */
export const processingSchema = (translate) =>
  Joi.object({
    metadata: Joi.object({
      uploadId: Joi.string().required(),
      uploadUrl: Joi.string().required(),
      statusUrl: Joi.string().required()
    }).required(),
    status: Joi.object({
      ...baseStatus(translate),
      uploadStatus: Joi.string().required()
    }).optional()
  }).required()
