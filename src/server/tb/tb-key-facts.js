/** @import { TbApplicationModel } from './application.js' */
/** @import { SectionModelV1 } from '../common/model/section/section-model/section-model-v1.js' */

import { getCountryFromCph } from '../common/helpers/cph-number/cph-country/index.js'
import { LANGUAGE_CODES } from '../common/helpers/i18n/index.js'
import { getRequesterCph } from './helpers/cph-number/index.js'
import { determineLicenceType } from './helpers/licence-type/index.js'
import { OriginTypeAnswer } from '../common/model/answer/origin-type/origin-type.js'

// Constants
const MOVEMENT_ON = 'on'
const MOVEMENT_OFF = 'off'

/** @type {Record<string, string>} */
const KEY_FACT_TYPES = {
  licenceType: 'text',
  requester: 'text',
  movementDirection: 'text',
  numberOfCattle: 'number',
  originCph: 'text',
  originAddress: 'address',
  originKeeperName: 'name',
  destinationCph: 'text',
  destinationAddress: 'address',
  destinationKeeperName: 'name',
  requesterCph: 'text',
  country: 'text',
  additionalInformation: 'text',
  biosecurityMaps: 'file',
  earTags: 'text',
  language: 'text'
}

/**
 * @param {Record<string, any>} keyFacts
 * @param {string} field
 * @param {any} value
 */
function setKeyFact(keyFacts, field, value) {
  keyFacts[field] = { type: KEY_FACT_TYPES[field], value }
}

/**
 * @param {Record<string, any>} keyFacts
 * @param {SectionModelV1} section
 * @param {string} keyFactFieldName
 * @param {string} sourceFieldName
 * @returns {void}
 */
function addOptionalField(
  keyFacts,
  section,
  keyFactFieldName,
  sourceFieldName
) {
  const value = section.getSectionAnswer(sourceFieldName)?.data?.value
  if (value) {
    setKeyFact(keyFacts, keyFactFieldName, value)
  } else {
    delete keyFacts[keyFactFieldName]
  }
}

/**
 * @param {Record<string, any>} keyFacts
 * @param {SectionModelV1} origin
 * @param {SectionModelV1} licence
 */
function addOptionalKeeperNames(keyFacts, origin, licence) {
  const onOffFarm = origin.getSectionAnswer('onOffFarm')?.data?.value
  const originType = origin.getSectionAnswer('originType')?.data?.value
  const isOnFarm = onOffFarm === MOVEMENT_ON
  const isOffFarm = onOffFarm === MOVEMENT_OFF
  const isOriginRestricted = OriginTypeAnswer.isTbRestricted(originType)
  const fullName = licence.getSectionAnswer('fullName')?.data?.value
  const yourName = licence.getSectionAnswer('yourName')?.data?.value

  // Origin keeper name: set for OFF farm OR (ON farm AND origin restricted)
  if (fullName && (isOffFarm || (isOnFarm && isOriginRestricted))) {
    setKeyFact(keyFacts, 'originKeeperName', fullName)
  }

  // Destination keeper name: only for ON farm movements
  if (isOnFarm) {
    const nameToUse = isOriginRestricted ? yourName : fullName
    if (nameToUse) {
      setKeyFact(keyFacts, 'destinationKeeperName', nameToUse)
    }
  }
}

/**
 * @param {Record<string, any>} keyFacts
 * @param {TbApplicationModel} application
 */
function addRequesterCph(keyFacts, application) {
  const requesterCph = getRequesterCph(application)
  if (requesterCph) {
    setKeyFact(keyFacts, 'requesterCph', requesterCph)
  }
}

/**
 * The country of the requester's CPH, left out if it can't be derived.
 * @param {Record<string, any>} keyFacts
 * @param {TbApplicationModel} application
 */
function addCountry(keyFacts, application) {
  const country = getCountryFromCph(getRequesterCph(application))
  if (country) {
    setKeyFact(keyFacts, 'country', country)
  }
}

/**
 * @param {Record<string, any>} keyFacts
 * @param {SectionModelV1} biosecurityMap
 */
function addBiosecurityMaps(keyFacts, biosecurityMap) {
  const biosecurityMaps = extractBiosecurityMaps(biosecurityMap)
  if (biosecurityMaps.length > 0) {
    setKeyFact(keyFacts, 'biosecurityMaps', biosecurityMaps)
  }
}

/**
 * Merges the calf and older animal ear tags into one key fact, calves first.
 * The over-42-days page shares the earTags answer. Joined with CRLF because
 * that is how browsers submit the line breaks within each answer.
 * @param {Record<string, any>} keyFacts
 * @param {SectionModelV1} identification
 */
function addEarTags(keyFacts, identification) {
  const earTags = ['earTagsCalves', 'earTags']
    .map((key) => identification.getSectionAnswer(key)?.data?.value)
    .filter(Boolean)

  if (earTags.length > 0) {
    setKeyFact(keyFacts, 'earTags', earTags.join('\r\n'))
  }
}

/**
 * Determines the requester based on movement direction.
 * @param {SectionModelV1} origin
 */
function determineRequester(origin) {
  const onOffFarm = origin.getSectionAnswer('onOffFarm')?.data?.value
  return onOffFarm === MOVEMENT_ON ? 'destination' : 'origin'
}

/**
 * @param {SectionModelV1} biosecurityMap
 */
function extractBiosecurityMaps(biosecurityMap) {
  const maps = []

  const uploadPlan = biosecurityMap.getSectionAnswer('upload-plan')?.data?.value
  const path = uploadPlan?.path
  const skipped = uploadPlan?.skipped

  if (path && !skipped) {
    maps.push(path)
  }

  return maps
}

/**
 * @param {SectionModelV1} origin
 * @param {SectionModelV1} destination
 * @param {TbApplicationModel} application
 */
function buildBasicKeyFacts(origin, destination, application) {
  const originType = origin.getSectionAnswer('originType')?.data?.value
  const destinationType =
    destination.getSectionAnswer('destinationType')?.data?.value

  const animalCount =
    destination.getSectionAnswer('howManyAnimals')?.data?.value ??
    destination.getSectionAnswer('howManyAnimalsMaximum')?.data?.value ??
    null

  const keyFacts = {}
  setKeyFact(
    keyFacts,
    'licenceType',
    determineLicenceType(originType, destinationType, application)
  )
  setKeyFact(keyFacts, 'requester', determineRequester(origin))
  setKeyFact(
    keyFacts,
    'movementDirection',
    origin.getSectionAnswer('onOffFarm')?.data?.value
  )
  setKeyFact(
    keyFacts,
    'additionalInformation',
    destination.getSectionAnswer('additionalInfo')?.data?.value ?? ''
  )

  if (animalCount) {
    setKeyFact(keyFacts, 'numberOfCattle', Number.parseInt(animalCount, 10))
  }

  return keyFacts
}

/**
 * Generates TB key facts from the raw application state.
 * @param {TbApplicationModel} application
 * @param {string} [language]
 */
export function tbKeyFacts(application, language = LANGUAGE_CODES.english) {
  const origin = /** @type {SectionModelV1} */ (
    application.getSection('origin')
  )
  const destination = /** @type {SectionModelV1} */ (
    application.getSection('destination')
  )
  const licence = /** @type {SectionModelV1} */ (
    application.getSection('licence')
  )
  const biosecurityMap = /** @type {SectionModelV1} */ (
    application.getSection('biosecurity-map')
  )
  const identification = /** @type {SectionModelV1} */ (
    application.getSection('identification')
  )

  if (!origin || !destination || !licence) {
    throw new Error('Missing required section(s) for key facts generation')
  }
  const keyFacts = buildBasicKeyFacts(origin, destination, application)

  addOptionalField(keyFacts, origin, 'originCph', 'cphNumber')
  addOptionalField(keyFacts, origin, 'originAddress', 'address')
  addOptionalField(
    keyFacts,
    destination,
    'destinationCph',
    'destinationFarmCph'
  )
  addOptionalField(
    keyFacts,
    destination,
    'destinationAddress',
    'destinationFarmAddress'
  )

  addOptionalKeeperNames(keyFacts, origin, licence)
  addRequesterCph(keyFacts, application)
  addCountry(keyFacts, application)

  if (biosecurityMap) {
    addBiosecurityMaps(keyFacts, biosecurityMap)
  }

  if (identification) {
    addEarTags(keyFacts, identification)
  }

  setKeyFact(keyFacts, 'language', language)

  return keyFacts
}
