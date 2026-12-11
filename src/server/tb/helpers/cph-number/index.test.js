import { TbApplicationModel } from '../../application.js'
import { validApplicationState } from '../../../common/test-helpers/journey-state.js'
import { getRequesterCph } from './index.js'

/** @type {import('@hapi/hapi').Request} */
const request = /** @type {any} */ ({})

/**
 * @param {import('../../../common/model/state/state-manager.js').RawApplicationState} state
 * @returns {Promise<TbApplicationModel>}
 */
const createApplication = async (state) =>
  /** @type {Promise<TbApplicationModel>} */ (
    TbApplicationModel.fromRequest(request, state)
  )

describe('getRequesterCph', () => {
  describe('raw application state', () => {
    it.each([
      ['on', '11/111/1111', '22/222/2222', '22/222/2222'],
      ['off', '11/111/1111', '22/222/2222', '11/111/1111'],
      ['on', '11/111/1111', undefined, undefined],
      ['off', undefined, '22/222/2222', undefined],
      ['off', '', '22/222/2222', undefined],
      [undefined, '11/111/1111', '22/222/2222', '11/111/1111']
    ])(
      'selects the CPH for direction %s, origin %s and destination %s',
      (direction, originCph, destinationCph, expected) => {
        expect(
          getRequesterCph({
            origin: { onOffFarm: direction, cphNumber: originCph },
            destination: { destinationFarmCph: destinationCph }
          })
        ).toBe(expected)
      }
    )

    it('returns undefined when the state has no sections', () => {
      expect(getRequesterCph({})).toBeUndefined()
    })
  })

  it.each([
    ['on', '22/222/2222'],
    ['off', '11/111/1111']
  ])(
    'returns the requester CPH for movement %s farm',
    async (direction, expected) => {
      const application = await createApplication({
        ...validApplicationState,
        origin: {
          ...validApplicationState.origin,
          onOffFarm: direction,
          cphNumber: '11/111/1111'
        },
        destination: {
          ...validApplicationState.destination,
          destinationFarmCph: '22/222/2222'
        }
      })

      expect(getRequesterCph(application)).toBe(expected)
    }
  )

  it.each(['on', 'off'])(
    'does not fall back to the other CPH when the selected answer is missing for %s farm',
    async (direction) => {
      const application = await createApplication({
        ...validApplicationState,
        origin: {
          ...validApplicationState.origin,
          onOffFarm: direction,
          cphNumber: direction === 'off' ? '' : '11/111/1111'
        },
        destination: {
          ...validApplicationState.destination,
          destinationFarmCph: direction === 'on' ? '' : '22/222/2222'
        }
      })

      expect(getRequesterCph(application)).toBeUndefined()
    }
  )

  it.each([undefined, null])(
    'returns undefined for an off-farm movement when the origin CPH is %s',
    async (originCph) => {
      const application = await createApplication({
        ...validApplicationState,
        origin: {
          ...validApplicationState.origin,
          onOffFarm: 'off',
          cphNumber: originCph
        },
        destination: {
          ...validApplicationState.destination,
          destinationFarmCph: '22/222/2222'
        }
      })

      expect(getRequesterCph(application)).toBeUndefined()
    }
  )
})
