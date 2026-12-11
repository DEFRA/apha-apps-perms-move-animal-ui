import { Page } from '~/src/server/common/model/page/page-model.js'

// STUB PAGE
export class DifferentSlaughterDatePage extends Page {
  urlPath = '/destination/different-slaughter-date'
}

export const differentSlaughterDatePage = new DifferentSlaughterDatePage()
