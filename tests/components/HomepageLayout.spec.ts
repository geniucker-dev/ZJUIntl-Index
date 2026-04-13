import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import HomepageLayout from '../../src/components/homepage/HomepageLayout.vue'
import { denseHomepageFixture, reducedHomepageFixture } from './homepage.fixtures'

describe('HomepageLayout', () => {
  it('renders branding, search, and utility controls', () => {
    const wrapper = mount(HomepageLayout, {
      props: {
        model: denseHomepageFixture,
      },
    })

    expect(wrapper.text()).toContain('ZJUIntl Index')
    expect(wrapper.findAll('nav.utility-controls button')).toHaveLength(3)
    expect(wrapper.find('input[type="search"]').exists()).toBe(true)
    expect(wrapper.findAll('.section-grid__section').length).toBeGreaterThan(1)
  })

  it('emits interaction events through the presentational shell', async () => {
    const wrapper = mount(HomepageLayout, {
      props: {
        model: denseHomepageFixture,
      },
    })

    await wrapper.find('[data-kind="about"]').trigger('click')
    await wrapper.find('[data-kind="localeToggle"]').trigger('click')
    await wrapper.find('[data-kind="themeToggle"]').trigger('click')
    await wrapper.find('input[type="search"]').setValue('new query')
    await wrapper.find('[data-testid="search-engine-trigger"]').trigger('click')
    await wrapper.find(`[data-engine-id="${denseHomepageFixture.search.engines[1].id}"]`).trigger('click')
    await wrapper.find('form').trigger('submit.prevent')

    expect(wrapper.emitted('openAbout')).toHaveLength(1)
    expect(wrapper.emitted('toggleLocale')).toHaveLength(1)
    expect(wrapper.emitted('toggleTheme')).toHaveLength(1)
    expect(wrapper.emitted('updateQuery')?.[0]).toEqual(['new query'])
    expect(wrapper.emitted('updateEngine')?.[0]).toEqual([denseHomepageFixture.search.engines[1].id])
    expect(wrapper.emitted('submitSearch')).toHaveLength(1)
  })

  it('shows help affordances only for links that provide help text', () => {
    const wrapper = mount(HomepageLayout, {
      props: {
        model: reducedHomepageFixture,
      },
    })

    const tooltips = wrapper.findAll('.link-card__tooltip')
    expect(tooltips.length).toBeGreaterThan(0)
    expect(tooltips.length).toBeLessThan(wrapper.findAll('.link-card').length)
    expect(wrapper.find('summary.link-card__help-toggle').exists()).toBe(false)
  })

  it('renders the about surface with dialog semantics when open', () => {
    const wrapper = mount(HomepageLayout, {
      props: {
        model: {
          ...denseHomepageFixture,
          isAboutOpen: true,
        },
      },
    })

    const dialog = wrapper.get('[role="dialog"]')
    expect(dialog.attributes('aria-modal')).toBe('true')
    expect(dialog.text()).toContain('About this site')
  })
})
