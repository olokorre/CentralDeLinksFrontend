import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import UserAvatar from '../user/UserAvatar.vue'

describe('UserAvatar', () => {
  it('renders an img with the avatar url', () => {
    const wrapper = mount(UserAvatar, {
      props: { nick: 'joao' }
    })
    const img = wrapper.get('img')
    expect(img.attributes('src')).toContain('/profile/joao/avatar')
  })

  it('renders the nick initial when the image fails to load', async () => {
    const wrapper = mount(UserAvatar, {
      props: { nick: 'joao' }
    })
    await wrapper.get('img').trigger('error')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.get('.user-avatar__initial').text()).toBe('J')
  })
})
