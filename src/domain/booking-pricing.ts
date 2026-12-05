import type { SettingsDto } from '@/api/types'

export type BookingChargeSettings = Pick<
  SettingsDto,
  | 'technicianVisitFee'
  | 'technicianVisitFeeEnabled'
  | 'platformFee'
  | 'platformFeeEnabled'
  | 'gstRate'
  | 'gstEnabled'
>

export interface BookingPrice {
  visitFee: number
  platformFee: number
  preTaxAmount: number
  tax: number
  total: number
}

export function calculateBookingPrice(
  serviceAmount: number,
  hasProvider: boolean,
  settings: BookingChargeSettings,
): BookingPrice {
  const visitFee = settings.technicianVisitFeeEnabled ? settings.technicianVisitFee : 0
  const platformFee = hasProvider && settings.platformFeeEnabled ? settings.platformFee : 0
  const preTaxAmount = serviceAmount + visitFee + platformFee
  const taxRate = settings.gstEnabled ? settings.gstRate : 0
  const scaledTax = preTaxAmount * taxRate
  const tax = Math.round(scaledTax + Number.EPSILON * Math.max(1, Math.abs(scaledTax))) / 100
  return { visitFee, platformFee, preTaxAmount, tax, total: preTaxAmount + tax }
}
