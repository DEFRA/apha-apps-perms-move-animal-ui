import { config } from '~/src/config/config.js'
import { TextAreaAnswer } from '../text-area/text-area.js'

/** @import {TextAreaConfig} from '../text-area/text-area.js' */

/**
 * @typedef {{ additionalInfo: string }} AdditionalInfoPayload
 */

/**
 * @augments {TextAreaAnswer<AdditionalInfoPayload>}
 */
export class AdditionalInfoAnswer extends TextAreaAnswer {
  /** @returns {TextAreaConfig} */
  static get config() {
    const maxLength = config.get('additionalInfoMaxLength')

    return {
      payloadKey: 'additionalInfo',
      rows: 10,
      validation: {
        maxLength: {
          value: maxLength,
          message: `Your answer must be no longer than ${maxLength} characters`,
          i18nKey: 'tb.destination.additionalInfo.validation.maxLength'
        }
      }
    }
  }
}
