/** @typedef {'England' | 'Wales' | 'Scotland'} Country */

const cphRegex = /^(\d{2})\/\d{3}\/\d{4}$/

/**
 * County codes in use, inclusive. Codes outside these ranges are unused.
 * @type {{ from: number, to: number, country: Country }[]}
 */
const countyCodeRanges = [
  { from: 1, to: 18, country: 'England' },
  { from: 20, to: 22, country: 'England' },
  { from: 24, to: 51, country: 'England' },
  { from: 52, to: 53, country: 'Wales' },
  { from: 55, to: 60, country: 'Wales' },
  { from: 66, to: 98, country: 'Scotland' }
]

/**
 * Derives the country from a CPH's county code (its first two digits).
 * @param {string | null | undefined} cph
 * @returns {Country | undefined} undefined if the county code is unused, or the CPH is missing or malformed
 */
export const getCountryFromCph = (cph) => {
  const countyCode = Number(cphRegex.exec(cph ?? '')?.[1])

  return countyCodeRanges.find(
    ({ from, to }) => countyCode >= from && countyCode <= to
  )?.country
}
