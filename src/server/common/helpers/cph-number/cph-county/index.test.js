import { getCountyCodeFromCph } from './index.js'

describe('getCountyCodeFromCph', () => {
  it.each([
    ['01/345/6789', 1],
    ['00/345/6789', 0],
    ['98/345/6789', 98]
  ])('returns the county code for %s', (cph, countyCode) => {
    expect(getCountyCodeFromCph(cph)).toBe(countyCode)
  })

  it.each([undefined, null, '', '12', '12/345/678', 'AB/345/6789'])(
    'returns NaN for a missing or malformed CPH: %s',
    (cph) => {
      expect(getCountyCodeFromCph(cph)).toBeNaN()
    }
  )
})
