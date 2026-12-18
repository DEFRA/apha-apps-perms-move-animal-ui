import { additionalInfoPage, AdditionalInfoPage } from './index.js'
import { describePageSnapshot } from '../../../common/test-helpers/snapshot-page.js'
import { AdditionalInfoAnswer } from '../../../common/model/answer/additional-info/additional-info.js'
import { destinationSummaryPage } from '../summary/index.js'
import { fiftyPercentWarningPage } from '../fifty-percent-warning/index.js'
import { fiftyPercentWarningWalesPage } from '../fifty-percent-warning-wales/index.js'
import { spyOnConfig } from '../../../common/test-helpers/config.js'

const sectionKey = 'destination'
const question = 'Enter any additional information (optional)'
const questionKey = 'additionalInfo'
const view = 'common/model/page/question-page.njk'
const pageUrl = '/destination/any-additional-info'

describe('AdditionalInfoPage', () => {
  const page = new AdditionalInfoPage()
  const answer = new AdditionalInfoAnswer()

  afterEach(() => jest.restoreAllMocks())

  it('should have the correct urlPath', () => {
    expect(page.urlPath).toBe(pageUrl)
  })

  it('should have the correct sectionKey', () => {
    expect(page.sectionKey).toBe(sectionKey)
  })

  it('should have the correct question', () => {
    expect(page.question).toBe(question)
  })

  it('should have the correct questionKey', () => {
    expect(page.questionKey).toBe(questionKey)
  })

  it('should have the correct questionI18nKey', () => {
    expect(page.questionI18nKey).toBe('tb.destination.additionalInfo.question')
  })

  it('should have the correct view', () => {
    expect(page.view).toBe(view)
  })

  it('should have the correct Answer model', () => {
    expect(page.Answer).toBe(AdditionalInfoAnswer)
  })

  describe('nextPage', () => {
    it('should return the destination summary page for off-farm origins', () => {
      const nextPage = page.nextPage(answer, {
        origin: { onOffFarm: 'off' }
      })

      expect(nextPage).toBe(destinationSummaryPage)
    })

    it.each([
      [true, destinationSummaryPage],
      [false, fiftyPercentWarningPage]
    ])(
      'should return the expected page for Scottish destinations when the feature flag is %s',
      (scotlandEnabled, expectedPage) => {
        spyOnConfig('featureFlags', {
          scotlandEnabled,
          walesEnabled: true
        })

        const nextPage = page.nextPage(answer, {
          origin: { onOffFarm: 'on' },
          destination: { destinationFarmCph: '66/345/6789' }
        })

        expect(nextPage).toBe(expectedPage)
      }
    )

    it.each([
      [true, fiftyPercentWarningWalesPage],
      [false, fiftyPercentWarningPage]
    ])(
      'should return the expected page for Welsh destinations when the feature flag is %s',
      (walesEnabled, expectedPage) => {
        spyOnConfig('featureFlags', {
          scotlandEnabled: true,
          walesEnabled
        })

        const nextPage = page.nextPage(answer, {
          origin: { onOffFarm: 'on' },
          destination: { destinationFarmCph: '52/345/6789' }
        })

        expect(nextPage).toBe(expectedPage)
      }
    )

    it('should return the general warning page for English destinations', () => {
      spyOnConfig('featureFlags', {
        scotlandEnabled: true,
        walesEnabled: true
      })

      const nextPage = page.nextPage(answer, {
        origin: { onOffFarm: 'on' },
        destination: { destinationFarmCph: '01/345/6789' }
      })

      expect(nextPage).toBe(fiftyPercentWarningPage)
    })
  })

  it('should export page', () => {
    expect(additionalInfoPage).toBeInstanceOf(AdditionalInfoPage)
  })

  describePageSnapshot({
    describes: 'AdditionalInfoPage.content',
    it: 'should render expected response and content',
    pageUrl
  })
})
