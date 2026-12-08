import { createServer } from '~/src/server/index.js'
import { config } from '~/src/config/config.js'
import { statusCodes } from '~/src/server/common/constants/status-codes.js'
import { CphNumberAnswer } from '~/src/server/common/model/answer/cph-number/cph-number.js'
import { spyOnConfig } from '~/src/server/common/test-helpers/config.js'
import { withCsrfProtection } from '~/src/server/common/test-helpers/csrf.js'
import {
  expectValidationError,
  parseDocument
} from '~/src/server/common/test-helpers/dom.js'
import SessionTester from '~/src/server/common/test-helpers/session-helper.js'
import { destinationFarmCphPage } from '~/src/server/tb/destination/destination-farm-cph/index.js'
import { cphNumberPage } from '~/src/server/tb/origin/cph-number/index.js'
import { originFarmCphPage } from '~/src/server/tb/origin/origin-farm-cph/index.js'
import { TbCphNumberAnswer } from './tb-cph-number.js'

/** @import { Server } from '@hapi/hapi' */

const mockFindMatchingCphs = jest.fn()

jest.mock('~/src/server/common/apis/integration-bridge/index.js', () => ({
  findMatchingCphs: (...args) => mockFindMatchingCphs(...args)
}))

const validCph = '12/345/6789'
const unusedCodeCph = '54/321/1234'

const notFoundError = {
  en: 'The CPH number you entered cannot be found. Check the number and try again',
  cy: "Ni ellir dod o hyd i'r rhif CPH a nodoch. Gwiriwch y rhif a rhoi cynnig arall arni"
}
const formatError =
  'Enter the CPH number in the correct format, for example, 12/345/6789'

describe('TbCphNumberAnswer', () => {
  it('should be a CPH number answer with the same config', () => {
    expect(new TbCphNumberAnswer()).toBeInstanceOf(CphNumberAnswer)
    expect(TbCphNumberAnswer.config).toBe(CphNumberAnswer.config)
  })

  it.each([validCph, ' 12/345 /6789 ', '52/345/6789', '66/345/6789'])(
    'should accept "%s"',
    (cphNumber) => {
      expect(new TbCphNumberAnswer({ cphNumber }).validate()).toEqual({
        isValid: true,
        errors: {}
      })
    }
  )

  it.each([unusedCodeCph, ' 54/321 /1234 ', '00/000/0000'])(
    'should reject "%s", which has an unused county code',
    (cphNumber) => {
      expect(new TbCphNumberAnswer({ cphNumber }).validate()).toEqual({
        isValid: false,
        errors: {
          cphNumber: { text: notFoundError.en, visuallyHiddenText: 'Error' }
        }
      })
    }
  )

  it('should reject an unused county code already saved in the session', () => {
    expect(TbCphNumberAnswer.fromState(unusedCodeCph).validate().isValid).toBe(
      false
    )
  })

  it.each([
    ['54/321', formatError],
    ['541234567', formatError],
    ['', 'Enter the farm or premises CPH number']
  ])('should keep the existing error for "%s"', (cphNumber, message) => {
    const { isValid, errors } = new TbCphNumberAnswer({ cphNumber }).validate()

    expect(isValid).toBe(false)
    expect(errors.cphNumber.text).toBe(message)
  })
})

describe.each([
  { page: cphNumberPage },
  { page: originFarmCphPage },
  { page: destinationFarmCphPage }
])('county code check on $page.urlPath', ({ page }) => {
  /** @type {Server} */
  let server
  /** @type {SessionTester} */
  let session

  /**
   * @param {string} cphNumber
   * @param {string} [lang]
   */
  const postCph = (cphNumber, lang = 'en') =>
    server.inject(
      withCsrfProtection(
        {
          method: 'POST',
          url: `${page.urlPath}?lang=${lang}`,
          payload: { cphNumber }
        },
        { Cookie: session.sessionID }
      )
    )

  /** @param {string} [lang] */
  const getDocument = async (lang = 'en') => {
    const { payload } = await server.inject(
      withCsrfProtection(
        { method: 'GET', url: `${page.urlPath}?lang=${lang}` },
        { Cookie: session.sessionID }
      )
    )
    return parseDocument(payload)
  }

  const savedCph = async () =>
    (await session.getSectionState(page.sectionKey))?.[page.questionKey]

  beforeAll(async () => {
    server = await createServer()
    await server.initialize()
  })

  beforeEach(async () => {
    session = await SessionTester.create(server)
  })

  afterEach(() => {
    jest.restoreAllMocks()
    mockFindMatchingCphs.mockReset()
  })

  afterAll(async () => {
    await server.stop({ timeout: 0 })
  })

  describe.each([
    {
      scenario: 'SAM would match the CPH',
      arrange: () =>
        mockFindMatchingCphs.mockResolvedValue(new Set([unusedCodeCph]))
    },
    {
      scenario: 'SAM is unavailable',
      arrange: () =>
        mockFindMatchingCphs.mockRejectedValue(new Error('SAM is down'))
    },
    {
      scenario: 'the cphValidation flag is off',
      arrange: () =>
        spyOnConfig('featureFlags', {
          ...config.get('featureFlags'),
          cphValidation: false
        })
    }
  ])('when $scenario', ({ arrange }) => {
    it.each(['en', 'cy'])(
      'should reject an unused county code without calling SAM (%s)',
      async (lang) => {
        arrange()

        const { statusCode, headers } = await postCph(unusedCodeCph, lang)

        expect(statusCode).toBe(statusCodes.redirect)
        expect(headers.location).toContain(page.urlPath)
        expect(await savedCph()).toBeUndefined()
        expectValidationError(await getDocument(lang), {
          message: notFoundError[lang],
          href: '#cphNumber',
          input: { selector: '#cphNumber', value: unusedCodeCph }
        })
        expect(mockFindMatchingCphs).not.toHaveBeenCalled()
      }
    )
  })

  it('should still check a used county code with SAM and save it', async () => {
    mockFindMatchingCphs.mockResolvedValue(new Set([validCph]))

    const { headers } = await postCph(validCph)

    expect(mockFindMatchingCphs).toHaveBeenCalledWith([validCph])
    expect(headers.location).not.toContain(page.urlPath)
    expect(await savedCph()).toBe(validCph)
  })

  it('should show the format error for a malformed CPH', async () => {
    await postCph('54/321')

    expectValidationError(await getDocument(), { message: formatError })
    expect(mockFindMatchingCphs).not.toHaveBeenCalled()
  })
})
