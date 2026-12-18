import { Page } from '~/src/server/common/model/page/page-model.js'
import { PageController } from '../../../common/controller/page-controller/page-controller.js'
import { calculateNextPage } from '../../../common/helpers/next-page.js'
import { destinationSummaryPage } from '../summary/index.js'

/** @import { ServerRegisterPluginObject } from '@hapi/hapi' */

export class FiftyPercentWarningPage extends Page {
  sectionKey = 'destination'
  key = 'fifty-percent-warning'
  urlKey = this.key
  urlPath = `/${this.sectionKey}/${this.key}`
  view = `tb/destination/fifty-percent-warning/index`

  pageTitle = 'Reduction in TB compensation'
  pageHeading = this.pageTitle
  titleI18nKey = 'tb.destination.fiftyPercentWarning.title'
  headingI18nKey = 'tb.destination.fiftyPercentWarning.title'

  overrideRedirects = true

  nextPage() {
    return destinationSummaryPage
  }

  // eslint-disable-next-line @typescript-eslint/require-await
  async viewProps(req) {
    return {
      continueUrl: calculateNextPage(
        req?.query?.returnUrl,
        this.nextPage().urlPath
      )
    }
  }
}
export const fiftyPercentWarningPage = new FiftyPercentWarningPage()

/**
 * @satisfies {ServerRegisterPluginObject<void>}
 */
export const fiftyPercentWarning = new PageController(
  new FiftyPercentWarningPage(),
  {
    methods: ['GET']
  }
).plugin()
