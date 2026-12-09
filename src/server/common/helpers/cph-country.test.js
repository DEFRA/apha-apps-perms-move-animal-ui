import { getCountryFromCph } from './cph-country.js'

/** @param {string} countyCode */
const cphIn = (countyCode) => `${countyCode}/345/6789`

describe('getCountryFromCph', () => {
  it.each([
    ['01', 'England'],
    ['18', 'England'],
    ['20', 'England'],
    ['21', 'England'],
    ['22', 'England'],
    ['24', 'England'],
    ['51', 'England'],
    ['52', 'Wales'],
    ['53', 'Wales'],
    ['55', 'Wales'],
    ['60', 'Wales'],
    ['66', 'Scotland'],
    ['98', 'Scotland']
  ])('should return the country for county code %s: %s', (code, country) => {
    expect(getCountryFromCph(cphIn(code))).toBe(country)
  })

  it.each(['00', '19', '23', '54', '61', '62', '63', '64', '65', '99'])(
    'should return undefined for unused county code %s',
    (code) => {
      expect(getCountryFromCph(cphIn(code))).toBeUndefined()
    }
  )

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['an empty string', ''],
    ['only a county code', '12'],
    ['no slashes', '123456789'],
    ['too few digits', '12/345/678'],
    ['too many digits', '12/345/67890'],
    ['letters in the county code', 'AB/345/6789'],
    ['surrounding text', 'CPH 12/345/6789']
  ])('should return undefined for %s', (_, cph) => {
    expect(getCountryFromCph(cph)).toBeUndefined()
  })
})
