import { spyOnConfig } from '../../../common/test-helpers/config.js'
import { isScotlandAndEnabled } from './index.js'

describe('isScotlandAndEnabled', () => {
  afterEach(() => jest.restoreAllMocks())

  it.each([
    [true, 'off', '66/345/6789', '12/345/6789', true],
    [false, 'off', '66/345/6789', '12/345/6789', false],
    [true, 'on', '12/345/6789', '66/345/6789', true],
    [true, 'off', '12/345/6789', '66/345/6789', false],
    [true, 'off', undefined, '66/345/6789', false],
    [true, 'off', 'invalid', undefined, false]
  ])(
    'uses flag %s and requester CPH for movement %s from %s to %s',
    (scotlandEnabled, onOffFarm, cphNumber, destinationFarmCph, expected) => {
      spyOnConfig('featureFlags', { scotlandEnabled })

      expect(
        isScotlandAndEnabled({
          origin: { onOffFarm, cphNumber },
          destination: { destinationFarmCph }
        })
      ).toBe(expected)
    }
  )
})
