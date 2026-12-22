import { SectionModelV1 } from '~/src/server/common/model/section/section-model/section-model-v1.js'
// section.js and index.js import each other: section.js has to load first, or its plugin is undefined
import { OriginSection } from './section.js'
import { origin } from './index.js'
import { onOffFarmPage } from './on-off-farm/index.js'

describe('OriginSection', () => {
  it('should extend SectionModelV1', () => {
    expect(Object.getPrototypeOf(OriginSection)).toBe(SectionModelV1)
  })

  it('should have correct config', () => {
    expect(OriginSection.config.key).toBe('origin')
    expect(OriginSection.config.title).toBe('Movement origin')
    expect(OriginSection.config.titleI18nKey).toBe('tb.origin.title')
    expect(OriginSection.config.plugin).toBe(origin)
    expect(OriginSection.config.summaryLink).toBe('/origin/check-answers')
    expect(OriginSection.config.isEnabled({})).toBe(true)
    expect(OriginSection.config.isVisible({})).toBe(true)
    expect(OriginSection.firstPageFactory()).toBe(onOffFarmPage)
  })
})
