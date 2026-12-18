import { additionalInfo } from './additional-info/index.js'
import { contactTbRestrictedFarm } from './contact-tb-restricted-farm/index.js'
import { destinationFarmAddress } from './destination-farm-address/index.js'
import { destinationFarmCph } from './destination-farm-cph/index.js'
import { destinationType } from './destination-type/index.js'
import { generalLicence } from './general-licence/index.js'
import { quantityHalfHerd } from './quantity-half-herd/index.js'
import { reasonForMovement } from './reason-for-movement/index.js'
import { destinationSummary } from './summary/index.js'
import { howManyAnimals } from './how-many-animals/index.js'
import { howManyAnimalsMaximum } from './how-many-animals-maximum/index.js'
import { checkExistingLicence } from './check-existing-licence-exit-page/index.js'
import { restockReason } from './restock-reason/index.js'
import { restockAnimal } from './restock-animals/index.js'
import { restockAdditionalInfo } from './restock-additional-info/index.js'
import { destinationTypeOther } from './destination-type-other/index.js'
import { afuOnlyOffExit } from './afu-only-off-exit-page/index.js'
import { afuOnlyOnExit } from './afu-only-on-exit-page/index.js'
import { movementDate } from './movement-date/index.js'
import { ownBothOriginAndDestination } from './own-both-origin-and-destination/index.js'
import { slaughterDate } from './slaughter-date/index.js'
import { sameSlaughterDate } from './same-slaughter-date/index.js'
import { fiftyPercentWarning } from './fifty-percent-warning/index.js'
import { fiftyPercentWarningWales } from './fifty-percent-warning-wales/index.js'

/**
 * @satisfies {ServerRegisterPluginObject<void>}
 */
export const destination = {
  plugin: {
    name: 'destination',
    async register(server) {
      await server.register([
        destinationTypeOther,
        destinationType,
        generalLicence,
        destinationSummary,
        contactTbRestrictedFarm,
        destinationFarmCph,
        destinationFarmAddress,
        reasonForMovement,
        additionalInfo,
        quantityHalfHerd,
        howManyAnimals,
        howManyAnimalsMaximum,
        checkExistingLicence,
        restockReason,
        restockAnimal,
        restockAdditionalInfo,
        afuOnlyOffExit,
        afuOnlyOnExit,
        movementDate,
        ownBothOriginAndDestination,
        sameSlaughterDate,
        slaughterDate,
        fiftyPercentWarning,
        fiftyPercentWarningWales
      ])
    }
  }
}

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 */
