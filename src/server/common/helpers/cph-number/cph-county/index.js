import { cphNumberRegex } from '~/src/server/common/model/answer/cph-number/cph-number-regex.js'

/**
 * Extracts the numeric county code from a CPH.
 * @param {string | null | undefined} cph
 * @returns {number} The county code, or NaN if the CPH is missing or malformed.
 */
export const getCountyCodeFromCph = (cph) =>
  Number(cphNumberRegex.exec(cph ?? '')?.[1])
