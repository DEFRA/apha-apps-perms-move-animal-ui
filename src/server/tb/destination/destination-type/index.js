import { DestinationTypeAnswer } from '~/src/server/common/model/answer/destination-type/destination-type.js'
import { QuestionPage } from '../../../common/model/page/question-page-model.js'
import { TbQuestionPageController } from '../../question-page-controller.js'
import { determineLicenceType } from '../../tb-key-facts.js'
import { destinationGeneralLicencePage } from '../general-licence/index.js'
import { destinationFarmCphPage } from '../destination-farm-cph/index.js'
import { checkExistingLicenceExitPage } from '../check-existing-licence-exit-page/index.js'
import { additionalInfoPage } from '../additional-info/index.js'
import { afuOnlyOffExitPage } from '../afu-only-off-exit-page/index.js'
import { destinationTypeOtherPage } from '../destination-type-other/index.js'
import { afuOnlyOnExitPage } from '../afu-only-on-exit-page/index.js'
import { destinationFarmAddressPage } from '../destination-farm-address/index.js'
import { ownBothOriginAndDestinationPage } from '../own-both-origin-and-destination/index.js'
import { OriginTypeAnswer } from '~/src/server/common/model/answer/origin-type/origin-type.js'
import { getCountryFromCph } from '~/src/server/common/helpers/cph-number/cph-country/index.js'
import { getRequesterCph } from '../../helpers/cph-number/index.js'
import { config } from '~/src/config/config.js'

/** @import { AnswerErrors } from "~/src/server/common/model/answer/validation.js" */
/** @import { RawApplicationState } from '../../../common/model/state/state-manager.js' */
/** @import { Request } from '@hapi/hapi' */

const offFarmNextPageMapping = {
  'tb-restricted-farm': ownBothOriginAndDestinationPage,
  slaughter: destinationGeneralLicencePage,
  'dedicated-sale': additionalInfoPage,
  'iso-unit': checkExistingLicenceExitPage,
  'afu-or-market': additionalInfoPage,
  other: ownBothOriginAndDestinationPage
}

/**
 * @param {string} originType
 * @param {string} destType
 * @param {RawApplicationState} context
 */
function isScottishRestrictedToSlaughter(originType, destType, context) {
  return (
    config.get('featureFlags').scotlandEnabled &&
    OriginTypeAnswer.isTbRestricted(originType) &&
    destType === 'slaughter' &&
    getCountryFromCph(getRequesterCph(context)) === 'Scotland'
  )
}

export class DestinationTypePage extends QuestionPage {
  urlPath = '/destination/type-of-destination'
  sectionKey = 'destination'
  question = 'Where are the animals going to?'
  questionI18nKey = 'tb.destination.destinationType.question'
  questionKey = 'destinationType'

  Answer = DestinationTypeAnswer

  /**
   * @param {DestinationTypeAnswer} answer
   * @param {RawApplicationState} context
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  nextPage(answer, context) {
    const origin = context?.origin
    const originType = origin?.originType
    const destType = answer.value
    if (origin?.onOffFarm === 'on') {
      return this._onFarmNextPage(originType, destType)
    } else {
      return this._offFarmNextPage(originType, destType, context)
    }
  }

  _onFarmNextPage(originType, destType) {
    // Origin AFU
    if (originType === 'afu') {
      if (destType === 'other') {
        return afuOnlyOnExitPage
      }
      if (destType === 'afu-or-market') {
        return destinationFarmCphPage
      }
    }

    // Origin NOT AFU
    if (destType === 'other') {
      return destinationTypeOtherPage
    }
    if (originType === 'unrestricted-farm' && destType === 'afu') {
      return checkExistingLicenceExitPage
    }

    return destinationFarmCphPage
  }

  _offFarmNextPage(originType, destType, context) {
    if (originType === 'afu') {
      if (destType === 'slaughter') {
        return checkExistingLicenceExitPage
      }
      if (destType === 'other') {
        return afuOnlyOffExitPage
      }
    }

    if (originType === 'iso-unit' && destType === 'slaughter') {
      return destinationFarmAddressPage
    }

    if (originType === 'iso-unit' && destType === 'afu') {
      return destinationFarmCphPage
    }

    if (destType === 'afu-or-market') {
      return additionalInfoPage
    }

    if (isScottishRestrictedToSlaughter(originType, destType, context)) {
      return destinationFarmCphPage
    }

    return offFarmNextPageMapping[destType]
  }

  /** @param {AnswerErrors} errors */
  errorMessages(errors) {
    return Object.entries(errors).map(([key, value]) => ({
      text: value.text,
      href: `#${key}`
    }))
  }
}

export const destinationTypePage = new DestinationTypePage()

export class DestinationTypeController extends TbQuestionPageController {
  /**
   * @param {Request} req
   * @param {DestinationTypeAnswer} answer
   * @param {RawApplicationState} applicationState
   */
  onAnswerSaved(req, answer, applicationState) {
    const originType = applicationState?.origin?.originType
    const destType = answer.value
    const licenceType = determineLicenceType(originType, destType)

    req.logger.info(
      { event: 'licence_type_determined', stage: 'destination', licenceType },
      `Licence type '${licenceType}' determined when destination type was entered`
    )
  }
}

/**
 * @satisfies {ServerRegisterPluginObject<void>}
 */
export const destinationType = new DestinationTypeController(
  new DestinationTypePage()
).plugin()

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 */
