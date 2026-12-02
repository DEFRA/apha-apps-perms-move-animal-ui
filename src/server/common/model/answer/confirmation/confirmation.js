import { CheckboxAnswer } from '../checkbox/checkbox.js'
/** @import {CheckboxConfig, CheckboxData} from '../checkbox/checkbox.js' */
const checkboxEmptyError = 'You need to tick a declaration box'

/** @typedef {{ confirmation: CheckboxData }} ConfirmationPayload */

/** @type {CheckboxConfig} */
const config = {
  payloadKey: 'confirmation',
  isPageHeading: false,
  options: {
    confirm: {
      exclusive: true,
      label:
        'My farm or premises details are correct to the best of my knowledge',
      labelI18nKey: 'common.checkAnswers.declaration.options.confirm'
    },
    divider: {
      label: 'or',
      labelI18nKey: 'common.checkAnswers.declaration.options.divider'
    },
    other: {
      exclusive: true,
      label:
        'I am submitting for someone else and confirm the details given are correct to the best of my knowledge',
      labelI18nKey: 'common.checkAnswers.declaration.options.other'
    }
  },
  validation: {
    empty: {
      message: checkboxEmptyError,
      i18nKey: 'common.checkAnswers.declaration.validation.empty'
    }
  }
}

export class ConfirmationAnswer extends CheckboxAnswer {
  static config = config
}
