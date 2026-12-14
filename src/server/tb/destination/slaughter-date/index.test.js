import { describePageSnapshot } from '~/src/server/common/test-helpers/snapshot-page.js'
import { Answer, slaughterDatePage } from './index.js'
import { DateAnswer } from '~/src/server/common/model/answer/date/date.js'
import { AdditionalInfoPage } from '../additional-info/index.js'

const sectionKey = 'destination'
const questionKey = 'slaughterDate'
const pageUrl = '/destination/date-of-slaughter'
const page = slaughterDatePage
const question = 'What date will the animals be slaughtered?'
const payload = {
  day: '01',
  month: '01',
  year: '2035'
}

describe('Answer', () => {
  it('should be a Date input', () => {
    expect(new Answer(payload)).toBeInstanceOf(DateAnswer)
  })

  describe('config', () => {
    it('should have the correct hint', () => {
      expect(Answer.config.hint).toBe('For example, 7 3 2025')
    })

    it('should have the expected validation params', () => {
      const { validation } = Answer.config

      expect(validation.missingDate.message).toBe(
        'Enter the date for slaughter'
      )
      expect(validation.missingDay.message).toBe(
        'Slaughter date must include a day'
      )
      expect(validation.missingMonth.message).toBe(
        'Slaughter date must include a month'
      )
      expect(validation.missingYear.message).toBe(
        'Slaughter date must include a year'
      )
      expect(validation.invalidDay.message).toBe(
        'Slaughter date must be a real date'
      )
      expect(validation.invalidMonth.message).toBe(
        'Month of slaughter must be a number between 1 and 12'
      )
      expect(validation.invalidYear.message).toBe(
        'Slaughter date must be a real date'
      )
      expect(validation.nonFourDigitYear.message).toBe(
        'Year must include 4 numbers'
      )
      expect(validation.invalidDate.message).toBe(
        'Slaughter date must be a real date'
      )
      expect(validation.pastDate?.message).toBe(
        'Slaughter date must be in the future'
      )
    })
  })
})

describe('SlaughterDatePage', () => {
  it('should have the correct urlPath', () => {
    expect(page.urlPath).toBe(pageUrl)
  })

  it('should have the correct sectionKey', () => {
    expect(page.sectionKey).toBe(sectionKey)
  })

  it('should have the correct questionKey', () => {
    expect(page.questionKey).toBe(questionKey)
  })

  it('should have the correct question', () => {
    expect(page.question).toBe(question)
  })

  it('should have the correct Answer model', () => {
    expect(page.Answer).toBe(Answer)
  })

  describe('nextPage', () => {
    it('should return additional info page for any value', () => {
      const nextPage = page.nextPage()
      expect(nextPage).toBeInstanceOf(AdditionalInfoPage)
    })
  })

  describePageSnapshot({
    describes: 'content',
    it: 'should render expected response and content',
    pageUrl
  })

  describePageSnapshot({
    describes: 'content.welsh',
    it: 'should render expected response and content',
    pageUrl: `${pageUrl}?lang=cy`
  })
})
