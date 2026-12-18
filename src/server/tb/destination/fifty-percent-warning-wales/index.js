import { PageController } from '../../../common/controller/page-controller/page-controller.js'
import { FiftyPercentWarningPage } from '../fifty-percent-warning/index.js'

/** @import { ServerRegisterPluginObject } from '@hapi/hapi' */

export class FiftyPercentWarningWalesPage extends FiftyPercentWarningPage {
  key = 'fifty-percent-warning-wales'
  urlKey = this.key
  urlPath = `/${this.sectionKey}/${this.urlKey}`
  view = `tb/destination/fifty-percent-warning-wales/index`
}
export const fiftyPercentWarningWalesPage = new FiftyPercentWarningWalesPage()

/**
 * @satisfies {ServerRegisterPluginObject<void>}
 */
export const fiftyPercentWarningWales = new PageController(
  new FiftyPercentWarningWalesPage(),
  {
    methods: ['GET']
  }
).plugin()
