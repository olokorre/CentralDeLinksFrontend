import { describe, it, expect } from 'vitest'

import { buildPublicProfileUrl } from '../publicUrl'

describe('buildPublicProfileUrl', () => {
  it('monta a URL no site público, nunca na API', () => {
    const url = buildPublicProfileUrl('olokorre', 'https://centraldelinks.xyz')
    expect(url).toBe('https://centraldelinks.xyz/u/olokorre')
    expect(url).not.toContain('api.')
  })

  it('usa window.location.origin por padrão', () => {
    expect(buildPublicProfileUrl('ana')).toBe(`${window.location.origin}/u/ana`)
  })

  it('normaliza @ e espaços em volta do nick', () => {
    expect(buildPublicProfileUrl('  @maria.silva  ', 'https://centraldelinks.xyz')).toBe(
      'https://centraldelinks.xyz/u/maria.silva'
    )
  })
})
