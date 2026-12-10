/** @import { TbApplicationModel } from '../../application.js' */
/** @import { SectionModelV1 } from '../../../common/model/section/section-model/section-model-v1.js' */

/**
 * Gets the requester's CPH from the movement direction and application answers.
 * @param {TbApplicationModel} application
 * @returns {string | undefined}
 */
export function getRequesterCph(application) {
  const origin = /** @type {SectionModelV1 | undefined} */ (
    application.getSection('origin')
  )
  const destination = /** @type {SectionModelV1 | undefined} */ (
    application.getSection('destination')
  )
  const isOnFarm = origin?.getSectionAnswer('onOffFarm')?.data?.value === 'on'
  const originCph = origin?.getSectionAnswer('cphNumber')?.data?.value
  const destinationCph =
    destination?.getSectionAnswer('destinationFarmCph')?.data?.value

  if (isOnFarm && destinationCph) {
    return destinationCph
  } else if (!isOnFarm && originCph) {
    return originCph
  }
}
