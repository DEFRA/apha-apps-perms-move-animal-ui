import { QuestionPage } from '~/src/server/common/model/page/question-page-model.js'
import { disinfectantDilutionPage } from '../disinfectant-dilution/index.js'
import { AutocompleteAnswer } from '~/src/server/common/model/answer/autocomplete/autocomplete.js'
import { fetchDisinfectants } from '~/src/server/common/apis/index.js'
import { DisinfectantPageController } from './controller.js'

/** @import { AutocompleteConfig } from '~/src/server/common/model/answer/autocomplete/autocomplete.js' */
/** @import { ServerRegisterPluginObject } from '@hapi/hapi' */

const questionKey = 'disinfectant'
const customHeading = 'Disinfectant'

export class Answer extends AutocompleteAnswer {
  /** @type { AutocompleteConfig } */
  static config = {
    payloadKey: questionKey,
    validation: {
      empty: {
        message: 'Enter the first 2 letters of the disinfectant you are using',
        i18nKey: 'tb.biosecurity.disinfectant.validation.empty'
      }
    },
    isPageHeading: false,
    items: async () => {
      const disinfectants = await fetchDisinfectants('tbo')

      return disinfectants.map(({ name }) => ({
        text: name,
        value: name
      }))
    }
  }
}

export class DisinfectantPage extends QuestionPage {
  urlPath = '/biosecurity/disinfectant'
  view = `tb/biosecurity/disinfectant/index`

  questionKey = questionKey
  sectionKey = 'biosecurity'
  question = 'What disinfectant are you using?'
  questionI18nKey = 'tb.biosecurity.disinfectant.question'
  headingI18nKey = 'tb.biosecurity.disinfectant.heading'

  Answer = Answer

  get heading() {
    return customHeading
  }

  async viewProps() {
    const disinfectants = await fetchDisinfectants('tbo')

    return {
      list: `<ul class="govuk-body govuk-list--bullet"><li>${disinfectants.map((item) => item.name).join('</li><li>')}</li></ul>`
    }
  }

  nextPage() {
    return disinfectantDilutionPage
  }
}

export const disinfectantPage = new DisinfectantPage()

/** @satisfies {ServerRegisterPluginObject<void>} */
export const disinfectant = new DisinfectantPageController(
  disinfectantPage
).plugin()
