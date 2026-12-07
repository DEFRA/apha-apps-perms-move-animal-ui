import { fallbackTranslate } from '../../../test-helpers/translate.js'
import { DateAnswer } from './date.js'
import { TZDate } from '@date-fns/tz'

/**
 * @import { DateConfig } from './date.js'
 * @import { DateData } from './date-utils.js'
 */

const question = 'Enter your answer?'
const hint = 'For example, 27 3 2007'

/** @type {DateConfig} */
const dateConfigFutureAllowed = {
  hint,
  validation: {
    missingDate: { message: 'Enter a date' },
    missingDay: { message: 'Enter a day' },
    missingMonth: { message: 'Enter a month' },
    missingYear: { message: 'Enter a year' },
    invalidDay: { message: 'Enter a valid day' },
    invalidMonth: { message: 'Enter a valid month' },
    invalidYear: { message: 'Enter a valid year' },
    invalidDate: { message: 'Enter a date that is in the gregorian calendar' },
    nonFourDigitYear: { message: 'Year must have 4 numbers' }
  }
}

/** @type {DateConfig} */
const dateConfig = {
  hint,
  validation: {
    ...dateConfigFutureAllowed.validation,
    futureDate: { message: 'Date must be in the past' }
  }
}

class TestDateAnswerFutureAllowed extends DateAnswer {
  static config = dateConfigFutureAllowed
}

class TestDateAnswer extends DateAnswer {
  static config = dateConfig
}

const dateConfigPastDisallowed = {
  hint,
  validation: {
    ...dateConfigFutureAllowed.validation,
    pastDate: { message: 'Date must be in the past' }
  }
}

class TestDateAnswerPastDisallowed extends DateAnswer {
  static config = dateConfigPastDisallowed
}

const validPayload = { day: '12', month: '12', year: '2024' }
const invalidPayload = { day: 'aa', month: 'March', year: '20' }

describe('DateAnswer.new', () => {
  it('should strip away any irrelevant values', () => {
    const payload = { ...validPayload, nextPage: '/other/page' }
    const textAnswer = new TestDateAnswer(payload)

    expect(textAnswer._data).toEqual(validPayload)
  })
})

describe('DateAnswer.validate (missing day, month or year)', () => {
  it('should return true for a valid date', () => {
    const answer = new TestDateAnswer(validPayload)
    const { isValid, errors } = answer.validate()
    expect(isValid).toBe(true)
    expect(errors).toStrictEqual({})
  })

  it('should error if the input is undefined', () => {
    const answer = new TestDateAnswer(undefined)
    const { isValid, errors, subfields } = answer.validate()

    expect(isValid).toBe(false)
    expect(errors).toEqual({
      'date-day': { text: dateConfig.validation.missingDate.message }
    })
    expect(subfields).toEqual(['day', 'month', 'year'])
  })

  it('should return missing date if none of the data is present', () => {
    const answer = new TestDateAnswer(undefined)
    const { isValid, errors, subfields } = answer.validate()

    expect(isValid).toBe(false)
    expect(errors).toEqual({
      'date-day': { text: dateConfig.validation.missingDate.message }
    })
    expect(subfields).toEqual(['day', 'month', 'year'])
  })

  it('should return missing day if other fields are present but day is missing', () => {
    const answer = new TestDateAnswer({ day: '', month: '12', year: '2024' })

    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.missingDay.message }
    })
    expect(subfields).toEqual(['day'])
  })

  it('should return missing month if other fields are present but month is missing', () => {
    const answer = new TestDateAnswer({ day: '12', month: '', year: '2024' })

    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-month': { text: dateConfig.validation.missingMonth.message }
    })
    expect(subfields).toEqual(['month'])
  })

  it('should return missing year if other fields are present but year is missing', () => {
    const answer = new TestDateAnswer({ day: '12', month: '12', year: '' })

    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-year': { text: dateConfig.validation.missingYear.message }
    })
    expect(subfields).toEqual(['year'])
  })

  it('should give preference to day over month', () => {
    const answer = new TestDateAnswer({ day: '', month: '', year: '2024' })
    expect(answer.validate().subfields).toEqual(['day'])
  })

  it('should give preference to day over year', () => {
    const answer = new TestDateAnswer({ day: '', month: '12', year: '' })
    expect(answer.validate().subfields).toEqual(['day'])
  })

  it('should give preference to month over year', () => {
    const answer = new TestDateAnswer({ day: '12', month: '', year: '' })
    expect(answer.validate().subfields).toEqual(['month'])
  })
})

describe('DateAnswer.validate (invalid day, month or year)', () => {
  it('should accept valid day, month and year', () => {
    const answer = new TestDateAnswer({ day: '1', month: '12', year: '2024' })
    expect(answer.validate().isValid).toBe(true)
  })

  it('should accept valid day, month and year (even with whitespace)', () => {
    const answer = new TestDateAnswer({
      day: '  1  ',
      month: ' 12 ',
      year: '  2024   '
    })
    expect(answer.validate().isValid).toBe(true)
  })

  it('should accept valid day & month (even a single 0 prefix for single-digit days)', () => {
    const answer = new TestDateAnswer({
      day: '01',
      month: '02',
      year: '2024'
    })
    expect(answer.validate().isValid).toBe(true)
  })

  it('should reject a day higher than 31', () => {
    const answer = new TestDateAnswer({ day: '32', month: '12', year: '2024' })

    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.invalidDay.message }
    })
    expect(subfields).toEqual(['day'])
  })

  it('should reject a day lower than 1', () => {
    const answer = new TestDateAnswer({ day: '0', month: '12', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.invalidDay.message }
    })
    expect(subfields).toEqual(['day'])
  })

  it('should reject a non-numeric day', () => {
    const answer = new TestDateAnswer({
      day: 'first',
      month: '12',
      year: '2024'
    })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.invalidDay.message }
    })
    expect(subfields).toEqual(['day'])
  })

  it('should reject a day with double-digits and a zero prefix', () => {
    const answer = new TestDateAnswer({ day: '012', month: '12', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.invalidDay.message }
    })
    expect(subfields).toEqual(['day'])
  })

  it('should reject a day with more than one zero prefix', () => {
    const answer = new TestDateAnswer({ day: '002', month: '12', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.invalidDay.message }
    })
    expect(subfields).toEqual(['day'])
  })

  it('should reject a day two zeros alone', () => {
    const answer = new TestDateAnswer({ day: '00', month: '12', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.invalidDay.message }
    })
    expect(subfields).toEqual(['day'])
  })

  it('should reject a non-numeric month', () => {
    const answer = new TestDateAnswer({
      day: '12',
      month: 'March',
      year: '2024'
    })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-month': { text: dateConfig.validation.invalidMonth.message }
    })
    expect(subfields).toEqual(['month'])
  })

  it('should reject a month less than 1', () => {
    const answer = new TestDateAnswer({ day: '12', month: '0', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-month': { text: dateConfig.validation.invalidMonth.message }
    })
    expect(subfields).toEqual(['month'])
  })

  it('should reject a month more than 12', () => {
    const answer = new TestDateAnswer({ day: '12', month: '13', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-month': {
        text: dateConfig.validation.invalidMonth.message
      }
    })
    expect(subfields).toEqual(['month'])
  })

  it('should reject a month with double-digits and a zero prefix', () => {
    const answer = new TestDateAnswer({ day: '12', month: '012', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-month': { text: dateConfig.validation.invalidMonth.message }
    })
    expect(subfields).toEqual(['month'])
  })

  it('should reject a month with more than one zero prefix', () => {
    const answer = new TestDateAnswer({ day: '12', month: '003', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-month': { text: dateConfig.validation.invalidMonth.message }
    })
    expect(subfields).toEqual(['month'])
  })

  it('should reject a month with two zeros alone', () => {
    const answer = new TestDateAnswer({ day: '12', month: '00', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-month': { text: dateConfig.validation.invalidMonth.message }
    })
    expect(subfields).toEqual(['month'])
  })

  it('should reject a non-numeric year', () => {
    const answer = new TestDateAnswer({
      day: '12',
      month: '12',
      year: 'nineteen ninety nine'
    })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-year': { text: dateConfig.validation.invalidYear.message }
    })
    expect(subfields).toEqual(['year'])
  })

  it("should reject a year that doesn't match the regex", () => {
    const answer = new TestDateAnswer({ day: '12', month: '12', year: '20' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-year': { text: dateConfig.validation.nonFourDigitYear.message }
    })
    expect(subfields).toEqual(['year'])
  })
})

describe('DateAnswer.validate (invalid date)', () => {
  it('should error for the 31st of a month without a 31st day', () => {
    const answer = new TestDateAnswer({ day: '31', month: '6', year: '2024' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.invalidDate.message }
    })
    expect(subfields).toEqual(['day', 'month', 'year'])
  })

  it('should error for the 29th of a non-leap year', () => {
    const answer = new TestDateAnswer({ day: '29', month: '2', year: '2025' })
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.invalidDate.message }
    })
    expect(subfields).toEqual(['day', 'month', 'year'])
  })

  it('should accept the 29th leap year', () => {
    const answer = new TestDateAnswer({ day: '29', month: '2', year: '2024' })
    const { isValid } = answer.validate()
    expect(isValid).toBe(true)
  })
})

describe('DateAnswer.validation (past and future dates)', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new TZDate('2025-04-01T00:00:00+01:00'))
  })

  it('should accept dates that are in the past', () => {
    const yesterday = { day: '31', month: '03', year: '2024' }
    const answer = new TestDateAnswer(yesterday)
    const { isValid } = answer.validate()
    expect(isValid).toBe(true)
  })

  it("should accept today's date", () => {
    const today = { day: '01', month: '04', year: '2025' }
    const answer = new TestDateAnswer(today)
    const { isValid } = answer.validate()
    expect(isValid).toBe(true)
  })

  it('should reject dates that are in the future', () => {
    const tomorrow = { day: '02', month: '04', year: '2025' }
    const answer = new TestDateAnswer(tomorrow)
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': { text: dateConfig.validation.futureDate?.message }
    })
    expect(subfields).toEqual(['day', 'month', 'year'])
  })

  it('should reject dates that are in the past', () => {
    const yesterday = { day: '31', month: '03', year: '2024' }
    const answer = new TestDateAnswerPastDisallowed(yesterday)
    const { isValid, errors, subfields } = answer.validate()
    expect(isValid).toBe(false)
    expect(errors).toStrictEqual({
      'date-day': {
        text: dateConfigPastDisallowed.validation.pastDate?.message
      }
    })
    expect(subfields).toEqual(['day', 'month', 'year'])
  })

  it('should accept dates that are today', () => {
    const today = { day: '01', month: '04', year: '2025' }
    const answer = new TestDateAnswerPastDisallowed(today)
    const { isValid } = answer.validate()
    expect(isValid).toBe(true)
  })

  it('should NOT reject dates that are in the future if no futureDate message is provided', () => {
    const tomorrow = { day: '02', month: '04', year: '2025' }
    const answer = new TestDateAnswerFutureAllowed(tomorrow)
    const { isValid } = answer.validate()
    expect(isValid).toBe(true)
  })
})

describe('DateAnswer.toState', () => {
  it('should pass through valid data unaltered', () => {
    const answer = new TestDateAnswer(validPayload)
    expect(answer.toState()).toEqual(validPayload)
  })

  it('should trim whitespace', () => {
    const answer = new TestDateAnswer({
      day: ' 12 ',
      month: ' 12 ',
      year: ' 2024 '
    })

    expect(answer.toState()).toStrictEqual({
      day: '12',
      month: '12',
      year: '2024'
    })
  })

  it('should drop 0 prefixes from single-digit days and months', () => {
    const answer = new TestDateAnswer({
      day: '01',
      month: '02',
      year: ' 2024 '
    })

    expect(answer.toState()).toStrictEqual({
      day: '1',
      month: '2',
      year: '2024'
    })
  })
})

describe('DateAnswer.fromState', () => {
  it('should return just the value from the payload', () => {
    const answer = new TestDateAnswer(
      /** @type {DateData} */ ({ ...validPayload, nextPage: '/foo/bar' })
    )
    const state = answer.toState()
    expect(TestDateAnswer.fromState(state).value).toEqual(validPayload)
  })

  it('should return an undefined value if the state is undefined', () => {
    expect(TestDateAnswer.fromState(undefined).value).toBeUndefined()
  })

  it('should return an undefined _data value if the state is undefined', () => {
    expect(TestDateAnswer.fromState(undefined)._data).toBeUndefined()
  })
})

describe('DateAnswer.html', () => {
  it('should render valid model, with a human readable month segment', () => {
    const answer = new TestDateAnswer({ day: '12', month: '1', year: '2024' })
    expect(answer.html).toBe('12 January 2024')
  })

  it.each([
    ['1', 'Ionawr'],
    ['2', 'Chwefror'],
    ['12', 'Rhagfyr']
  ])(
    'renders month %s in Welsh without changing stored display text',
    (month, name) => {
      const answer = new TestDateAnswer({ day: '12', month, year: '2024' })

      expect(answer.getHtml(undefined, 'cy')).toBe(`12 ${name} 2024`)
      expect(answer.data.displayText).toBe(answer.displayText)
      expect(answer.getHtml(undefined, 'en')).toBe(answer.html)
    }
  )
})

describe('DateAnswer.viewModel', () => {
  const answer = new TestDateAnswer(invalidPayload)

  it('should translate a configured hint', async () => {
    class TranslatedHintDateAnswer extends DateAnswer {
      static config = { ...dateConfig, hintI18nKey: 'test.date.hint' }
    }

    const translate = jest.fn().mockReturnValue('Translated hint')
    const translatedAnswer = new TranslatedHintDateAnswer(invalidPayload)
    const viewModel = await translatedAnswer.viewModel({ question, translate })

    expect(translate).toHaveBeenCalledWith('test.date.hint', hint)
    expect(viewModel.hint.text).toBe('Translated hint')
  })

  it('should use the hint fallback when no key is configured', async () => {
    const translate = jest.fn((_key, fallback) => fallback)
    const viewModel = await answer.viewModel({ question, translate })

    expect(viewModel.hint.text).toBe(hint)
    expect(translate).toHaveBeenCalledWith(undefined, hint)
  })

  it('should translate day, month and year labels', async () => {
    const translations = {
      'common.answer.date.day': 'Dydd',
      'common.answer.date.month': 'Mis',
      'common.answer.date.year': 'Blwyddyn'
    }
    const translate = jest.fn((key, fallback) => translations[key] ?? fallback)
    const viewModel = await answer.viewModel({ question, translate })

    expect(viewModel.items.map((item) => item.label)).toEqual([
      'Dydd',
      'Mis',
      'Blwyddyn'
    ])
    expect(translate).toHaveBeenCalledWith('common.answer.date.day', 'Day')
    expect(translate).toHaveBeenCalledWith('common.answer.date.month', 'Month')
    expect(translate).toHaveBeenCalledWith('common.answer.date.year', 'Year')
  })

  it('should return data to render without errors (if validate is false)', async () => {
    expect(
      await answer.viewModel({
        translate: fallbackTranslate,
        validate: false,
        question
      })
    ).toStrictEqual({
      fieldset: {
        legend: {
          text: question,
          classes: 'govuk-fieldset__legend--l',
          isPageHeading: true
        }
      },
      hint: {
        text: hint
      },
      id: 'date',
      items: [
        {
          classes: 'govuk-input--width-2',
          name: 'day',
          label: 'Day',
          value: invalidPayload.day
        },
        {
          classes: 'govuk-input--width-2',
          name: 'month',
          label: 'Month',
          value: invalidPayload.month
        },
        {
          classes: 'govuk-input--width-4',
          name: 'year',
          label: 'Year',
          value: invalidPayload.year
        }
      ]
    })
  })

  it('should return errors that affect the whole date', async () => {
    const missingDatePayload = { day: '', month: '', year: '' }
    const answer = new TestDateAnswer(missingDatePayload)
    expect(
      await answer.viewModel({
        translate: fallbackTranslate,
        validate: true,
        question
      })
    ).toStrictEqual({
      fieldset: {
        legend: {
          text: question,
          classes: 'govuk-fieldset__legend--l',
          isPageHeading: true
        }
      },
      id: 'date',
      hint: {
        text: hint
      },
      errorMessage: {
        text: dateConfig.validation.missingDate.message,
        visuallyHiddenText: 'Error'
      },
      items: [
        {
          classes: 'govuk-input--width-2 govuk-input--error',
          name: 'day',
          label: 'Day',
          value: missingDatePayload.day
        },
        {
          classes: 'govuk-input--width-2 govuk-input--error',
          name: 'month',
          label: 'Month',
          value: missingDatePayload.month
        },
        {
          classes: 'govuk-input--width-4 govuk-input--error',
          name: 'year',
          label: 'Year',
          value: missingDatePayload.year
        }
      ]
    })
  })

  it('should return errors that affect only affect one field', async () => {
    const missingDatePayload = { day: '12', month: '', year: '2024' }
    const answer = new TestDateAnswer(missingDatePayload)
    expect(
      await answer.viewModel({
        translate: fallbackTranslate,
        validate: true,
        question
      })
    ).toStrictEqual({
      fieldset: {
        legend: {
          text: question,
          classes: 'govuk-fieldset__legend--l',
          isPageHeading: true
        }
      },
      id: 'date',
      hint: {
        text: hint
      },
      errorMessage: {
        text: dateConfig.validation.missingMonth.message,
        visuallyHiddenText: 'Error'
      },
      items: [
        {
          classes: 'govuk-input--width-2',
          name: 'day',
          label: 'Day',
          value: missingDatePayload.day
        },
        {
          classes: 'govuk-input--width-2 govuk-input--error',
          name: 'month',
          label: 'Month',
          value: missingDatePayload.month
        },
        {
          classes: 'govuk-input--width-4',
          name: 'year',
          label: 'Year',
          value: missingDatePayload.year
        }
      ]
    })
  })

  it('should return data to render with the alternative (not page heading) question styles set correctly', async () => {
    /** @type {DateConfig} */
    const dateConfigNotPageHeading = {
      ...dateConfig,
      isPageHeading: false
    }

    class NonPageHeadingDateAnswer extends DateAnswer {
      static config = dateConfigNotPageHeading
    }
    const nonPageHeadingAnswer = new NonPageHeadingDateAnswer(validPayload)

    expect(
      await nonPageHeadingAnswer.viewModel({
        translate: fallbackTranslate,
        validate: false,
        question
      })
    ).toStrictEqual({
      fieldset: {
        legend: {
          text: question,
          classes: 'govuk-fieldset__legend--m',
          isPageHeading: false
        }
      },
      hint: {
        text: hint
      },
      id: 'date',
      items: [
        {
          classes: 'govuk-input--width-2',
          name: 'day',
          label: 'Day',
          value: validPayload.day
        },
        {
          classes: 'govuk-input--width-2',
          name: 'month',
          label: 'Month',
          value: validPayload.month
        },
        {
          classes: 'govuk-input--width-4',
          name: 'year',
          label: 'Year',
          value: validPayload.year
        }
      ]
    })
  })
})

describe('DateAnswer.template', () => {
  it('should return the text model template', () => {
    const text = new TestDateAnswer(validPayload)
    expect(text.template).toBe('model/answer/date/date.njk')
  })
})
