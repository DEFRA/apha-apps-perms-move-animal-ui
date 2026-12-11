import { TbApplicationModel } from './application.js'
import { validApplicationState } from '../common/test-helpers/journey-state.js'

/** @import { RawApplicationState } from '~/src/server/common/model/state/state-manager.js' */

const mockRequest = /** @type {any} */ ({})

/**
 * @param {RawApplicationState} state
 * @returns {Promise<TbApplicationModel>}
 */
const createApplication = async (state) =>
  /** @type {Promise<TbApplicationModel>} */ (
    TbApplicationModel.fromRequest(mockRequest, state)
  )

describe('TbApplicationModel', () => {
  describe('generateKeyFacts', () => {
    it('should return key facts from valid application state', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts).toBeDefined()
      expect(keyFacts).toHaveProperty('licenceType')
      expect(keyFacts).toHaveProperty('requester')
      expect(keyFacts).toHaveProperty('movementDirection')
    })

    it('should correctly determine licence type for TB-restricted to TB-restricted', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts.licenceType.value).toBe('TB16')
    })

    it('should correctly set requester as destination for on-farm TB-restricted movement', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts.requester.value).toBe('destination')
    })

    it('should include CPH numbers when present', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts.originCph.value).toBe('12/345/6789')
      expect(keyFacts.destinationCph.value).toBe('12/345/6789')
    })

    it('should include keeper names when present', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts.originKeeperName.value).toEqual({
        firstName: 'Kathryn',
        lastName: 'Janeway'
      })
      expect(keyFacts.destinationKeeperName.value).toEqual({
        firstName: 'Jean-Luc',
        lastName: 'Picard'
      })
    })

    it('should include biosecurity maps when uploaded', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts.biosecurityMaps).toBeDefined()
      expect(keyFacts.biosecurityMaps.value).toContain(
        'biosecurity-map/41572cf8-2e37-495e-9ad2-0b0f23f1b277/3d3c2a09-2888-4199-9bd6-ac7eda3125f0'
      )
    })

    it('should set requesterCph based on movement direction', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts()

      // On farm movement should use destination CPH
      expect(keyFacts.requesterCph.value).toBe('12/345/6789')
    })

    it('should handle off-farm movement correctly', async () => {
      /** @type {RawApplicationState} */
      const offFarmState = {
        ...validApplicationState,
        origin: {
          ...validApplicationState.origin,
          onOffFarm: 'off',
          originType: 'tb-restricted-farm',
          cphNumber: '11/111/1111'
        },
        destination: {
          ...validApplicationState.destination,
          destinationType: 'slaughter',
          destinationFarmCph: '22/222/2222'
        }
      }

      const model = await createApplication(offFarmState)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts.requester.value).toBe('origin')
      expect(keyFacts.requesterCph.value).toBe('11/111/1111')
      expect(keyFacts.licenceType.value).toBe('TB24c')
    })

    it.each([
      ['slaughter', 'TB24'],
      ['afu', 'TB16']
    ])(
      'should set licence type for off-farm movement from an isolation unit to %s',
      async (destinationType, expected) => {
        /** @type {RawApplicationState} */
        const isoUnitState = {
          ...validApplicationState,
          origin: {
            ...validApplicationState.origin,
            onOffFarm: 'off',
            originType: 'iso-unit',
            cphNumber: '11/111/1111'
          },
          destination: {
            ...validApplicationState.destination,
            destinationType
          }
        }

        const model = await createApplication(isoUnitState)
        const keyFacts = model.generateKeyFacts()

        expect(keyFacts.requester.value).toBe('origin')
        expect(keyFacts.licenceType.value).toBe(expected)
      }
    )

    it('should handle missing optional fields gracefully', async () => {
      /** @type {RawApplicationState} */
      const minimalState = {
        origin: {
          onOffFarm: 'on',
          originType: 'tb-restricted-farm'
        },
        destination: {
          destinationType: 'tb-restricted-farm'
        },
        licence: {},
        'biosecurity-map': {}
      }

      const model = await createApplication(minimalState)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts.licenceType.value).toBe('TB16')
      expect(keyFacts.requester.value).toBe('destination')
      expect(keyFacts.originCph).toBeUndefined()
      expect(keyFacts.destinationCph).toBeUndefined()
      expect(keyFacts.originKeeperName.value).toEqual({
        firstName: '',
        lastName: ''
      })
      expect(keyFacts.biosecurityMaps).toBeUndefined()
    })

    it('should parse numberOfCattle as integer from string state', async () => {
      /** @type {RawApplicationState} */
      const stateWithAnimals = {
        ...validApplicationState,
        destination: {
          ...validApplicationState.destination,
          howManyAnimals: '25'
        }
      }

      const model = await createApplication(stateWithAnimals)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts.numberOfCattle.value).toBe(25)
      expect(typeof keyFacts.numberOfCattle.value).toBe('number')
    })

    it('should include addresses when present', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts()

      expect(keyFacts.originAddress).toBeDefined()
      expect(keyFacts.destinationAddress).toBeDefined()
    })

    it('should include language defaulting to English', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts()
      expect(keyFacts.language.value).toBe('en')
    })

    it('should include language passed in', async () => {
      const model = await createApplication(validApplicationState)
      const keyFacts = model.generateKeyFacts('cy')
      expect(keyFacts.language.value).toBe('cy')
    })
  })

  describe('getCaseManagementData', () => {
    it('should include empty keyFacts when state is not provided', async () => {
      const model = await createApplication(validApplicationState)

      expect(model.getCaseManagementData().keyFacts).toEqual({})
    })

    it('should include keyFacts when state is provided', async () => {
      const model = await createApplication(validApplicationState)
      const data = model.getCaseManagementData(validApplicationState)

      expect(data.keyFacts).toEqual(model.generateKeyFacts())
    })
  })

  describe('version', () => {
    it('should return correct version', () => {
      const model = new TbApplicationModel({})
      expect(model.version).toEqual({ major: 2, minor: 3 })
    })
  })

  describe('journeyId', () => {
    it('should return correct journey ID', () => {
      const model = new TbApplicationModel({})
      expect(model.journeyId).toBe(
        'GET_PERMISSION_TO_MOVE_ANIMALS_UNDER_DISEASE_CONTROLS_TB_ENGLAND'
      )
    })
  })
})
