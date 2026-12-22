import { destination } from '~/src/server/tb/destination/index.js'
import { OriginSection } from '../origin/section.js'
import { SectionModel } from '~/src/server/common/model/section/section-model/section-model.js'
import { destinationTypePage } from '~/src/server/tb/destination/destination-type/index.js'

/**
 * @import {SectionConfig} from '~/src/server/common/model/section/section-model/section-model.js'
 */

export class DestinationSection extends SectionModel {
  /** @type {SectionConfig} */
  static config = {
    key: 'destination',
    title: 'Movement destination',
    titleI18nKey: 'tb.destination.title',
    plugin: destination,
    summaryLink: '/destination/check-answers',
    isEnabled: async (app, req) => {
      return (
        !!req && (await OriginSection.fromRequest(req, app)).validate().isValid
      )
    },
    isVisible: () => true
  }

  static firstPageFactory = () => destinationTypePage
}
