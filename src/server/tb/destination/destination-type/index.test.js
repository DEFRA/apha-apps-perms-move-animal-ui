import {
  destinationTypePage,
  DestinationTypePage,
  DestinationTypeController
} from './index.js'
import { DestinationTypeAnswer } from '../../../common/model/answer/destination-type/destination-type.js'
import { destinationGeneralLicencePage } from '../general-licence/index.js'
import { destinationFarmCphPage } from '../destination-farm-cph/index.js'
import { describePageSnapshot } from '../../../common/test-helpers/snapshot-page.js'
import { checkExistingLicenceExitPage } from '../check-existing-licence-exit-page/index.js'
import { destinationTypeOtherPage } from '../destination-type-other/index.js'
import { additionalInfoPage } from '../additional-info/index.js'
import { afuOnlyOffExitPage } from '../afu-only-off-exit-page/index.js'
import { afuOnlyOnExitPage } from '../afu-only-on-exit-page/index.js'
import { destinationFarmAddressPage } from '../destination-farm-address/index.js'
import { ownBothOriginAndDestinationPage } from '../own-both-origin-and-destination/index.js'
import { spyOnConfig } from '../../../common/test-helpers/config.js'
import { validOriginSectionState } from '../../../common/test-helpers/journey-state.js'

/** @import {DestinationTypeData} from '../../../common/model/answer/destination-type/destination-type.js' */

const sectionKey = 'destination'
const question = 'Where are the animals going to?'
const questionKey = 'destinationType'
const view = 'common/model/page/question-page.njk'
const pageUrl = '/destination/type-of-destination'

const page = new DestinationTypePage()

describe('DestinationTypePage', () => {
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
    expect(page.questionI18nKey).toBe('tb.destination.destinationType.question')
  })

  it('should have the correct view', () => {
    expect(page.view).toBe(view)
  })

  it('should have the correct Answer model', () => {
    expect(page.Answer).toBe(DestinationTypeAnswer)
  })

  it('should export page', () => {
    expect(destinationTypePage).toBeInstanceOf(DestinationTypePage)
  })
})

describe('DestinationTypePage.nextPage', () => {
  describe('off the farm', () => {
    const context = { origin: { onOffFarm: 'off' } }

    it('should return destinationFarmAddressPage when going from iso-unit to slaughter', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'slaughter' })
      const nextPage = page.nextPage(answer, {
        origin: {
          onOffFarm: 'off',
          originType: 'iso-unit'
        }
      })

      expect(nextPage).toBe(destinationFarmAddressPage)
    })

    it('should return additionalInfoPage when going from tb-restricted to afu-or-market', () => {
      const answer = new DestinationTypeAnswer({
        destinationType: 'afu-or-market'
      })
      const nextPage = page.nextPage(answer, {
        origin: {
          onOffFarm: 'off',
          originType: 'tb-restricted-farm'
        }
      })

      expect(nextPage).toBe(additionalInfoPage)
    })

    it('should return destinationFarmCphPage when going from iso-unit to afu', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'afu' })
      const nextPage = page.nextPage(answer, {
        origin: {
          onOffFarm: 'off',
          originType: 'iso-unit'
        }
      })

      expect(nextPage).toBe(destinationFarmCphPage)
    })

    it('should return contact tb restricted farm page when answer is "tb-restricted-farm"', () => {
      const answer = new DestinationTypeAnswer({
        destinationType: 'tb-restricted-farm'
      })
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(ownBothOriginAndDestinationPage)
    })

    it('should return general licence page when answer is "slaughter"', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'slaughter' })
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(destinationGeneralLicencePage)
    })

    describe('Scottish TB-restricted origins going to slaughter', () => {
      afterEach(() => jest.restoreAllMocks())

      it.each([
        [true, '66/345/6789', destinationFarmCphPage],
        [false, '66/345/6789', destinationGeneralLicencePage],
        [true, '12/345/6789', destinationGeneralLicencePage],
        [true, undefined, destinationGeneralLicencePage]
      ])(
        'uses Scotland flag %s for origin CPH %s',
        (scotlandEnabled, cphNumber, expected) => {
          spyOnConfig('featureFlags', { scotlandEnabled })
          const answer = new DestinationTypeAnswer({
            destinationType: 'slaughter'
          })

          expect(
            page.nextPage(answer, {
              origin: {
                onOffFarm: 'off',
                originType: 'tb-restricted-farm',
                cphNumber
              }
            })
          ).toBe(expected)
        }
      )

      it('does not change routing for a different destination', () => {
        spyOnConfig('featureFlags', { scotlandEnabled: true })
        const answer = new DestinationTypeAnswer({
          destinationType: 'dedicated-sale'
        })

        expect(
          page.nextPage(answer, {
            origin: {
              onOffFarm: 'off',
              originType: 'tb-restricted-farm',
              cphNumber: '66/345/6789'
            }
          })
        ).toBe(additionalInfoPage)
      })
    })

    it('should return the check existing licence exit page when answer is "iso unit"', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'iso-unit' })
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(checkExistingLicenceExitPage)
    })

    it('should return additionalInfoPage page when answer is "dedicated-sale"', () => {
      const answer = new DestinationTypeAnswer({
        destinationType: 'dedicated-sale'
      })
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(additionalInfoPage)
    })

    it('should return additionalInfoPage page when answer is "afu-or-market"', () => {
      const answer = new DestinationTypeAnswer({
        destinationType: 'afu-or-market'
      })
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(additionalInfoPage)
    })

    it('should return exitPage when answer is "other"', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'other' })
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(ownBothOriginAndDestinationPage)
    })

    it('should return AFU off-farm exit page when moving off from AFU and other is selected', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'other' })
      const nextPage = page.nextPage(answer, {
        origin: {
          onOffFarm: 'off',
          originType: 'afu'
        }
      })

      expect(nextPage).toBe(afuOnlyOffExitPage)
    })

    it('should return check existing licence exit page when moving off from AFU to slaughter', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'slaughter' })
      const nextPage = page.nextPage(answer, {
        origin: {
          onOffFarm: 'off',
          originType: 'afu'
        }
      })

      expect(nextPage).toBe(checkExistingLicenceExitPage)
    })

    describePageSnapshot({
      describes: 'DestinationTypePage.content',
      it: 'should render expected response and content',
      pageUrl,
      state: {
        application: context
      }
    })
  })

  describe('on the farm', () => {
    const context = { origin: { onOffFarm: 'on' } }

    afterAll(jest.resetAllMocks)

    it('should return destination-farm-cph no matter what the answer', () => {
      const answer = new DestinationTypeAnswer(undefined)
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(destinationFarmCphPage)
    })

    it('should go to the correct page if moving on and other is selected', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'other' })
      const context = {
        origin: {
          onOffFarm: 'on',
          originType: 'afu'
        }
      }
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(afuOnlyOnExitPage)
    })

    it('should return destination-farm-cph when moving on from AFU to AFU', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'afu' })
      const context = {
        origin: {
          onOffFarm: 'on',
          originType: 'afu'
        }
      }
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(destinationFarmCphPage)
    })

    it('should return destination-farm-cph when moving on from AFU to afu-or-market', () => {
      const answer = new DestinationTypeAnswer({
        destinationType: 'afu-or-market'
      })
      const context = {
        origin: {
          onOffFarm: 'on',
          originType: 'afu'
        }
      }
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(destinationFarmCphPage)
    })

    it('should go to the correct page if coming to and from afu', () => {
      const answer = new DestinationTypeAnswer({ destinationType: 'other' })
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(destinationTypeOtherPage)
    })

    it('should return destination-farm-cph for restricted -> restricted', () => {
      const context = {
        origin: { onOffFarm: 'on', originType: 'tb-restricted-farm' }
      }
      const answer = new DestinationTypeAnswer(
        {
          destinationType: 'tb-restricted-farm'
        },
        context
      )
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(destinationFarmCphPage)
    })

    it('should return check existing licence exit page for unrestricted-farm to afu', () => {
      const context = {
        origin: { onOffFarm: 'on', originType: 'unrestricted-farm' }
      }
      const answer = new DestinationTypeAnswer(
        {
          destinationType: 'afu'
        },
        context
      )
      const nextPage = page.nextPage(answer, context)
      expect(nextPage).toBe(checkExistingLicenceExitPage)
    })

    describePageSnapshot({
      describes: 'DestinationTypePage.content',
      it: 'should render expected response and content',
      pageUrl,
      state: { application: context }
    })
  })
})

describe('DestinationTypeController.onAnswerSaved', () => {
  const controller = new DestinationTypeController(new DestinationTypePage())

  afterEach(() => jest.restoreAllMocks())

  it('should log the determined licence type when destination type is entered', () => {
    const req = /** @type {any} */ ({ logger: { info: jest.fn() } })
    const answer = new DestinationTypeAnswer({
      destinationType: 'tb-restricted-farm'
    })
    const applicationState = {
      origin: { originType: 'tb-restricted-farm' }
    }

    controller.onAnswerSaved(req, answer, applicationState)

    expect(req.logger.info).toHaveBeenCalledWith(
      {
        event: 'licence_type_determined',
        stage: 'destination',
        licenceType: 'TB16'
      },
      "Licence type 'TB16' determined when destination type was entered"
    )
  })

  it.each(
    /** @type {[DestinationTypeData, string][]} */ ([
      ['slaughter', 'TB24'],
      ['afu', 'TB16']
    ])
  )(
    'should log the licence type for an isolation unit to %s',
    (destinationType, licenceType) => {
      const req = /** @type {any} */ ({ logger: { info: jest.fn() } })
      const answer = new DestinationTypeAnswer({ destinationType })
      const applicationState = {
        origin: { onOffFarm: 'off', originType: 'iso-unit' }
      }

      controller.onAnswerSaved(req, answer, applicationState)

      expect(req.logger.info).toHaveBeenCalledWith(
        { event: 'licence_type_determined', stage: 'destination', licenceType },
        `Licence type '${licenceType}' determined when destination type was entered`
      )
    }
  )

  it('should log TB24 for a Scottish restricted farm moving to slaughter', () => {
    spyOnConfig('featureFlags', { scotlandEnabled: true })
    const req = /** @type {any} */ ({ logger: { info: jest.fn() } })
    const answer = new DestinationTypeAnswer({ destinationType: 'slaughter' })
    const applicationState = {
      origin: { ...validOriginSectionState, cphNumber: '66/345/6789' }
    }

    controller.onAnswerSaved(req, answer, applicationState)

    expect(req.logger.info).toHaveBeenCalledWith(
      {
        event: 'licence_type_determined',
        stage: 'destination',
        licenceType: 'TB24'
      },
      "Licence type 'TB24' determined when destination type was entered"
    )
  })

  it('should log an empty licence type when it cannot be determined', () => {
    const req = /** @type {any} */ ({ logger: { info: jest.fn() } })
    const answer = new DestinationTypeAnswer({
      destinationType: 'afu'
    })
    const applicationState = {
      origin: { originType: 'market' }
    }

    controller.onAnswerSaved(req, answer, applicationState)

    expect(req.logger.info).toHaveBeenCalledWith(
      {
        event: 'licence_type_determined',
        stage: 'destination',
        licenceType: ''
      },
      "Licence type '' determined when destination type was entered"
    )
  })
})
