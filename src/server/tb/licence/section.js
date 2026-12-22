import { licence } from '~/src/server/tb/licence/index.js'
import { SectionModel } from '~/src/server/common/model/section/section-model/section-model.js'
import { fullNamePage } from '~/src/server/tb/licence/full-name/index.js'
import { fullNameFuturePage } from '~/src/server/tb/licence/full-name-future/index.js'
import { OriginSection } from '../origin/section.js'
import { DestinationSection } from '../destination/section.js'
import { OriginTypeAnswer } from '../../common/model/answer/origin-type/origin-type.js'

/** @import {SectionConfig} from '~/src/server/common/model/section/section-model/section-model.js' */

export class LicenceSection extends SectionModel {
  /** @type {SectionConfig} */
  static config = {
    key: 'licence',
    title: 'Receiving the licence',
    titleI18nKey: 'tb.licence.title',
    plugin: licence,
    summaryLink: '/receiving-the-licence/check-answers',
    isEnabled: async (app, req) =>
      !!req &&
      (await OriginSection.fromRequest(req, app)).validate().isValid &&
      (await DestinationSection.fromRequest(req, app)).validate().isValid,
    isVisible: () => true
  }

  static firstPageFactory = (applicationState) => {
    if (
      applicationState?.origin?.onOffFarm === 'off' ||
      applicationState?.origin?.originType === 'afu' ||
      OriginTypeAnswer.isTbRestricted(applicationState?.origin?.originType) ||
      applicationState?.origin?.originType === 'iso-unit'
    ) {
      return fullNamePage
    }
    return fullNameFuturePage
  }
}
