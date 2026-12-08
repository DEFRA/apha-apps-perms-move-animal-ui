import { TbQuestionPageController } from '../../question-page-controller.js'
import { TbCphNumberAnswer } from '../../common/model/answer/tb-cph-number/tb-cph-number.js'
import { QuestionPage } from '../../../common/model/page/question-page-model.js'
import { destinationFarmAddressPage } from '../destination-farm-address/index.js'

export class DestinationFarmCphPage extends QuestionPage {
  urlPath = '/destination/destination-farm-cph'
  sectionKey = 'destination'
  question =
    'What is the county parish holding (CPH) number of the farm or premises where the animals are going to?'

  questionI18nKey = 'tb.destination.destinationFarmCph.question'

  questionKey = 'destinationFarmCph'

  Answer = TbCphNumberAnswer

  nextPage() {
    return destinationFarmAddressPage
  }
}

export const destinationFarmCphPage = new DestinationFarmCphPage()

/**
 * @satisfies {ServerRegisterPluginObject<void>}
 */
export const destinationFarmCph = new TbQuestionPageController(
  destinationFarmCphPage
).plugin()

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 */
