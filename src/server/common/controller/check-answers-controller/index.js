import { QuestionPage } from '../../model/page/question-page-model.js'
import { ConfirmationAnswer } from '../../model/answer/confirmation/confirmation.js'
import { Page } from '../../model/page/page-model.js'
import { submitApplication } from '../../connectors/case-management/case-management.js'
import { statusCodes } from '../../constants/status-codes.js'
import { QuestionPageController } from '../question-page-controller/question-page-controller.js'
import { getLocale, translate } from '../../helpers/i18n/index.js'

/**
 * @import {NextPage} from '../../helpers/next-page.js'
 * @import {ConfirmationPayload} from '../../model/answer/confirmation/confirmation.js'
 */

export class ConfirmationPage extends Page {
  urlPath = `/submit/confirmation`
}

const headingAndTitle = 'Check your answers before sending your application'

export class SubmitSummaryPage extends QuestionPage {
  question =
    'Before you submit your application, you must select one of the declaration check boxes.'

  questionI18nKey = 'common.checkAnswers.declaration.question'

  get title() {
    return headingAndTitle
  }

  get heading() {
    return headingAndTitle
  }

  sectionKey = 'submit'
  questionKey = 'check-answers'
  headingI18nKey = 'common.checkAnswers.beforeSubmitHeading'
  titleI18nKey = 'common.checkAnswers.beforeSubmitHeading'

  view = `common/controller/check-answers-controller/index`

  Answer = ConfirmationAnswer

  nextPage() {
    return new ConfirmationPage()
  }

  async viewProps(req) {
    const sections = (
      await this.ApplicationModel.fromRequest(
        req,
        new this.StateManager(req).toState()
      )
    ).tasks

    const summary = Object.fromEntries(
      Object.values(sections).map((section) => {
        const { key, title, titleI18nKey } = section.config
        const translatedTitle = translate(req, titleI18nKey, title)
        return [
          key,
          {
            title: translatedTitle,
            answers: section.summaryViewModel(req, this.urlPath)
          }
        ]
      })
    )

    return Promise.resolve({ summary })
  }
}

export const submitSummaryPage = new SubmitSummaryPage()

export class SubmitPageController extends QuestionPageController {
  namespace = ''
  fileTooLargePath = ''

  async handleGet(req, h) {
    const { isValid } = (
      await this.page.ApplicationModel.fromRequest(
        req,
        new this.StateManager(req).toState()
      )
    ).validate()

    req.logger.info('confirmation page requested')

    if (!isValid) {
      return h.redirect(`/${this.namespace}/task-list-incomplete`)
    }

    return super.handleGet(req, h)
  }

  async _handleToCaseManagementApi(req, h, submissionType) {
    const state = new this.page.StateManager(req)
    const applicationState = state.toState()

    const application = await this.page.ApplicationModel.fromRequest(
      req,
      applicationState
    )
    const language = getLocale(req)

    try {
      const submissionPayload = application.getCaseManagementData(
        applicationState,
        language
      )

      const licenceType = submissionPayload.keyFacts?.licenceType?.value
      if (licenceType) {
        req.logger.info(
          {
            event: 'licence_type_determined',
            stage: 'submission',
            licenceType
          },
          `Licence type '${licenceType}' determined on submission`
        )
      }

      const {
        payload: { message },
        statusCode
      } = await submitApplication(submissionPayload)

      if (statusCode !== statusCodes.ok) {
        throw new Error(
          `Unhandled status code from case management API: ${statusCode}`
        )
      }

      const isSelfSubmission = submissionType === 'confirm'
      const logMessage = `User submitted application on behalf of ${isSelfSubmission ? 'themselves' : 'someone else'}`
      req.logger.info(logMessage)

      req.yar.set(`${this.namespace}-confirmation-details`, {
        reference: message,
        'state-key': state.key
      })

      return await super.handlePost(req, h)
    } catch (err) {
      if (err?.output?.statusCode === statusCodes.fileTooLarge) {
        return h.redirect(this.fileTooLargePath)
      } else {
        const message = err instanceof Error ? err.message : String(err)
        throw new Error(
          `Failed to send application to case management API: ${message}`
        )
      }
    }
  }

  async handlePost(req, h) {
    const payload = /** @type {ConfirmationPayload & NextPage} */ (req.payload)
    const confirmation = new ConfirmationAnswer(payload)
    const { isValid: isValidPage } = confirmation.validate()
    const state = new this.page.StateManager(req)
    const applicationState = state.toState()

    const application = await this.page.ApplicationModel.fromRequest(
      req,
      applicationState
    )

    const Answer = this.page.Answer
    const answer = new Answer(payload, applicationState)

    req.logger.info(`User confirmed submission as '${String(answer.value)}'`)

    const { isValid: isValidApplication } = application.validate()

    if (isValidPage && isValidApplication) {
      const submissionType = String(answer.value)
      return await this._handleToCaseManagementApi(req, h, submissionType)
    }

    if (!isValidApplication) {
      return h.redirect(`/${this.namespace}/task-list-incomplete`)
    }

    return super.handlePost(req, h)
  }
}

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 */
