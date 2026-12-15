import { fallbackTranslate } from '../../../test-helpers/translate.js'
import { NotImplementedError } from '../../../helpers/not-implemented-error.js'
import { TextAreaAnswer } from './text-area.js'
/** @import {TextAreaConfig} from './text-area.js' */

const maxLengthError = 'TextArea exceeds maximum length (40)'
const question = 'Enter your answer?'

/** @type {TextAreaConfig} */
const optionalTextAreaConfig = {
  payloadKey: 'textAreaPayload',
  validation: {
    maxLength: { value: 40, message: maxLengthError }
  }
}

const requiredTextAreaConfig = {
  ...optionalTextAreaConfig,
  validation: {
    ...optionalTextAreaConfig.validation,
    empty: { message: 'TextArea must not be empty' }
  }
}

class TestOptionalTextAreaAnswer extends TextAreaAnswer {
  static config = optionalTextAreaConfig
}

class TestRequiredTextAreaAnswer extends TextAreaAnswer {
  static config = requiredTextAreaConfig
}

const validPayload = {
  textAreaPayload: 'some textArea'
}

const longAnswer = new Array(41).fill('a').join('')
const invalidPayload = {
  textAreaPayload: longAnswer
}

describe('TextAreaAnswer.new', () => {
  it('should strip away any irrelevant values', () => {
    const payload = { ...validPayload, nextPage: '/other/page' }
    const textAreaAnswer = new TestOptionalTextAreaAnswer(payload)

    expect(textAreaAnswer._data).toEqual(validPayload)
  })
})

describe('TextAreaAnswer.validate', () => {
  it.each([
    { value: '', message: 'Translated empty', fallback: 'Enter text' },
    { value: '12345', message: 'Translated maximum', fallback: 'Too long' },
    { value: 'abc', message: 'Translated pattern', fallback: 'Enter digits' }
  ])(
    'should translate the error for "$value"',
    ({ value, message, fallback }) => {
      class TranslatedTextAreaAnswer extends TextAreaAnswer {
        static config = {
          payloadKey: 'textAreaPayload',
          validation: {
            maxLength: { value: 4, message: 'Too long', i18nKey: 'test.max' },
            empty: { message: 'Enter text', i18nKey: 'test.empty' },
            pattern: {
              regex: /^\d+$/,
              message: 'Enter digits',
              i18nKey: 'test.pattern'
            }
          }
        }
      }
      const translations = {
        'test.max': 'Translated maximum',
        'test.empty': 'Translated empty',
        'test.pattern': 'Translated pattern'
      }
      const translate = jest.fn(
        (key, defaultMessage) => translations[key] ?? defaultMessage
      )
      const answer = new TranslatedTextAreaAnswer({ textAreaPayload: value })

      expect(answer.validate(translate).errors.textAreaPayload.text).toBe(
        message
      )
      expect(answer.validate().errors.textAreaPayload.text).toBe(fallback)
    }
  )

  it('should pass the max length to the translation', () => {
    class TranslatedTextAreaAnswer extends TextAreaAnswer {
      static config = {
        payloadKey: 'textAreaPayload',
        validation: {
          maxLength: { value: 4, message: 'Too long', i18nKey: 'test.max' }
        }
      }
    }
    const translate = jest.fn((_key, fallback) => fallback)

    new TranslatedTextAreaAnswer({ textAreaPayload: '12345' }).validate(
      translate
    )

    expect(translate).toHaveBeenCalledWith('test.max', 'Too long', { value: 4 })
  })

  it('should error if max length is exceeded', () => {
    const textAreaAnswer = new TestOptionalTextAreaAnswer({
      textAreaPayload: longAnswer
    })
    const { isValid, errors } = textAreaAnswer.validate()

    expect(isValid).toBe(false)
    expect(errors).toMatchObject({
      textAreaPayload: {
        text: optionalTextAreaConfig.validation.maxLength.message
      }
    })
  })

  it('should error if max length is exceeded with a whitespace-filled string, if stripWhitespace is not', () => {
    const whitespace = new Array(40).fill(' ').join('')
    const textAreaAnswer = new TestOptionalTextAreaAnswer({
      textAreaPayload: `a${whitespace}z`
    })
    const { isValid, errors } = textAreaAnswer.validate()

    expect(isValid).toBe(false)
    expect(errors).toMatchObject({
      textAreaPayload: {
        text: optionalTextAreaConfig.validation.maxLength.message
      }
    })
  })

  it('should not error if the max length is exceeded after trimming input', () => {
    const whitespace = new Array(25).fill(' ').join('')
    const textAreaAnswer = new TestOptionalTextAreaAnswer({
      textAreaPayload: `${whitespace}a${whitespace}`
    })
    const { isValid, errors } = textAreaAnswer.validate()

    expect(isValid).toBe(true)
    expect(errors).toMatchObject({})
  })

  describe('when the field is optional (default behaviour)', () => {
    it('should not error if the input is an empty string', () => {
      const textAreaAnswer = new TestOptionalTextAreaAnswer({
        textAreaPayload: ''
      })
      const { isValid, errors } = textAreaAnswer.validate()

      expect(isValid).toBe(true)
      expect(errors).toMatchObject({})
    })

    it('should still error if the input is empty via being undefined', () => {
      const textAreaAnswer = new TestOptionalTextAreaAnswer({
        textAreaPayload: null
      })

      expect(textAreaAnswer.validate().isValid).toBe(false)
    })

    it('should still error if the input is undefined', () => {
      const textAreaAnswer = new TestOptionalTextAreaAnswer({
        textAreaPayload: undefined
      })

      expect(textAreaAnswer.validate().isValid).toBe(false)
    })
  })

  describe('when the field cannot be empty', () => {
    it('should error if the input is empty', () => {
      const textAreaAnswer = new TestRequiredTextAreaAnswer({
        textAreaPayload: ''
      })
      const { isValid, errors } = textAreaAnswer.validate()

      expect(isValid).toBe(false)
      expect(errors).toMatchObject({
        textAreaPayload: {
          text: requiredTextAreaConfig.validation.empty.message
        }
      })
    })

    it('should error if the input is empty via being undefined', () => {
      const textAreaAnswer = new TestRequiredTextAreaAnswer()
      const { isValid, errors } = textAreaAnswer.validate()

      expect(isValid).toBe(false)
      expect(errors).toMatchObject({
        textAreaPayload: {
          text: requiredTextAreaConfig.validation.empty.message
        }
      })
    })

    it('should error if the input is undefined', () => {
      const textAreaAnswer = new TestRequiredTextAreaAnswer({
        textAreaPayload: undefined
      })
      const { isValid, errors } = textAreaAnswer.validate()

      expect(isValid).toBe(false)
      expect(errors).toMatchObject({
        textAreaPayload: {
          text: requiredTextAreaConfig.validation.empty.message
        }
      })
    })
  })

  describe('TextAreaAnswer.validate with pattern', () => {
    const regexValidationMessage = 'TextArea must conform to regex'

    class PatternValidationTextAreaAnswer extends TextAreaAnswer {
      static config = {
        ...optionalTextAreaConfig,
        validation: {
          ...optionalTextAreaConfig.validation,
          pattern: { regex: /^[0-9]+$/, message: regexValidationMessage }
        }
      }
    }

    it('should return an error for a regex pattern, if one is provided', () => {
      const textAreaAnswer = new PatternValidationTextAreaAnswer({
        textAreaPayload: 'all letters, actually'
      })
      const { isValid, errors } = textAreaAnswer.validate()

      expect(isValid).toBe(false)
      expect(errors).toMatchObject({
        textAreaPayload: { text: regexValidationMessage }
      })
    })

    it('should return an valid if the regex pattern is matched', () => {
      const textAreaAnswer = new PatternValidationTextAreaAnswer({
        textAreaPayload: '12345'
      })
      const { isValid, errors } = textAreaAnswer.validate()

      expect(isValid).toBe(true)
      expect(errors).toMatchObject({})
    })

    it('should trim the string first, before validating', () => {
      const textAreaAnswer = new PatternValidationTextAreaAnswer({
        textAreaPayload: '  12345  '
      })
      const { isValid, errors } = textAreaAnswer.validate()

      expect(isValid).toBe(true)
      expect(errors).toMatchObject({})
    })
  })
})

describe('TextAreaAnswer.toState', () => {
  it('should replace missing data with blank string', () => {
    const textAreaAnswer = new TestOptionalTextAreaAnswer({})
    const data = textAreaAnswer.toState()

    expect(data).toBe('')
  })

  it('should pass through valid data unaltered', () => {
    const textAreaAnswer = new TestOptionalTextAreaAnswer(validPayload)
    const data = textAreaAnswer.toState()

    expect(data).toEqual(validPayload.textAreaPayload)
  })

  it('should trim whitespace', () => {
    const textAreaAnswer = new TestOptionalTextAreaAnswer({
      textAreaPayload: '  test value '
    })

    expect(textAreaAnswer.toState()).toBe('test value')
  })
})

describe('TextAreaAnswer.fromState', () => {
  it('should return just the value from the payload', () => {
    const textAreaAnswer = new TestOptionalTextAreaAnswer(validPayload)
    const state = textAreaAnswer.toState()
    expect(TestOptionalTextAreaAnswer.fromState(state).value).toEqual(
      validPayload.textAreaPayload
    )
  })

  it('should return an undefined value if the state is undefined', () => {
    expect(
      TestOptionalTextAreaAnswer.fromState(undefined).value
    ).toBeUndefined()
  })

  it('should return an empty object if the state is undefined', () => {
    expect(TestOptionalTextAreaAnswer.fromState(undefined)._data).toEqual({})
  })
})

describe('TestAnswer.displayText', () => {
  it('should return the value if present', () => {
    const textAreaAnswer = new TestOptionalTextAreaAnswer(validPayload)
    expect(textAreaAnswer.displayText).toBe(validPayload.textAreaPayload)
  })

  it('should return an empty string if payload is not present', () => {
    const textAreaAnswer = new TestOptionalTextAreaAnswer({})
    expect(textAreaAnswer.displayText).toBe('')
  })
})

describe('TestAnswer.viewModel (without any extra options)', () => {
  const textAreaAnswer = new TestOptionalTextAreaAnswer(invalidPayload)

  it('should not translate or render a hint when none is configured', async () => {
    const translate = jest.fn()
    const viewModel = await textAreaAnswer.viewModel({ question, translate })

    expect(viewModel.hint).toBeUndefined()
    expect(translate).not.toHaveBeenCalled()
  })

  it('should return data to render without errors (if validate is false)', async () => {
    expect(
      await textAreaAnswer.viewModel({
        translate: fallbackTranslate,
        validate: false,
        question
      })
    ).toEqual({
      label: {
        text: question,
        classes: 'govuk-label--l',
        isPageHeading: true
      },
      id: 'textAreaPayload',
      name: 'textAreaPayload',
      value: textAreaAnswer.value
    })
  })

  it('should return data to render with errors (if validate is true)', async () => {
    expect(
      await textAreaAnswer.viewModel({
        translate: fallbackTranslate,
        validate: true,
        question
      })
    ).toEqual({
      label: {
        text: question,
        classes: 'govuk-label--l',
        isPageHeading: true
      },
      id: 'textAreaPayload',
      name: 'textAreaPayload',
      value: textAreaAnswer.value,
      errorMessage: { text: maxLengthError, visuallyHiddenText: 'Error' }
    })
  })
})

describe('TestAnswer.viewModel (with all optional options)', () => {
  /** @type {TextAreaConfig} */
  const textAreaConfigWithExtraOptions = {
    ...optionalTextAreaConfig,
    isPageHeading: false,
    autocomplete: 'input-data',
    spellcheck: false,
    rows: 10,
    hint: 'Enter the data'
  }

  class ExtraOptionsTextAreaAnswer extends TextAreaAnswer {
    static config = textAreaConfigWithExtraOptions
  }
  const textAreaAnswer = new ExtraOptionsTextAreaAnswer(invalidPayload)

  const expectedViewModel = {
    label: {
      text: question,
      classes: 'govuk-label--m',
      isPageHeading: false
    },
    id: 'textAreaPayload',
    name: 'textAreaPayload',
    hint: { text: 'Enter the data' },
    spellcheck: false,
    autocomplete: 'input-data',
    rows: 10,
    value: textAreaAnswer.value
  }

  it('should use the hint fallback when no key is configured', async () => {
    const translate = jest.fn((_key, fallback) => fallback)
    const viewModel = await textAreaAnswer.viewModel({ question, translate })

    expect(viewModel.hint).toEqual({ text: 'Enter the data' })
    expect(translate).toHaveBeenCalledWith(undefined, 'Enter the data')
  })

  it('should return data to render without errors (if validate is false)', async () => {
    expect(
      await textAreaAnswer.viewModel({
        translate: fallbackTranslate,
        validate: false,
        question
      })
    ).toEqual(expectedViewModel)
  })

  it('should return data to render with errors (if validate is true)', async () => {
    expect(
      await textAreaAnswer.viewModel({
        translate: fallbackTranslate,
        validate: true,
        question
      })
    ).toEqual({
      ...expectedViewModel,
      errorMessage: { text: maxLengthError, visuallyHiddenText: 'Error' }
    })
  })
})

describe('TextAreaAnswer.viewModel hint translation', () => {
  class TranslatedHintTextAreaAnswer extends TextAreaAnswer {
    static config = {
      ...optionalTextAreaConfig,
      hint: 'Enter the data',
      hintI18nKey: 'test.textArea.hint'
    }
  }

  it('should translate the hint using its key and fallback', async () => {
    const translate = jest.fn().mockReturnValue('Translated hint')
    const answer = new TranslatedHintTextAreaAnswer(validPayload)
    const viewModel = await answer.viewModel({ question, translate })

    expect(translate).toHaveBeenCalledWith(
      'test.textArea.hint',
      'Enter the data'
    )
    expect(viewModel.hint).toEqual({ text: 'Translated hint' })
  })
})

describe('TextAreaAnswer.template', () => {
  it('should return the textArea model template', () => {
    const textArea = new TestOptionalTextAreaAnswer(validPayload)
    expect(textArea.template).toBe('model/answer/text-area/text-area.njk')
  })
})

describe('TextAreaAnswer.config', () => {
  it('should throw NotImplementedError for base class static config', () => {
    expect(() => TextAreaAnswer.config).toThrow(NotImplementedError)
  })
})
