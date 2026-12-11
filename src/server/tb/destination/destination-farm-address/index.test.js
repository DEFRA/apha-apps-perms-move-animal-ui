import { AddressAnswer } from '../../../common/model/answer/address/address.js'
import { describePageSnapshot } from '../../../common/test-helpers/snapshot-page.js'
import { howManyAnimalsMaximumPage } from '../how-many-animals-maximum/index.js'
import { howManyAnimalsPage } from '../how-many-animals/index.js'
import { spyOnConfig } from '../../../common/test-helpers/config.js'
import {
  destinationFarmAddressPage,
  DestinationFarmAddressPage
} from './index.js'

const sectionKey = 'destination'
const question =
  'What is the address of the farm or premises where the animals are going to?'
const questionKey = 'destinationFarmAddress'
const view = 'common/model/page/question-page.njk'
const pageUrl = '/destination/destination-farm-address'

describe('DestinationFarmAddressPage', () => {
  let page

  beforeEach(() => {
    page = new DestinationFarmAddressPage()
  })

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
    expect(page.questionI18nKey).toBe(
      'tb.destination.destinationFarmAddress.question'
    )
  })

  it('should have the correct view', () => {
    expect(page.view).toBe(view)
  })

  it('should have the correct Answer model', () => {
    expect(page.Answer).toBe(AddressAnswer)
  })

  it('should export page', () => {
    expect(destinationFarmAddressPage).toBeInstanceOf(
      DestinationFarmAddressPage
    )
  })

  describe('DestinationFarmAddressPage.nextPage', () => {
    describe('off the farm', () => {
      const context = { origin: { onOffFarm: 'off' } }

      afterEach(() => jest.restoreAllMocks())

      it('should return howManyAnimalsPage if coming from iso-unit', () => {
        const nextPage = page.nextPage(null, {
          ...context,
          origin: {
            onOffFarm: 'off',
            originType: 'iso-unit'
          }
        })
        expect(nextPage).toBe(howManyAnimalsPage)
      })

      it('should return howManyAnimalsMaximumPage', () => {
        const nextPage = page.nextPage(null, context)
        expect(nextPage).toBe(howManyAnimalsMaximumPage)
      })

      it.each([
        [true, howManyAnimalsPage],
        [false, howManyAnimalsMaximumPage]
      ])(
        'returns the expected page for a Scottish origin when the flag is %s',
        (enabled, expected) => {
          spyOnConfig('featureFlags', { scotlandEnabled: enabled })

          expect(
            page.nextPage(null, {
              origin: {
                onOffFarm: 'off',
                originType: 'tb-restricted-farm',
                cphNumber: '66/345/6789'
              }
            })
          ).toBe(expected)
        }
      )

      describePageSnapshot({
        describes: 'DestinationFarmAddressPage.content',
        it: 'should render expected response and content',
        pageUrl,
        state: {
          application: context
        }
      })
    })

    describe('on the farm', () => {
      const context = { origin: { onOffFarm: 'on', originType: 'market' } }

      it('should return how many animals maximum page if origin is not TB restricted farm', () => {
        const nextPage = page.nextPage(null, context)
        expect(nextPage).toBe(howManyAnimalsMaximumPage)
      })

      it('should return how many animals page if origin is TB restricted farm', () => {
        const marketContext = {
          origin: { onOffFarm: 'on', originType: 'tb-restricted-farm' }
        }
        const nextPage = page.nextPage(null, marketContext)
        expect(nextPage).toBe(howManyAnimalsPage)
      })

      it('should return how many animals page if origin is Other TB restricted', () => {
        const marketContext = {
          origin: { onOffFarm: 'on', originType: 'other' }
        }
        const nextPage = page.nextPage(null, marketContext)
        expect(nextPage).toBe(howManyAnimalsPage)
      })

      describePageSnapshot({
        describes: 'DestinationFarmAddressPage.content',
        it: 'should render expected response and content',
        pageUrl,
        state: {
          application: context
        }
      })
    })
  })
})
