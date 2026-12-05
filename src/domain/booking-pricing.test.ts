import { describe, expect, it } from 'vitest'
import { calculateBookingPrice } from './booking-pricing'

const settings = {
  technicianVisitFee: 40,
  technicianVisitFeeEnabled: true,
  platformFee: 40,
  platformFeeEnabled: true,
  gstRate: 18,
  gstEnabled: true,
}

describe('calculateBookingPrice', () => {
  it('breaks down enabled customer charges and calculates GST on them', () => {
    expect(calculateBookingPrice(299, true, settings)).toEqual({
      visitFee: 40,
      platformFee: 40,
      preTaxAmount: 379,
      tax: 68.22,
      total: 447.22,
    })
  })

  it('calculates the requested service plus technician visit fee independently', () => {
    expect(
      calculateBookingPrice(299, true, {
        ...settings,
        platformFeeEnabled: false,
      }),
    ).toEqual({
      visitFee: 40,
      platformFee: 0,
      preTaxAmount: 339,
      tax: 61.02,
      total: 400.02,
    })
  })

  it('excludes disabled fees and GST and does not charge platform fee on an open job', () => {
    expect(
      calculateBookingPrice(299, false, {
        ...settings,
        technicianVisitFeeEnabled: false,
        platformFeeEnabled: true,
        gstEnabled: false,
      }),
    ).toEqual({
      visitFee: 0,
      platformFee: 0,
      preTaxAmount: 299,
      tax: 0,
      total: 299,
    })
  })

  it('rounds tax per booking to two decimal places', () => {
    expect(
      calculateBookingPrice(10, true, {
        ...settings,
        technicianVisitFeeEnabled: false,
        platformFeeEnabled: false,
        gstRate: 18.5,
      }).tax,
    ).toBe(1.85)
  })
})
