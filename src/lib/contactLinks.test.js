import { describe, it, expect } from 'vitest'
import { sanitizePhone, buildTelLink, buildWaLink } from './contactLinks'

describe('contactLinks — sanitasi nomor telepon dan WhatsApp', () => {
  it('menghasilkan tautan tel: dan wa.me yang benar untuk nomor awalan 0', () => {
    expect(sanitizePhone('081234567890')).toBe('081234567890')
    expect(buildTelLink('081234567890')).toBe('tel:081234567890')
    expect(buildWaLink('081234567890')).toBe('https://wa.me/6281234567890')
  })

  it('menghasilkan tautan tel: dan wa.me yang benar untuk nomor awalan 62', () => {
    expect(sanitizePhone('6281234567890')).toBe('6281234567890')
    expect(buildTelLink('6281234567890')).toBe('tel:6281234567890')
    expect(buildWaLink('6281234567890')).toBe('https://wa.me/6281234567890')
  })

  it('menghasilkan tautan tel: dan wa.me yang benar untuk nomor awalan +62', () => {
    expect(sanitizePhone('+6281234567890')).toBe('+6281234567890')
    expect(buildTelLink('+6281234567890')).toBe('tel:+6281234567890')
    expect(buildWaLink('+6281234567890')).toBe('https://wa.me/6281234567890')
  })

  it('membersihkan spasi, tanda hubung, dan tanda kurung pada nomor telepon dan WhatsApp', () => {
    expect(buildTelLink('0813-0000-1111')).toBe('tel:081300001111')
    expect(buildTelLink('(0254) 200-724')).toBe('tel:0254200724')
    expect(buildWaLink('0813-0000-1111')).toBe('https://wa.me/6281300001111')
    expect(buildWaLink('+62 813-0000-1111')).toBe('https://wa.me/6281300001111')
  })

  it('menolak input yang tidak valid', () => {
    expect(buildTelLink('abc12345')).toBeNull()
    expect(buildWaLink('abc081234567890')).toBeNull()
    expect(buildWaLink('118')).toBeNull()
  })
})
