import type { Features } from '@/api/types'

const disabledByDefault = new Set([
  'wallet',
  'coupon',
  'googleLogin',
  'referral',
  'chatbot',
  'sms',
  'whatsapp',
  'webCustomerLogin',
  'webVendorLogin',
  'webTechnicianLogin',
])

/** Mirrors the API default for a feature with no tenant setting. */
export function isFeatureEnabled(features: Features | undefined, code: string): boolean {
  return features?.[code] ?? !disabledByDefault.has(code)
}

const webLoginFeatures: Record<string, string> = {
  customer: 'webCustomerLogin',
  vendor: 'webVendorLogin',
  technician: 'webTechnicianLogin',
}

/** Admin and platform-owner access is always available; other web roles are enabled per client. */
export function isWebRoleLoginEnabled(role: string, features: Features | undefined): boolean {
  if (role === 'admin' || role === 'super_admin') return true
  const feature = webLoginFeatures[role]
  return feature !== undefined && isFeatureEnabled(features, feature)
}
