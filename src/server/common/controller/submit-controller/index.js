import { config } from '~/src/config/config.js'
import { Page } from '../../model/page/page-model.js'
import { PageController } from '../page-controller/page-controller.js'
import { translate } from '../../helpers/i18n/index.js'

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 */

const title = 'Your animal disease movement licence application'

export class ConfirmationPage extends Page {
  namespace

  sectionKey = 'confirmation'
  urlKey = 'submit-confirmation'
  urlPath = '/submit/confirmation'
  view = 'common/templates/layouts/confirmation'

  // sends metric that the page was served
  reportMetrics = {
    get: {
      request: false,
      response: true
    }
  }

  pageTitle = title
  pageHeading = title

  get incompletePageUrl() {
    return `/${this.namespace}/task-list-incomplete`
  }

  async viewProps(req) {
    const { reference } = req.yar.get(`${this.namespace}-confirmation-details`)
    const translatedText = translate(
      req,
      'common.confirmation.yourReference',
      'Your reference number'
    )
    return Promise.resolve({
      referenceHTML: `${translatedText}<br /><b>${reference}</b>`
    })
  }
}

export class ConfirmationController extends PageController {
  async handleGet(req, h) {
    const page = /** @type {ConfirmationPage} */ (this.page)

    const { reference, 'state-key': stateKey } =
      req.yar.get(`${page.namespace}-confirmation-details`) ?? {}

    if (!reference) {
      req.logger.warn('Application reference missing on confirmation page')
      // If the reference is not set, redirect to the start page
      return h.redirect(page.incompletePageUrl)
    }

    const resp = await super.handleGet(req, h)

    if (config.get('clearSessionOnSend') === true) {
      req.yar.clear(stateKey)
    }

    return resp
  }
}
