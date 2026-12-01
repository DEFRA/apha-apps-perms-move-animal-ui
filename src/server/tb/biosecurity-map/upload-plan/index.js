import { QuestionPage } from '../../../common/model/page/question-page-model.js'
import { TbQuestionPageController } from '../../question-page-controller.js'
import { uploadProgressPage } from '../upload-progress/index.js'
import { BiosecurityMapAnswer } from '../../../common/model/answer/biosecurity-map/biosecurity-map.js'
import { uploadConfig } from '../upload-config.js'
import { TbStateManager } from '~/src/server/tb/state-manager.js'
import { initiateFileUpload } from '../../../common/connectors/file-upload/cdp-uploader.js'
import { translate } from '~/src/server/common/helpers/i18n/index.js'

export class UploadPlanPage extends QuestionPage {
  question = 'Upload a biosecurity map'
  questionI18nKey = 'tb.biosecurityMap.uploadPlan.question'
  sectionKey = uploadConfig.sectionKey
  questionKey = uploadConfig.questionKey
  urlPath = `/${this.sectionKey}/${this.questionKey}`

  view = `tb/biosecurity-map/upload-plan/index`

  Answer = BiosecurityMapAnswer

  nextPage() {
    return uploadProgressPage
  }
}

export class UploadPlanController extends TbQuestionPageController {
  async handleGet(req, h) {
    const applicationState = new TbStateManager(req).toState()
    const sectionState = applicationState[this.page.sectionKey]

    const existingAnswer = /** @type {BiosecurityMapAnswer} */ (
      this.page.Answer.fromState(
        sectionState?.[this.page.questionKey],
        applicationState
      )
    )

    // save this seperately to see if we've already tried to upload a bio-sec-map already
    const initialState = sectionState?.[this.page.questionKey]
    const { isValid, errors } = existingAnswer.validateProcessing(
      (key, fallback, params) => translate(req, key, fallback, params)
    )

    const response = await initiateFileUpload(this.page.nextPage(req).urlPath)

    const data = JSON.parse(response.payload.toString())

    const answer = new this.page.Answer({
      metadata: data,
      status: existingAnswer.value?.status
    })

    const state = new TbStateManager(req)
    state.set(this.page, answer)

    // if we dont have an initialState then its the first time we've visited here
    if (initialState && !isValid) {
      let validationErrors = errors
      if (
        existingAnswer.value?.status?.form.file &&
        existingAnswer.value?.status?.numberOfRejectedFiles > 0
      ) {
        validationErrors = {
          'status.form.file': {
            text: translate(
              req,
              `tb.biosecurityMap.uploadPlan.errorCodes.${existingAnswer.value.status.form.file.errorCode}`,
              existingAnswer.value.status.form.file.errorMessage
            )
          }
        }
      }

      const pageTitle = translate(
        req,
        this.page.questionI18nKey,
        this.page.question
      )
      const errorTitle = translate(req, 'common.errors.title', 'Error')

      return super.handleGet(req, h, {
        upload: answer.value,
        errorMessages: this.page.Answer.errorMessages(validationErrors),
        errors: validationErrors,
        pageTitle: `${errorTitle}: ${pageTitle}`
      })
    }

    return (
      await super.handleGet(req, h, {
        upload: answer.value
      })
    )
      .header('Cache-Control', 'no-store, must-revalidate, max-age=0')
      .header('Pragma', 'no-cache')
  }
}

export const uploadPlanPage = new UploadPlanPage()

/**
 * @satisfies {ServerRegisterPluginObject<void>}
 */
export const uploadPlan = new UploadPlanController(uploadPlanPage).plugin()

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 */
