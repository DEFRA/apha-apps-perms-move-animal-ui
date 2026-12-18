import { config } from '~/src/config/config.js'
import { getCountryFromCph } from '~/src/server/common/helpers/cph-number/cph-country/index.js'
import { getRequesterCph } from '../cph-number/index.js'

/** @import { TbApplicationModel } from '../../application.js' */
/** @import { RawApplicationState } from '../../../common/model/state/state-manager.js' */

/**
 * @param {TbApplicationModel | RawApplicationState} application
 * @returns {boolean}
 */
export function isScotlandAndEnabled(application) {
  return (
    config.get('featureFlags').scotlandEnabled &&
    getCountryFromCph(getRequesterCph(application)) === 'Scotland'
  )
}

/**
 * @param {TbApplicationModel | RawApplicationState} application
 * @returns {boolean}
 */
export function isWalesAndEnabled(application) {
  return (
    config.get('featureFlags').walesEnabled &&
    getCountryFromCph(getRequesterCph(application)) === 'Wales'
  )
}
