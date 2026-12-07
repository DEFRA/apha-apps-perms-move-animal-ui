import { fallbackTranslate } from '../../../test-helpers/translate.js'
import { AddressAnswer } from './address.js'

const validAddress = {
  addressLine1: 'Starfleet Headquarters',
  addressLine2: '24-593 Federation Drive',
  addressTown: 'San Francisco Bay',
  addressCounty: 'San Francisco',
  addressPostcode: 'RG24 8RR'
}

describe('Address.new', () => {
  it('should strip away any irrelevant values', () => {
    const payload = { ...validAddress, nextPage: '/other/page' }
    const address = new AddressAnswer(payload)

    expect(address._data).toEqual(validAddress)
  })

  it('should trim any whitespace from the values', () => {
    const payload = {
      addressLine1: '  Starfleet Headquarters  ',
      addressTown: '  San Francisco  ',
      addressPostcode: '  RG24 8RR  '
    }
    const address = new AddressAnswer(payload)

    expect(address.value).toEqual({
      addressLine1: 'Starfleet Headquarters',
      addressTown: 'San Francisco',
      addressPostcode: 'RG24 8RR'
    })
  })

  it('should graceully handle optional values', () => {
    const validAddressWithOptionalsMissing = {
      addressLine1: validAddress.addressLine1,
      addressTown: validAddress.addressTown,
      addressPostcode: validAddress.addressPostcode
    }
    const address = new AddressAnswer(validAddressWithOptionalsMissing)

    expect(address._data).toEqual(validAddressWithOptionalsMissing)
  })
})

describe('Address.validate', () => {
  const welshMessages = jest.requireActual('../../../../../config/i18n/cy.json')
    .common.answer.address.validation

  it.each([
    {
      field: 'addressLine1',
      value: '',
      key: 'addressLine1',
      fallback: 'Enter address line 1, typically the building and street',
      welsh: 'Rhowch linell cyfeiriad 1, sef yr adeilad a’r stryd fel arfer'
    },
    {
      field: 'addressTown',
      value: '',
      key: 'townOrCity',
      fallback: 'Enter town or city',
      welsh: 'Rhowch y dref neu’r ddinas'
    },
    {
      field: 'addressPostcode',
      value: '',
      key: 'postcode',
      fallback: 'Enter postcode',
      welsh: 'Rhowch y cod post'
    },
    {
      field: 'addressPostcode',
      value: 'invalid postcode',
      key: 'postcodeFormat',
      fallback: 'Enter a full UK postcode',
      welsh: 'Rhowch god post llawn yn y DU'
    },
    {
      field: 'addressLine1',
      value: 'a'.repeat(256),
      key: 'addressLine1MaxLength',
      fallback: 'Address line 1 must be no longer than 255 characters',
      welsh: 'Rhaid i linell gyfeiriad 1 fod yn ddim hirach na 255 nod'
    },
    {
      field: 'addressLine2',
      value: 'a'.repeat(256),
      key: 'addressLine2MaxLength',
      fallback: 'Address line 2 must be no longer than 255 characters',
      welsh: 'Rhaid i linell gyfeiriad 2 fod yn ddim hirach na 255 nod'
    },
    {
      field: 'addressTown',
      value: 'a'.repeat(256),
      key: 'townOrCityMaxLength',
      fallback: 'Address town must be no longer than 255 characters',
      welsh: "Rhaid i'r dref yn y cyfeiriad fod yn ddim hirach na 255 nod"
    },
    {
      field: 'addressCounty',
      value: 'a'.repeat(256),
      key: 'countyMaxLength',
      fallback: 'Address county must be no longer than 255 characters',
      welsh: "Rhaid i'r sir yn y cyfeiriad fod yn ddim hirach na 255 nod"
    }
  ])(
    'should translate $key validation and retain its fallback',
    async ({ field, value, key, fallback, welsh }) => {
      const address = new AddressAnswer({ ...validAddress, [field]: value })
      const translateWelsh = (translationKey, defaultMessage) =>
        translationKey === `common.answer.address.validation.${key}`
          ? (welshMessages[key] ?? defaultMessage)
          : defaultMessage

      expect(address.validate(translateWelsh).errors[field].text).toBe(welsh)
      expect(address.validate().errors[field].text).toBe(fallback)
      const viewModel = await address.viewModel({
        question: 'Address?',
        validate: true,
        translate: translateWelsh
      })
      expect(viewModel.errors[field].text).toBe(welsh)
    }
  )

  it('should return true for valid address', () => {
    const address = new AddressAnswer(validAddress)
    const { isValid } = address.validate()

    expect(isValid).toBe(true)
  })

  it('should return false for too long input', () => {
    const address = new AddressAnswer({
      ...validAddress,
      addressLine1: 'A'.repeat(256)
    })
    const { isValid, errors } = address.validate()

    expect(isValid).toBe(false)
    expect(errors.addressLine1.text).toBe(
      'Address line 1 must be no longer than 255 characters'
    )
  })

  it('should return true for optional field with empty input', () => {
    const address = new AddressAnswer({
      addressLine1: 'Starfleet Headquarters',
      addressTown: 'San Francisco',
      addressPostcode: 'RG24 8RR'
    })

    const { isValid } = address.validate()

    expect(isValid).toBe(true)
  })

  it('should return false for mandatory field (address line 1) with only spaces', () => {
    const address = new AddressAnswer({
      ...validAddress,
      addressLine1: '   '
    })

    const { isValid } = address.validate()

    expect(isValid).toBe(false)
  })

  it('should return false for mandatory field (addressLine1) with only spaces', () => {
    const address = new AddressAnswer({
      ...validAddress,
      addressLine1: '   '
    })

    const { isValid } = address.validate()

    expect(isValid).toBe(false)
  })

  it('should return false for mandatory field (addressTown) with only spaces', () => {
    const address = new AddressAnswer({
      ...validAddress,
      addressTown: '   '
    })

    const { isValid } = address.validate()

    expect(isValid).toBe(false)
  })

  it('should return false for mandatory field (addressPostcode) with only spaces', () => {
    const address = new AddressAnswer({
      ...validAddress,
      addressPostcode: '   '
    })

    const { isValid } = address.validate()

    expect(isValid).toBe(false)
  })

  describe('validatePostcode', () => {
    describe('postcode formats', () => {
      const postcodes = [
        'RG248RR',
        'RG24 8RR',
        'RG2 4RR',
        'RG2 4 8RR',
        'rg248rr',
        'RG24 8rr',
        'SW1A 1AA',
        'SW1A1AA',
        'SW1A 1Aa',
        'NE1 4DG'
      ]

      for (const postcode of postcodes) {
        it(`should return true for valid postcode format: ${postcode}`, () => {
          const address = new AddressAnswer({
            ...validAddress,
            addressPostcode: postcode
          })
          const { isValid } = address.validate()

          expect(isValid).toBe(true)
        })
      }

      it('should return false for malformed postcode', () => {
        const address = new AddressAnswer({
          ...validAddress,
          addressPostcode: 'invalid postcode'
        })

        const { isValid, errors } = address.validate()

        expect(isValid).toBe(false)
        expect(errors.addressPostcode.text).toBe('Enter a full UK postcode')
      })

      it('should return false for empty postcode', () => {
        const address = new AddressAnswer({
          ...validAddress,
          addressPostcode: ''
        })

        const { isValid, errors } = address.validate()

        expect(isValid).toBe(false)
        expect(errors.addressPostcode.text).toBe('Enter postcode')
      })
    })

    it('should return false for missing required fields', () => {
      const address = new AddressAnswer({
        addressLine1: '',
        addressLine2: '',
        addressTown: '',
        addressCounty: '',
        addressPostcode: ''
      })

      const { isValid, errors } = address.validate()
      expect(isValid).toBe(false)
      expect(errors).toEqual({
        addressLine1: {
          text: 'Enter address line 1, typically the building and street',
          visuallyHiddenText: 'Error'
        },
        addressTown: {
          text: 'Enter town or city',
          visuallyHiddenText: 'Error'
        },
        addressPostcode: { text: 'Enter postcode', visuallyHiddenText: 'Error' }
      })
    })
  })
})

describe('Address.toState', () => {
  it('should extract state from payload', () => {
    const address = new AddressAnswer(validAddress)
    expect(address.toState()).toEqual(validAddress)
  })

  it('should default missing fields to empty string', () => {
    const address = new AddressAnswer()
    expect(address.toState()).toBeUndefined()
  })
})

describe('Address.fromState', () => {
  it('should return the state as-is as payload, since the state is already a valid payload', () => {
    const address = new AddressAnswer(validAddress)
    const state = address.toState()
    expect(AddressAnswer.fromState(state)._data).toEqual(validAddress)
  })

  it("should store undefined if the state isn't defined", () => {
    expect(AddressAnswer.fromState(undefined)._data).toBeUndefined()
  })
})

describe('Address.html', () => {
  it('should return formatted HTML string for a complete address', () => {
    const address = new AddressAnswer(validAddress)
    const expectedHtml = [
      'Starfleet Headquarters',
      '24-593 Federation Drive',
      'San Francisco Bay',
      'San Francisco',
      'RG24 8RR'
    ].join('<br />')

    expect(address.html).toBe(expectedHtml)
  })

  it('should return formatted HTML string for an address with missing optional fields', () => {
    const address = new AddressAnswer({
      addressLine1: 'Starfleet Headquarters',
      addressTown: 'San Francisco',
      addressPostcode: 'RG24 8RR'
    })
    const expectedHtml = [
      'Starfleet Headquarters',
      'San Francisco',
      'RG24 8RR'
    ].join('<br />')

    expect(address.html).toBe(expectedHtml)
  })

  it('should return an empty string for an address with all fields empty', () => {
    const address = new AddressAnswer({
      addressLine1: '',
      addressLine2: '',
      addressTown: '',
      addressCounty: '',
      addressPostcode: ''
    })

    expect(address.html).toBe('')
  })

  it('should return an empty string for an undefined address', () => {
    const address = new AddressAnswer(undefined)

    expect(address.html).toBe('')
  })

  it('should escape HTML characters in the address fields', () => {
    const address = new AddressAnswer({
      addressLine1: '<script>alert("XSS")</script>',
      addressTown: 'San <b>Francisco</b>',
      addressPostcode: 'RG24 8RR'
    })
    const expectedHtml = [
      '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;',
      'San &lt;b&gt;Francisco&lt;/b&gt;',
      'RG24 8RR'
    ].join('<br />')

    expect(address.html).toBe(expectedHtml)
  })
})

describe('Address.viewModel', () => {
  const longInput = new Array(500).fill('a').join('')
  const invalidAddress = {
    addressLine1: '',
    addressLine2: longInput,
    addressTown: '',
    addressCounty: longInput,
    addressPostcode: 'invalid post code'
  }
  const address = new AddressAnswer(invalidAddress)
  const question = 'What is the address of your farm or premises?'

  it('should return the value without errors (if validate is false)', async () => {
    expect(
      await address.viewModel({
        translate: fallbackTranslate,
        validate: false,
        question
      })
    ).toEqual({
      value: address.value,
      question
    })
  })

  it('should return the value with errors (if validate is true)', async () => {
    expect(
      await address.viewModel({
        translate: fallbackTranslate,
        validate: true,
        question
      })
    ).toEqual({
      question,
      value: address.value,
      errors: address.validate().errors
    })
  })
})

describe('Address.template', () => {
  it('should return the address model template', () => {
    const address = new AddressAnswer(validAddress)
    expect(address.template).toBe('model/answer/address/address.njk')
  })
})
