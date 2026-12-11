import { OriginTypeAnswer } from '~/src/server/common/model/answer/origin-type/origin-type.js'
import { DestinationTypeAnswer } from '~/src/server/common/model/answer/destination-type/destination-type.js'
import { isScotlandAndEnabled } from '../scotland/index.js'

/** @import { TbApplicationModel } from '../../application.js' */
/** @import { RawApplicationState } from '../../../common/model/state/state-manager.js' */

const UNRESTRICTED_ORIGIN_TYPES = new Set(['market', 'unrestricted-farm'])
const SALE_DESTINATION_TYPES = new Set([
  'dedicated-sale',
  'afu',
  'afu-or-market'
])

/**
 * @param {string} originType
 * @param {string} destinationType
 * @param {TbApplicationModel | RawApplicationState} application
 * @returns {string}
 */
export function determineLicenceType(originType, destinationType, application) {
  const isOriginRestricted = OriginTypeAnswer.isTbRestricted(originType)
  const isDestinationRestricted =
    DestinationTypeAnswer.isTbRestricted(destinationType)
  const isDestinationSale = SALE_DESTINATION_TYPES.has(destinationType)

  if (originType === 'iso-unit') {
    if (destinationType === 'slaughter') {
      return 'TB24'
    }
    if (destinationType === 'afu') {
      return 'TB16'
    }
  }

  if (
    isOriginRestricted &&
    destinationType === 'slaughter' &&
    isScotlandAndEnabled(application)
  ) {
    return 'TB24'
  }

  if (UNRESTRICTED_ORIGIN_TYPES.has(originType) && isDestinationRestricted) {
    return 'TB15'
  }

  if (isOriginRestricted && isDestinationRestricted) {
    return 'TB16'
  }

  if (
    (isOriginRestricted && isDestinationSale) ||
    (originType === 'afu' &&
      (destinationType === 'slaughter' || isDestinationSale))
  ) {
    return 'TB16e'
  }

  if (isOriginRestricted && destinationType === 'slaughter') {
    return 'TB24c'
  }

  return ''
}
