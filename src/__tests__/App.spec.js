import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import App from '../App.vue'
import router from '../router'
import { i18n } from '../i18n'

describe('App', () => {
  it('monta y renderiza la pantalla de inicio (/main; jsdom no soporta WebGL de la landing)', async () => {
    router.push('/main')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [createPinia(), router, i18n], stubs: { AvatarStage: true, Live2DStage: true } } })
    expect(wrapper.exists()).toBe(true)
  })
})
