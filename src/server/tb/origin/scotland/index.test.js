import { describePageSnapshot } from '~/src/server/common/test-helpers/snapshot-page.js'
import { Answer, scotlandPage } from './index.js'
import { RadioButtonAnswer } from '~/src/server/common/model/answer/radio-button/radio-button.js'
import { originFarmCphPage } from '../origin-farm-cph/index.js'
import { fiftyPercentWarningPage } from '../fifty-percent-warning/index.js'

const sectionKey = 'origin'
const questionKey = 'scotland'
const pageUrl = '/origin/scotland'
const page = scotlandPage
const question = 'Is the movement origin in Scotland?'
const payload = { [questionKey]: 'yes' }

describe('Answer', () => {
  it('should be a Radio button input', () => {
    expect(new Answer(payload)).toBeInstanceOf(RadioButtonAnswer)
  })

  it('should have the right payload key', () => {
    expect(Answer.config.payloadKey).toBe(questionKey)
  })

  it('should define the right empty input message', () => {
    expect(Answer.config.validation.empty).toMatchObject({
      message: 'Select if the movement origin is in Scotland'
    })
  })

  it('should provide inline yes and no options', () => {
    expect(Answer.config.layout).toBe('inline')
    expect(Object.keys(Answer.config.options)).toEqual(['yes', 'no'])
  })
})

describe('ScotlandPage', () => {
  it('should have the correct urlPath', () => {
    expect(page.urlPath).toBe(pageUrl)
  })

  it('should have the correct sectionKey', () => {
    expect(page.sectionKey).toBe(sectionKey)
  })

  it('should have the correct questionKey', () => {
    expect(page.questionKey).toBe(questionKey)
  })

  it('should have the correct questionI18nKey', () => {
    expect(page.questionI18nKey).toBe('tb.origin.scotland.question')
  })

  it('should have the correct question', () => {
    expect(page.question).toBe(question)
  })

  it('should have the correct Answer model', () => {
    expect(page.Answer).toBe(Answer)
  })

  describe('nextPage', () => {
    it('should return origin-farm-cph when answer is yes', () => {
      const answer = new Answer({ scotland: 'yes' })
      const nextPage = page.nextPage(answer)
      expect(nextPage).toBe(originFarmCphPage)
    })

    it('should return fifty-percent-warning when answer is no', () => {
      const answer = new Answer({ scotland: 'no' })
      const nextPage = page.nextPage(answer)
      expect(nextPage).toBe(fiftyPercentWarningPage)
    })
  })

  describePageSnapshot({
    describes: 'scotlandPage.content',
    it: 'should render expected response and content',
    pageUrl
  })

  describePageSnapshot({
    describes: 'scotlandPage.content.welsh',
    it: 'should render expected response and content',
    pageUrl: `${pageUrl}?lang=cy`
  })
})
