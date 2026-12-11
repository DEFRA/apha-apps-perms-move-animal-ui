/** @import { TbApplicationModel } from '../../application.js' */
/** @import { SectionModelV1 } from '../../../common/model/section/section-model/section-model-v1.js' */
/** @import { RawApplicationState } from '../../../common/model/state/state-manager.js' */

/**
 * @param {TbApplicationModel | RawApplicationState} application
 * @param {string} sectionKey
 * @param {string} questionKey
 */
function getAnswer(application, sectionKey, questionKey) {
  if (typeof application.getSection === 'function') {
    const section = /** @type {SectionModelV1 | undefined} */ (
      application.getSection(sectionKey)
    )
    return section?.getSectionAnswer(questionKey)?.data?.value
  }

  return application[sectionKey]?.[questionKey]
}

/**
 * Gets the requester's CPH from the movement direction and application answers.
 * @param {TbApplicationModel | RawApplicationState} application
 * @returns {string | undefined}
 */
export function getRequesterCph(application) {
  const isOnFarm = getAnswer(application, 'origin', 'onOffFarm') === 'on'
  const originCph = getAnswer(application, 'origin', 'cphNumber')
  const destinationCph = getAnswer(
    application,
    'destination',
    'destinationFarmCph'
  )

  if (isOnFarm && destinationCph) {
    return destinationCph
  }

  if (!isOnFarm && originCph) {
    return originCph
  }

  return undefined
}
