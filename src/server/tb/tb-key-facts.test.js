import { subDays } from 'date-fns'
import { LANGUAGE_CODES } from '../common/helpers/i18n/index.js'
import { DestinationTypeAnswer } from '../common/model/answer/destination-type/destination-type.js'
import { determineLicenceType, tbKeyFacts } from './tb-key-facts.js'
import { IdentificationSection } from './identification/section.js'
import { validIdentificationSectionState } from '../common/test-helpers/journey-state.js'

/** @import { RawApplicationState } from '~/src/server/common/model/state/state-manager.js' */
/** @import { TbApplicationModel } from './application.js' */

const createState = (overrides = {}) => ({
  origin: {},
  destination: {},
  licence: {},
  'biosecurity-map': {},
  ...overrides
})

/** @param {Record<string, any>} data */
const createSection = (data = {}) => ({
  getSectionAnswer: (questionKey) => {
    const value = data[questionKey]
    if (value === undefined) {
      return undefined
    }

    return {
      data: { value }
    }
  }
})

/** @param {RawApplicationState} state */
const createApplication = (state) => ({
  getSection: (sectionKey) => {
    if (!(sectionKey in state)) {
      return undefined
    }

    return createSection(state[sectionKey])
  }
})

/**
 * @param {RawApplicationState} state
 * @param {string} [language]
 */
const generateKeyFacts = (state, language) =>
  tbKeyFacts(
    /** @type {TbApplicationModel} */ (createApplication(state)),
    language
  )

/**
 * @param {RawApplicationState} state
 * @param {string} field
 */
const getKeyFactValue = (state, field) => generateKeyFacts(state)[field]?.value

describe('determineLicenceType', () => {
  describe('isolation unit origin', () => {
    it('should return TB24 for iso-unit to slaughter', () => {
      expect(determineLicenceType('iso-unit', 'slaughter')).toBe('TB24')
    })

    it('should return TB16 for iso-unit to afu', () => {
      expect(determineLicenceType('iso-unit', 'afu')).toBe('TB16')
    })

    // Guard: a destination added to the form for an isolation unit origin
    // must get a licence type too, or its applications submit without one.
    it('should give a licence type for every destination offered from an iso-unit', () => {
      const { options } = DestinationTypeAnswer.config({
        origin: { onOffFarm: 'off', originType: 'iso-unit' }
      })
      const destinations = Object.keys(options)

      expect(destinations.length).toBeGreaterThan(0)
      destinations.forEach((destination) => {
        expect(determineLicenceType('iso-unit', destination)).not.toBe('')
      })
    })

    it.each(['tb-restricted-farm', 'dedicated-sale', 'afu-or-market', 'other'])(
      'should return empty string for iso-unit to %s',
      (destination) => {
        expect(determineLicenceType('iso-unit', destination)).toBe('')
      }
    )
  })

  describe('existing rules are unchanged', () => {
    it.each([
      ['market', 'tb-restricted-farm', 'TB15'],
      ['unrestricted-farm', 'tb-restricted-farm', 'TB15'],
      ['market', 'other', 'TB15'],
      ['tb-restricted-farm', 'tb-restricted-farm', 'TB16'],
      ['other', 'tb-restricted-farm', 'TB16'],
      ['tb-restricted-farm', 'other', 'TB16'],
      ['tb-restricted-farm', 'dedicated-sale', 'TB16e'],
      ['tb-restricted-farm', 'afu', 'TB16e'],
      ['tb-restricted-farm', 'afu-or-market', 'TB16e'],
      ['other', 'afu', 'TB16e'],
      ['afu', 'slaughter', 'TB16e'],
      ['afu', 'dedicated-sale', 'TB16e'],
      ['afu', 'afu', 'TB16e'],
      ['afu', 'afu-or-market', 'TB16e'],
      ['tb-restricted-farm', 'slaughter', 'TB24c'],
      ['other', 'slaughter', 'TB24c'],
      ['market', 'market', ''],
      ['unrestricted-farm', 'afu', ''],
      ['afu', 'tb-restricted-farm', ''],
      ['afu', 'iso-unit', '']
    ])('%s to %s should return %p', (origin, destination, expected) => {
      expect(determineLicenceType(origin, destination)).toBe(expected)
    })
  })
})

describe('tbKeyFacts', () => {
  describe('licence type determination', () => {
    const testCases = [
      { origin: 'market', destination: 'tb-restricted-farm', expected: 'TB15' },
      {
        origin: 'tb-restricted-farm',
        destination: 'dedicated-sale',
        expected: 'TB16e'
      },
      { origin: 'afu', destination: 'slaughter', expected: 'TB16e' },
      { origin: 'afu', destination: 'afu-or-market', expected: 'TB16e' },
      {
        origin: 'tb-restricted-farm',
        destination: 'slaughter',
        expected: 'TB24c'
      },
      { origin: 'other', destination: 'slaughter', expected: 'TB24c' },
      { origin: 'iso-unit', destination: 'slaughter', expected: 'TB24' },
      { origin: 'iso-unit', destination: 'afu', expected: 'TB16' },
      { origin: 'market', destination: 'market', expected: '' }
    ]

    testCases.forEach(({ origin, destination, expected }) => {
      it(`should return ${expected || 'empty string'} for ${origin} to ${destination}`, () => {
        const state = createState({
          origin: { originType: origin },
          destination: { destinationType: destination }
        })
        expect(getKeyFactValue(state, 'licenceType')).toBe(expected)
      })
    })
  })

  describe('requester determination', () => {
    it('should return origin when moving off farm', () => {
      const state = createState({
        origin: { onOffFarm: 'off', originType: 'tb-restricted-farm' }
      })
      expect(getKeyFactValue(state, 'requester')).toBe('origin')
    })

    it('should return destination when moving on farm', () => {
      const state = createState({
        origin: { onOffFarm: 'on', originType: 'tb-restricted-farm' }
      })
      expect(getKeyFactValue(state, 'requester')).toBe('destination')
    })
  })

  describe('numberOfCattle', () => {
    it.each([
      ['howManyAnimals', '5', 5],
      ['howManyAnimalsMaximum', '7', 7]
    ])(
      'should convert %s to numberOfCattle as integer',
      (field, value, expected) => {
        const destination =
          field === 'howManyAnimalsMaximum'
            ? { howManyAnimalsMaximum: value }
            : { howManyAnimals: value }

        const state = createState({
          origin: { onOffFarm: 'off', originType: 'tb-restricted-farm' },
          destination
        })

        expect(getKeyFactValue(state, 'numberOfCattle')).toBe(expected)
      }
    )

    it('should prefer howManyAnimals over howManyAnimalsMaximum', () => {
      const state = createState({
        destination: {
          howManyAnimals: '10',
          howManyAnimalsMaximum: '20'
        }
      })
      expect(getKeyFactValue(state, 'numberOfCattle')).toBe(10)
    })

    it.each([
      ['both fields missing', {}],
      ['empty string', { howManyAnimals: '' }],
      ['null', { howManyAnimals: null }],
      ['undefined', { howManyAnimals: undefined }]
    ])('should not include numberOfCattle when %s', (_, destination) => {
      const state = createState({ destination })
      expect(generateKeyFacts(state).numberOfCattle).toBeUndefined()
    })
  })

  describe('requesterCph determination', () => {
    it('should use destination CPH when moving on farm', () => {
      const state = createState({
        origin: { onOffFarm: 'on', cphNumber: '11/111/1111' },
        destination: { destinationFarmCph: '22/222/2222' }
      })
      expect(getKeyFactValue(state, 'requesterCph')).toBe('22/222/2222')
    })

    it('should use origin CPH when moving off farm', () => {
      const state = createState({
        origin: { onOffFarm: 'off', cphNumber: '11/111/1111' },
        destination: { destinationFarmCph: '22/222/2222' }
      })
      expect(getKeyFactValue(state, 'requesterCph')).toBe('11/111/1111')
    })

    it('should not set requesterCph when CPH is missing', () => {
      const stateOnFarm = createState({
        origin: { onOffFarm: 'on' }
      })
      const stateOffFarm = createState({
        origin: { onOffFarm: 'off' }
      })
      expect(generateKeyFacts(stateOnFarm).requesterCph).toBeUndefined()
      expect(generateKeyFacts(stateOffFarm).requesterCph).toBeUndefined()
    })
  })

  describe('keeper name determination', () => {
    const names = {
      fullName: { firstName: 'John', lastName: 'Doe' },
      yourName: { firstName: 'Jane', lastName: 'Smith' }
    }

    it('should set both keeper names for TB-restricted on farm', () => {
      const state = createState({
        origin: { onOffFarm: 'on', originType: 'tb-restricted-farm' },
        licence: names
      })
      const result = generateKeyFacts(state)
      expect(result.originKeeperName.value).toEqual(names.fullName)
      expect(result.destinationKeeperName.value).toEqual(names.yourName)
    })

    it('should set destinationKeeperName for ON farm unrestricted movements', () => {
      const state = createState({
        origin: { onOffFarm: 'on', originType: 'unrestricted-farm' },
        licence: names
      })
      expect(getKeyFactValue(state, 'destinationKeeperName')).toEqual(
        names.fullName
      )
      expect(generateKeyFacts(state).originKeeperName).toBeUndefined()
    })

    it('should not set destinationKeeperName for non-eligible movements', () => {
      const state = createState({
        origin: { onOffFarm: 'off', originType: 'tb-restricted-farm' },
        licence: names
      })
      expect(generateKeyFacts(state).destinationKeeperName).toBeUndefined()
    })

    describe('destinationKeeperName logic based on origin restriction', () => {
      it('should use yourName when origin is restricted and yourName is present', () => {
        const state = createState({
          origin: { onOffFarm: 'on', originType: 'tb-restricted-farm' },
          licence: names
        })
        expect(getKeyFactValue(state, 'destinationKeeperName')).toEqual(
          names.yourName
        )
      })

      it('should use fullName when origin is unrestricted and fullName is present', () => {
        const state = createState({
          origin: { onOffFarm: 'on', originType: 'unrestricted-farm' },
          licence: names
        })
        expect(getKeyFactValue(state, 'destinationKeeperName')).toEqual(
          names.fullName
        )
      })

      it('should not set destinationKeeperName when origin is restricted but yourName is null', () => {
        const state = createState({
          origin: { onOffFarm: 'on', originType: 'tb-restricted-farm' },
          licence: { fullName: names.fullName, yourName: null }
        })
        expect(generateKeyFacts(state).destinationKeeperName).toBeUndefined()
      })

      it('should not set destinationKeeperName when origin is unrestricted and fullName is null', () => {
        const state = createState({
          origin: { onOffFarm: 'on', originType: 'unrestricted-farm' },
          licence: { fullName: null, yourName: names.yourName }
        })
        expect(generateKeyFacts(state).destinationKeeperName).toBeUndefined()
      })
    })
  })

  describe('biosecurity maps extraction', () => {
    it('should extract path when map is uploaded', () => {
      const state = createState({
        'biosecurity-map': {
          'upload-plan': {
            path: 'test-key-123',
            skipped: false
          }
        }
      })
      expect(getKeyFactValue(state, 'biosecurityMaps')).toEqual([
        'test-key-123'
      ])
    })

    it('should not include map when skipped or missing', () => {
      const skippedState = createState({
        'biosecurity-map': {
          'upload-plan': {
            path: 'test-key',
            skipped: true
          }
        }
      })
      const emptyState = createState()

      expect(generateKeyFacts(skippedState).biosecurityMaps).toBeUndefined()
      expect(generateKeyFacts(emptyState).biosecurityMaps).toBeUndefined()
    })
  })

  describe('animal identification', () => {
    const earTags = 'UK123456700001\nUK123456700002'
    const earTagsCalves = 'UK123456700003\n\nuk 1234567 00004'

    it('should send ear tags exactly as entered', () => {
      const state = createState({ identification: { earTags } })

      expect(generateKeyFacts(state).earTags).toEqual({
        type: 'text',
        value: earTags
      })
      expect(generateKeyFacts(state).earTagsCalves).toBeUndefined()
    })

    it('should send calf ear tags exactly as entered', () => {
      const state = createState({ identification: { earTagsCalves } })

      expect(generateKeyFacts(state).earTagsCalves).toEqual({
        type: 'text',
        value: earTagsCalves
      })
      expect(generateKeyFacts(state).earTags).toBeUndefined()
    })

    it('should send calf and older animal ear tags as separate key facts', () => {
      const state = createState({
        identification: { earTags, earTagsCalves }
      })
      const result = generateKeyFacts(state)

      expect(result.earTags).toEqual({ type: 'text', value: earTags })
      expect(result.earTagsCalves).toEqual({
        type: 'text',
        value: earTagsCalves
      })
    })

    it('should not send ear tags when none were collected', () => {
      const noSection = generateKeyFacts(createState())
      const emptySection = generateKeyFacts(
        createState({ identification: { calvesUnder42DaysOld: 'no' } })
      )

      for (const result of [noSection, emptySection]) {
        expect(result).not.toHaveProperty('earTags')
        expect(result).not.toHaveProperty('earTagsCalves')
      }
    })

    describe('from the real identification section', () => {
      /** @param {RawApplicationState} state */
      const earTagKeyFacts = (state) => {
        const identification = IdentificationSection.fromState(state)
        const others = createApplication(createState())
        const { earTags, earTagsCalves } = tbKeyFacts(
          /** @type {TbApplicationModel} */ ({
            getSection: (/** @type {string} */ key) =>
              key === 'identification' ? identification : others.getSection(key)
          })
        )
        return { earTags: earTags?.value, earTagsCalves: earTagsCalves?.value }
      }

      const calfDob = subDays(new Date(), 10)
      const withCalves = {
        calvesUnder42DaysOld: 'yes',
        oldestCalfDob: {
          day: calfDob.getDate().toString(),
          month: (calfDob.getMonth() + 1).toString(),
          year: calfDob.getFullYear().toString()
        },
        earTagsCalves: 'CALF1\nCALF2',
        animals42DaysOldOrOlder: 'yes',
        testingDates: '01/01/2025',
        earTags: 'OLDER1\nOLDER2'
      }

      it('should send ear tags from the over 42 days page', () => {
        expect(
          earTagKeyFacts({ identification: validIdentificationSectionState })
        ).toEqual({
          earTags: validIdentificationSectionState.earTags,
          earTagsCalves: undefined
        })
      })

      it('should send calf and older animal ear tags when both were entered', () => {
        expect(earTagKeyFacts({ identification: withCalves })).toEqual({
          earTags: 'OLDER1\nOLDER2',
          earTagsCalves: 'CALF1\nCALF2'
        })
      })

      it('should not send older animal ear tags left over after answering no to animals 42 days or older', () => {
        expect(
          earTagKeyFacts({
            identification: { ...withCalves, animals42DaysOldOrOlder: 'no' }
          })
        ).toEqual({ earTags: undefined, earTagsCalves: 'CALF1\nCALF2' })
      })

      it('should not send calf ear tags left over after answering no to calves', () => {
        expect(
          earTagKeyFacts({
            identification: { ...withCalves, calvesUnder42DaysOld: 'no' }
          })
        ).toEqual({ earTags: 'OLDER1\nOLDER2', earTagsCalves: undefined })
      })

      it('should send ear tags for an isolation unit movement to slaughter', () => {
        expect(
          earTagKeyFacts({
            origin: { onOffFarm: 'off', originType: 'iso-unit' },
            destination: { destinationType: 'slaughter' },
            identification: { earTags: 'ISO1\nISO2' }
          })
        ).toEqual({ earTags: 'ISO1\nISO2', earTagsCalves: undefined })
      })
    })
  })

  describe('complete transformation', () => {
    it('should transform all fields correctly', () => {
      const state = createState({
        origin: {
          onOffFarm: 'on',
          originType: 'tb-restricted-farm',
          cphNumber: '11/111/1111',
          address: {
            addressLine1: '123 Farm Rd',
            addressTown: 'Town',
            addressPostcode: 'AB1 2CD'
          }
        },
        destination: {
          destinationType: 'tb-restricted-farm',
          destinationFarmCph: '22/222/2222',
          destinationFarmAddress: {
            addressLine1: '456 Ranch Rd',
            addressTown: 'City',
            addressPostcode: 'CD3 4EF'
          },
          howManyAnimals: '10',
          additionalInfo: 'Test info'
        },
        licence: {
          fullName: { firstName: 'John', lastName: 'Doe' },
          yourName: { firstName: 'Jane', lastName: 'Smith' }
        },
        'biosecurity-map': {
          'upload-plan': {
            path: 'map-key',
            skipped: false
          }
        }
      })

      const result = generateKeyFacts(state)

      expect(result).toEqual({
        licenceType: { type: 'text', value: 'TB16' },
        requester: { type: 'text', value: 'destination' },
        movementDirection: { type: 'text', value: 'on' },
        additionalInformation: { type: 'text', value: 'Test info' },
        numberOfCattle: { type: 'number', value: 10 },
        originCph: { type: 'text', value: '11/111/1111' },
        originAddress: {
          type: 'address',
          value: {
            addressLine1: '123 Farm Rd',
            addressTown: 'Town',
            addressPostcode: 'AB1 2CD'
          }
        },
        originKeeperName: {
          type: 'name',
          value: { firstName: 'John', lastName: 'Doe' }
        },
        destinationCph: { type: 'text', value: '22/222/2222' },
        destinationAddress: {
          type: 'address',
          value: {
            addressLine1: '456 Ranch Rd',
            addressTown: 'City',
            addressPostcode: 'CD3 4EF'
          }
        },
        destinationKeeperName: {
          type: 'name',
          value: { firstName: 'Jane', lastName: 'Smith' }
        },
        requesterCph: { type: 'text', value: '22/222/2222' },
        biosecurityMaps: { type: 'file', value: ['map-key'] },
        language: { type: 'text', value: 'en' }
      })
      expect(result.originKeeperName).toBeDefined()
      expect(result.destinationKeeperName).toBeDefined()
      expect(result.originAddress).toBeDefined()
      expect(result.destinationAddress).toBeDefined()
    })

    describe('off farm from an isolation unit', () => {
      const origin = {
        onOffFarm: 'off',
        originType: 'iso-unit',
        cphNumber: '11/111/1111'
      }
      const licence = { fullName: { firstName: 'John', lastName: 'Doe' } }

      it('should build TB24 key facts for movement to slaughter', () => {
        const destinationFarmAddress = {
          addressLine1: '1 Abattoir Lane',
          addressTown: 'Town',
          addressPostcode: 'AB1 2CD'
        }
        const state = createState({
          origin,
          destination: {
            destinationType: 'slaughter',
            destinationFarmAddress,
            howManyAnimals: '3'
          },
          licence
        })

        expect(generateKeyFacts(state)).toEqual({
          licenceType: { type: 'text', value: 'TB24' },
          requester: { type: 'text', value: 'origin' },
          movementDirection: { type: 'text', value: 'off' },
          additionalInformation: { type: 'text', value: '' },
          numberOfCattle: { type: 'number', value: 3 },
          originCph: { type: 'text', value: '11/111/1111' },
          destinationAddress: {
            type: 'address',
            value: destinationFarmAddress
          },
          originKeeperName: { type: 'name', value: licence.fullName },
          requesterCph: { type: 'text', value: '11/111/1111' },
          language: { type: 'text', value: 'en' }
        })
      })

      it('should build TB16 key facts for movement to an AFU', () => {
        const state = createState({
          origin,
          destination: {
            destinationType: 'afu',
            destinationFarmCph: '22/222/2222',
            howManyAnimals: '4'
          },
          licence
        })

        expect(generateKeyFacts(state)).toEqual({
          licenceType: { type: 'text', value: 'TB16' },
          requester: { type: 'text', value: 'origin' },
          movementDirection: { type: 'text', value: 'off' },
          additionalInformation: { type: 'text', value: '' },
          numberOfCattle: { type: 'number', value: 4 },
          originCph: { type: 'text', value: '11/111/1111' },
          destinationCph: { type: 'text', value: '22/222/2222' },
          originKeeperName: { type: 'name', value: licence.fullName },
          requesterCph: { type: 'text', value: '11/111/1111' },
          language: { type: 'text', value: 'en' }
        })
      })
    })

    it('should handle minimal state with defaults', () => {
      const state = createState()
      const result = generateKeyFacts(state)

      expect(result).toEqual({
        licenceType: { type: 'text', value: '' },
        requester: { type: 'text', value: 'origin' },
        movementDirection: { type: 'text', value: undefined },
        additionalInformation: { type: 'text', value: '' },
        language: { type: 'text', value: 'en' }
      })
    })
  })

  describe('language', () => {
    it('should use the selected Welsh language', () => {
      const keyFacts = generateKeyFacts(createState(), 'cy')
      expect(/** @type {any} */ (keyFacts).language.value).toBe(
        LANGUAGE_CODES.welsh
      )
    })

    it('should default to English when language not provided', () => {
      const keyFacts = generateKeyFacts(createState())
      expect(/** @type {any} */ (keyFacts).language.value).toBe(
        LANGUAGE_CODES.english
      )
    })
  })
})
