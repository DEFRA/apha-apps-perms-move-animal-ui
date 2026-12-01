import { fallbackTranslate } from '../../../test-helpers/translate.js'
import { TextAnswer } from './text.js'
/** @import {TextConfig} from './text.js' */

const maxLengthError = 'Text exceeds maximum length (40)'
const maxLengthErrorObject = {
  text: maxLengthError,
  visuallyHiddenText: 'Error'
}
const question = 'Enter your answer?'

/** @type {TextConfig} */
const textConfig = {
  payloadKey: 'textPayload',
  validation: {
    maxLength: { value: 40, message: maxLengthError },
    empty: { message: 'Text must not be empty' }
  }
}

class TestTextAnswer extends TextAnswer {
  static config = textConfig
}

class NoWhitespaceTextAnswer extends TextAnswer {
  static config = {
    ...textConfig,
    stripWhitespace: true
  }
}

const validPayload = {
  textPayload: 'some text'
}

const longAnswer = new Array(41).fill('a').join('')
const invalidPayload = {
  textPayload: longAnswer
}

describe('TextAnswer.new', () => {
  it('should strip away any irrelevant values', () => {
    const payload = { ...validPayload, nextPage: '/other/page' }
    const textAnswer = new TestTextAnswer(payload)

    expect(textAnswer._data).toEqual(validPayload)
  })
})

describe('TextAnswer.validate', () => {
  describe('validation translations', () => {
    class TranslatedTextAnswer extends TextAnswer {
      static config = {
        payloadKey: 'textPayload',
        validation: {
          empty: { message: 'Enter text', i18nKey: 'test.empty' },
          maxLength: { value: 4, message: 'Too long', i18nKey: 'test.max' },
          pattern: {
            regex: /^\d+$/,
            message: 'Enter digits',
            i18nKey: 'test.pattern'
          }
        }
      }
    }

    const translations = {
      'test.empty': 'Translated empty',
      'test.max': 'Translated maximum',
      'test.pattern': 'Translated pattern'
    }
    const translate = (key, fallback) => translations[key] ?? fallback

    it.each([
      { value: '', message: 'Translated empty', fallback: 'Enter text' },
      { value: undefined, message: 'Translated empty', fallback: 'Enter text' },
      { value: '12345', message: 'Translated maximum', fallback: 'Too long' },
      { value: 'abc', message: 'Translated pattern', fallback: 'Enter digits' }
    ])(
      'should translate the error for $value',
      async ({ value, message, fallback }) => {
        const answer = new TranslatedTextAnswer({ textPayload: value })

        expect(answer.validate(translate).errors.textPayload.text).toBe(message)
        expect(answer.validate().errors.textPayload.text).toBe(fallback)
        const viewModel = await answer.viewModel({
          question,
          validate: true,
          translate
        })
        expect(viewModel.errorMessage.text).toBe(message)
      }
    )
  })

  it('should error if max length is exceeded', () => {
    const textAnswer = new TestTextAnswer({
      textPayload: longAnswer
    })
    const { isValid, errors } = textAnswer.validate()

    expect(isValid).toBe(false)
    expect(errors).toEqual({
      textPayload: maxLengthErrorObject
    })
  })

  it('should error if max length is exceeded with a whitespace-filled string, if stripWhitespace is not', () => {
    const whitespace = new Array(40).fill(' ').join('')
    const textAnswer = new TestTextAnswer({
      textPayload: `a${whitespace}z`
    })
    const { isValid, errors } = textAnswer.validate()

    expect(isValid).toBe(false)
    expect(errors).toEqual({
      textPayload: maxLengthErrorObject
    })
  })

  it('should not error if the max length is exceeded after trimming input', () => {
    const whitespace = new Array(25).fill(' ').join('')
    const textAnswer = new TestTextAnswer({
      textPayload: `${whitespace}a${whitespace}`
    })
    const { isValid, errors } = textAnswer.validate()

    expect(isValid).toBe(true)
    expect(errors).toEqual({})
  })

  it('should not error if max length is exceeded, after stripping whitespace (if configured)', () => {
    const whitespace = new Array(40).fill(' ').join('')
    const textAnswer = new NoWhitespaceTextAnswer({
      textPayload: `a${whitespace}z`
    })
    const { isValid, errors } = textAnswer.validate()

    expect(isValid).toBe(true)
    expect(errors).toEqual({})
  })

  it('should error if the input is empty', () => {
    const textAnswer = new TestTextAnswer({ textPayload: '' })
    const { isValid, errors } = textAnswer.validate()

    expect(isValid).toBe(false)
    expect(errors).toEqual({
      textPayload: {
        text: textConfig.validation.empty?.message,
        visuallyHiddenText: 'Error'
      }
    })
  })

  it('should error if the input is empty via being undefined', () => {
    const textAnswer = new TestTextAnswer()
    const { isValid, errors } = textAnswer.validate()

    expect(isValid).toBe(false)
    expect(errors).toEqual({
      textPayload: {
        text: textConfig.validation.empty?.message,
        visuallyHiddenText: 'Error'
      }
    })
  })

  it('should error if the input is undefined', () => {
    const textAnswer = new TestTextAnswer({ textPayload: undefined })
    const { isValid, errors } = textAnswer.validate()

    expect(isValid).toBe(false)
    expect(errors).toEqual({
      textPayload: {
        text: textConfig.validation.empty?.message,
        visuallyHiddenText: 'Error'
      }
    })
  })

  describe('TextAnswer.validate with pattern', () => {
    const regexValidationMessage = 'Text must conform to regex'

    class PatternValidationTextAnswer extends TextAnswer {
      static config = {
        ...textConfig,
        validation: {
          ...textConfig.validation,
          pattern: { regex: /^[0-9]+$/, message: regexValidationMessage }
        }
      }
    }

    it('should return an error for a regex pattern, if one is provided', () => {
      const textAnswer = new PatternValidationTextAnswer({
        textPayload: 'all letters, actually'
      })
      const { isValid, errors } = textAnswer.validate()

      expect(isValid).toBe(false)
      expect(errors).toEqual({
        textPayload: {
          text: regexValidationMessage,
          visuallyHiddenText: 'Error'
        }
      })
    })

    it('should return an valid if the regex pattern is matched', () => {
      const textAnswer = new PatternValidationTextAnswer({
        textPayload: '12345'
      })
      const { isValid, errors } = textAnswer.validate()

      expect(isValid).toBe(true)
      expect(errors).toEqual({})
    })

    it('should trim the string first, before validating', () => {
      const textAnswer = new PatternValidationTextAnswer({
        textPayload: '  12345  '
      })
      const { isValid, errors } = textAnswer.validate()

      expect(isValid).toBe(true)
      expect(errors).toEqual({})
    })
  })
})

describe('TextAnswer.toState', () => {
  it('should replace missing data with blank string', () => {
    const textAnswer = new TestTextAnswer({})
    const data = textAnswer.toState()

    expect(data).toBe('')
  })

  it('should pass through valid data unaltered', () => {
    const textAnswer = new TestTextAnswer(validPayload)
    const data = textAnswer.toState()

    expect(data).toEqual(validPayload.textPayload)
  })

  it('should trim whitespace', () => {
    const textAnswer = new TestTextAnswer({
      textPayload: '  test value '
    })

    expect(textAnswer.toState()).toBe('test value')
  })

  it('should remove all whitespace (if configured)', () => {
    const textAnswer = new NoWhitespaceTextAnswer({
      textPayload: '  test value '
    })

    expect(textAnswer.toState()).toBe('testvalue')
  })
})

describe('TextAnswer.fromState', () => {
  it('should return just the value from the payload', () => {
    const textAnswer = new TestTextAnswer(validPayload)
    const state = textAnswer.toState()
    expect(TestTextAnswer.fromState(state).value).toEqual(
      validPayload.textPayload
    )
  })

  it('should return an undefined value if the state is undefined', () => {
    expect(TestTextAnswer.fromState(undefined).value).toBeUndefined()
  })

  it('should return an empty object if the state is undefined', () => {
    expect(TestTextAnswer.fromState(undefined)._data).toEqual({})
  })
})

describe('TestAnswer.html', () => {
  it('should return the value if present', () => {
    const textAnswer = new TestTextAnswer(validPayload)
    expect(textAnswer.html).toBe(validPayload.textPayload)
  })

  it('should return an empty string if payload is not present', () => {
    const textAnswer = new TestTextAnswer({})
    expect(textAnswer.html).toBe('')
  })

  it('should return the escaped HTML value if present', () => {
    const payload = { textPayload: '<script>alert("XSS")</script>' }
    const textAnswer = new TestTextAnswer(payload)
    expect(textAnswer.html).toBe(
      '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;'
    )
  })
})

describe('TestAnswer.viewModel (without any extra options)', () => {
  const textAnswer = new TestTextAnswer(invalidPayload)

  it('should not translate or render a hint when none is configured', async () => {
    const translate = jest.fn()
    const viewModel = await textAnswer.viewModel({ question, translate })

    expect(viewModel.hint).toBeUndefined()
    expect(translate).not.toHaveBeenCalled()
  })

  it('should return data to render without errors (if validate is false)', async () => {
    expect(
      await textAnswer.viewModel({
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
      id: 'textPayload',
      name: 'textPayload',
      value: textAnswer.value
    })
  })

  it('should return data to render with errors (if validate is true)', async () => {
    expect(
      await textAnswer.viewModel({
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
      id: 'textPayload',
      name: 'textPayload',
      value: textAnswer.value,
      errorMessage: maxLengthErrorObject
    })
  })

  it('should return data to render with the alternative (not page heading) question styles set correctly', async () => {
    /** @type {TextConfig} */
    const textConfigNotPageHeading = {
      ...textConfig,
      isPageHeading: false
    }

    class NonPageHeadingTextAnswer extends TextAnswer {
      static config = textConfigNotPageHeading
    }
    const nonPageHeadingAnswer = new NonPageHeadingTextAnswer(invalidPayload)

    expect(
      await nonPageHeadingAnswer.viewModel({
        translate: fallbackTranslate,
        validate: false,
        question
      })
    ).toEqual({
      label: {
        text: question,
        classes: 'govuk-label--m',
        isPageHeading: false
      },
      id: 'textPayload',
      name: 'textPayload',
      value: textAnswer.value
    })
  })
})

describe('TestAnswer.viewModel (with all optional options)', () => {
  /** @type {TextConfig} */
  const textConfigWithExtraOptions = {
    ...textConfig,
    type: 'email',
    autocomplete: 'email-address',
    spellcheck: false,
    characterWidth: 20,
    hint: 'Enter your email'
  }

  class ExtraOptionsTextAnswer extends TextAnswer {
    static config = textConfigWithExtraOptions
  }
  const textAnswer = new ExtraOptionsTextAnswer(invalidPayload)

  it('should return data to render without errors (if validate is false)', async () => {
    expect(
      await textAnswer.viewModel({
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
      id: 'textPayload',
      name: 'textPayload',
      type: 'email',
      hint: { text: 'Enter your email' },
      spellcheck: false,
      autocomplete: 'email-address',
      classes: 'govuk-input--width-20',
      value: textAnswer.value
    })
  })

  it('should return data to render with errors (if validate is true)', async () => {
    expect(
      await textAnswer.viewModel({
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
      id: 'textPayload',
      name: 'textPayload',
      type: 'email',
      hint: { text: 'Enter your email' },
      spellcheck: false,
      autocomplete: 'email-address',
      classes: 'govuk-input--width-20',
      value: textAnswer.value,
      errorMessage: maxLengthErrorObject
    })
  })

  it('should use the hint fallback when no key is configured', async () => {
    const translate = jest.fn((_key, fallback) => fallback)

    const viewModel = await textAnswer.viewModel({ question, translate })

    expect(viewModel.hint).toEqual({ text: 'Enter your email' })
    expect(translate).toHaveBeenCalledWith(undefined, 'Enter your email')
  })
})

describe('TestAnswer.viewModel hint translation', () => {
  class TranslatedHintAnswer extends TextAnswer {
    static config = {
      ...textConfig,
      hint: 'Enter your email',
      hintI18nKey: 'test.email.hint'
    }
  }

  it('should translate the hint using its key and fallback', async () => {
    const translate = jest.fn().mockReturnValue('Translated hint')
    const answer = new TranslatedHintAnswer(validPayload)

    const viewModel = await answer.viewModel({ question, translate })

    expect(translate).toHaveBeenCalledWith(
      'test.email.hint',
      'Enter your email'
    )
    expect(viewModel.hint).toEqual({ text: 'Translated hint' })
  })
})

describe('TextAnswer.template', () => {
  it('should return the text model template', () => {
    const text = new TestTextAnswer(validPayload)
    expect(text.template).toBe('model/answer/text/text.njk')
  })
})
