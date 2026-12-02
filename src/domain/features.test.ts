import { describe, expect, it } from 'vitest'
import { isFeatureEnabled, isWebRoleLoginEnabled } from './features'

describe('isFeatureEnabled', () => {
  it('defaults optional customer features to off', () => {
    for (const code of ['wallet', 'coupon', 'googleLogin', 'referral']) {
      expect(isFeatureEnabled(undefined, code)).toBe(false)
      expect(isFeatureEnabled({}, code)).toBe(false)
    }
  })

  it('honors an explicit tenant switch and defaults other features to on', () => {
    expect(isFeatureEnabled({ wallet: true }, 'wallet')).toBe(true)
    expect(isFeatureEnabled({ chatbot: false }, 'chatbot')).toBe(false)
    expect(isFeatureEnabled(undefined, 'subscriptions')).toBe(true)
  })

  it('keeps customer, vendor and technician web sign-in opt-in per client', () => {
    for (const role of ['customer', 'vendor', 'technician']) {
      expect(isWebRoleLoginEnabled(role, undefined)).toBe(false)
      expect(
        isWebRoleLoginEnabled(role, { [`web${role[0].toUpperCase()}${role.slice(1)}Login`]: true }),
      ).toBe(true)
    }

    expect(isWebRoleLoginEnabled('admin', undefined)).toBe(true)
    expect(isWebRoleLoginEnabled('super_admin', undefined)).toBe(true)
    expect(isWebRoleLoginEnabled('unknown', undefined)).toBe(false)
  })
})
