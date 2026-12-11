import { howManyAnimalsPage, HowManyAnimalsPage } from './index.js'
import { describePageSnapshot } from '../../../common/test-helpers/snapshot-page.js'
import { HowManyAnimalsAnswer } from '../../../common/model/answer/how-many-animals/how-many-animals.js'
import { reasonForMovementPage } from '../reason-for-movement/index.js'
import { additionalInfoPage } from '../additional-info/index.js'
import { movementDatePage } from '../movement-date/index.js'
import { spyOnConfig } from '../../../common/test-helpers/config.js'

const sectionKey = 'destination'
const question = 'How many animals are you planning to move?'
const questionKey = 'howManyAnimals'
const view = 'common/model/page/question-page.njk'
const pageUrl = '/destination/how-many-animals'

describe('HowManyAnimalsPage', () => {
  let page

  beforeEach(() => {
    page = new HowManyAnimalsPage()
  })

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
    expect(page.questionI18nKey).toBe('tb.destination.howManyAnimals.question')
  })

  it('should have the correct view', () => {
    expect(page.view).toBe(view)
  })

  it('should have the correct Answer model', () => {
    expect(page.Answer).toBe(HowManyAnimalsAnswer)
  })

  it('should return dateOfMovementPage when moving off the iso-unit to slaughter', () => {
    const nextPage = page.nextPage(null, {
      origin: { onOffFarm: 'off', originType: 'iso-unit' },
      destination: { destinationType: 'slaughter' }
    })
    expect(nextPage).toBe(movementDatePage)
  })

  it('should return additionalInfoPage when moving off the iso-unit to afu', () => {
    const nextPage = page.nextPage(null, {
      origin: { onOffFarm: 'off', originType: 'iso-unit' },
      destination: { destinationType: 'afu' }
    })
    expect(nextPage).toBe(additionalInfoPage)
  })

  it.each([
    [true, movementDatePage],
    [false, reasonForMovementPage]
  ])(
    'returns the expected page for a Scottish origin going to slaughter when the flag is %s',
    (enabled, expected) => {
      spyOnConfig('featureFlags', { scotlandEnabled: enabled })

      expect(
        page.nextPage(null, {
          origin: {
            onOffFarm: 'off',
            originType: 'tb-restricted-farm',
            cphNumber: '66/345/6789'
          },
          destination: { destinationType: 'slaughter' }
        })
      ).toBe(expected)
    }
  )

  it('nextPage should return address page as default', () => {
    const nextPage = page.nextPage(null, {})
    expect(nextPage).toBe(reasonForMovementPage)
  })

  it('should export page', () => {
    expect(howManyAnimalsPage).toBeInstanceOf(HowManyAnimalsPage)
  })

  describePageSnapshot({
    describes: 'HowManyAnimalsPage.content',
    it: 'should render expected response and content',
    pageUrl
  })
})
