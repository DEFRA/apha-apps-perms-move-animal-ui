import { describePageSnapshot } from '../../../common/test-helpers/snapshot-page.js'
import { RadioButtonAnswer } from '~/src/server/common/model/answer/radio-button/radio-button.js'
import { additionalInfoPage } from '../additional-info/index.js'
import { slaughterDatePage } from '../slaughter-date/index.js'
import { Answer, sameSlaughterDatePage } from './index.js'

const questionKey = 'sameSlaughterDate'
const pageUrl = '/destination/same-slaughter-date'
const question = 'Is the movement date the same as the slaughter date?'
const page = sameSlaughterDatePage

describe('Answer', () => {
  it('should be a Radio button input', () => {
    expect(new Answer({ [questionKey]: 'yes' })).toBeInstanceOf(
      RadioButtonAnswer
    )
  })

  it('should have the right payload key', () => {
    expect(Answer.config.payloadKey).toBe(questionKey)
  })

  it('should have the right validation message', () => {
    expect(Answer.config.validation.empty).toMatchObject({
      message: 'Select if the movement date is the same as the slaughter date?'
    })
  })
})

describe('SameSlaughterDatePage', () => {
  it('should have the correct urlPath', () => {
    expect(page.urlPath).toBe(pageUrl)
  })

  it('should have the correct sectionKey', () => {
    expect(page.sectionKey).toBe('destination')
  })

  it('should have the correct questionKey', () => {
    expect(page.questionKey).toBe(questionKey)
  })

  it('should have the correct question', () => {
    expect(page.question).toBe(question)
  })

  it('should have the correct questionI18nKey', () => {
    expect(page.questionI18nKey).toBe(
      'tb.destination.sameSlaughterDate.question'
    )
  })

  it('should have the correct Answer model', () => {
    expect(page.Answer).toBe(Answer)
  })

  describe('nextPage', () => {
    it('should return the slaughter date page when the answer is no', () => {
      const answer = new Answer({ [questionKey]: 'no' })

      expect(page.nextPage(answer)).toBe(slaughterDatePage)
    })

    it.each(['yes', 'notSure'])(
      'should return the additional info page when the answer is %s',
      (value) => {
        const answer = new Answer({ [questionKey]: value })

        expect(page.nextPage(answer)).toBe(additionalInfoPage)
      }
    )
  })

  describePageSnapshot({
    describes: 'sameSlaughterDatePage.content',
    it: 'should render expected response and content',
    pageUrl
  })

  describePageSnapshot({
    describes: 'sameSlaughterDatePage.content.welsh',
    it: 'should render expected response and content',
    pageUrl: `${pageUrl}?lang=cy`
  })
})
