import { AnswerModel } from '../answer-model.js'
import { validateAnswerAgainstSchema } from '../validation.js'
import { finalSchema, processingSchema } from './validation.js'

/** @import {AnswerViewModelOptions} from '../answer-model.js' */

/**
 * @typedef {{
 *   uploadId: string;
 *   uploadUrl: string;
 *   statusUrl: string;
 * }} UploadMetadata
 * @typedef {{
 *   uploadStatus: 'initiated' | 'pending' | 'ready' | 'skipped',
 *   metadata: {},
 *   form: {
 *     crumb: string,
 *     file: any
 *   },
 *   numberOfRejectedFiles: number
 * }} UploadStatus
 * export @typedef {{
 *   metadata?: UploadMetadata
 *   status?: UploadStatus
 * }} BiosecurityMapData
 * export @typedef {{
 *   metadata?: UploadMetadata
 *   status?: UploadStatus
 * }} BiosecurityMapPayload
 */

const skippedMessage =
  'Missing biosecurity map. Applicant needs to email it to csc.tblicensing@apha.gov.uk'

/**
 * @augments AnswerModel<BiosecurityMapPayload>
 */
export class BiosecurityMapAnswer extends AnswerModel {
  /**
   * @returns { BiosecurityMapData | undefined }
   */
  get value() {
    if (!this._data?.metadata) {
      return undefined
    }

    return {
      metadata: this._data.metadata,
      status: this._data.status
    }
  }

  /** @type {string} */
  get type() {
    const type = 'file'
    return type
  }

  /**
   * @returns {any}
   */
  get data() {
    return {
      type: this.type,
      value: {
        path: this._data?.status?.form.file.s3Key,
        skipped: this.isSkipped()
      },
      displayText: this.displayText
    }
  }

  get displayText() {
    return this.getDisplayText()
  }

  /** @param {AnswerViewModelOptions['translate']} [translate] */
  getDisplayText(translate) {
    if (this.isSkipped()) {
      return (
        translate?.('tb.biosecurityMap.uploadPlan.skipped', skippedMessage) ??
        skippedMessage
      )
    }
    return (
      translate?.('tb.biosecurityMap.uploadPlan.mapUploaded', 'Map uploaded') ??
      'Map uploaded'
    )
  }

  /**
   * @returns { BiosecurityMapData }
   */
  toState() {
    return {
      metadata: this._data?.metadata,
      status: this._data?.status
    }
  }

  /** @param {AnswerViewModelOptions['translate']} [translate] */
  validate(translate) {
    return validateAnswerAgainstSchema(
      finalSchema(translate),
      this.value,
      translate
    )
  }

  /** @param {AnswerViewModelOptions['translate']} [translate] */
  validateProcessing(translate) {
    return validateAnswerAgainstSchema(
      processingSchema(translate),
      this.value,
      translate
    )
  }

  /**
   *
   * @param { BiosecurityMapPayload } data
   * @returns { BiosecurityMapData }
   */
  _extractFields({ metadata, status }) {
    return { metadata, status }
  }

  /**
   * @param { BiosecurityMapData | undefined} state
   * @returns { BiosecurityMapAnswer }
   */
  static fromState(state) {
    return new BiosecurityMapAnswer(
      state ? { metadata: state.metadata, status: state.status } : undefined
    )
  }

  isSkipped() {
    return this.value?.status?.uploadStatus === 'skipped'
  }
}
