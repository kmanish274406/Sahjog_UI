import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { api } from '@/api'
import { QueryState } from '@/components/feedback/QueryState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, DescriptionList, Input, Panel } from '@/components/ui'
import { ROUTES } from '@/config/routes'
import { feeProblem } from '@/domain/form-rules'
import type { BookingStage } from '@/domain/types'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import shared from '@/styles/shared.module.css'
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format'
import { BookingActions } from '../components/BookingActions'
import { BookingProgress } from '../components/BookingProgress'
import { StageBadge } from '../components/StageBadge'

export default function BookingDetailPage() {
  const { code = '' } = useParams()
  const user = useAuthStore((state) => state.user)!
  const role = user.role === 'super_admin' ? 'admin' : user.role
  const booking = useApiQuery(['bookings', code], () => api.bookings.get(code), {
    refetchInterval: 15_000,
  })
  const b = booking.data
  const [cashAmount, setCashAmount] = useState('')
  const recordCash = useApiMutation(
    () => api.bookings.recordCashPayment(code, Number(cashAmount)),
    { meta: { success: 'Cash payment recorded.' } },
  )
  const invoice = useApiMutation(() => api.bookings.invoice(code), {
    meta: { success: 'Tax invoice generated.' },
  })

  const downloadBill = async () => {
    const result = await invoice.mutateAsync()
    const url = URL.createObjectURL(new Blob([result.html], { type: 'text/html;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${result.invoiceNumber}.html`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className={shared.stack}>
      <Link to={ROUTES.bookings} className={shared.link}>
        <ArrowLeft size={14} aria-hidden="true" /> Back to bookings
      </Link>
      <QueryState isLoading={booking.isLoading} error={booking.error}>
        {b && (
          <>
            <PageHeader
              title={`${b.emoji} ${b.service}`}
              description={`Booking ${b.id} · placed ${formatDateTime(b.createdAt)}`}
              actions={
                <div className={shared.row}>
                  {b.stage === 'Completed' && (
                    <Button
                      variant="secondary"
                      loading={invoice.isPending}
                      onClick={() => void downloadBill()}
                    >
                      Download invoice
                    </Button>
                  )}
                  <StageBadge stage={b.stage} />
                </div>
              }
            />
            <Panel>
              <BookingProgress stage={b.stage as BookingStage} />
            </Panel>

            <BookingActions booking={b} role={role} meId={user.id} />

            <div className={shared.grid2}>
              <Panel title="Details">
                <DescriptionList
                  columns={2}
                  items={[
                    { label: 'Day', value: formatDate(b.date) },
                    { label: 'Time', value: b.time },
                    { label: 'Address', value: b.address },
                    { label: 'Notes', value: b.notes || '-' },
                    ...(role !== 'customer'
                      ? [
                          {
                            label: 'Customer',
                            value: `${b.customer}${b.phone ? ` · ${b.phone}` : ''}`,
                          },
                        ]
                      : []),
                    { label: 'Provider', value: b.provider || 'Open job' },
                    { label: 'Technician', value: b.technician ?? 'Not assigned yet' },
                    { label: 'Distance', value: b.distance || '-' },
                  ]}
                />
              </Panel>

              <Panel title="Payment">
                <table className={shared.ledger}>
                  <tbody>
                    <tr>
                      <td>Service fee</td>
                      <td>{formatCurrency(b.amount)}</td>
                    </tr>
                    {b.visitFee > 0 && (
                      <tr>
                        <td>Technician visit fee</td>
                        <td>{formatCurrency(b.visitFee)}</td>
                      </tr>
                    )}
                    {b.fee > 0 && (
                      <tr>
                        <td>Platform fee</td>
                        <td>{formatCurrency(b.fee)}</td>
                      </tr>
                    )}
                    {(b.taxAmount ?? 0) > 0 || (b.taxRate ?? 0) > 0 ? (
                      <tr>
                        <td>GST{b.taxRate !== undefined ? ` (${b.taxRate}%)` : ''}</td>
                        <td>{formatCurrency(b.taxAmount ?? 0)}</td>
                      </tr>
                    ) : null}
                    {b.discount > 0 && (
                      <tr>
                        <td>Coupon</td>
                        <td className={shared.positive}>− {formatCurrency(b.discount)}</td>
                      </tr>
                    )}
                    <tr className={shared.total}>
                      <td>Total</td>
                      <td>{formatCurrency(b.total)}</td>
                    </tr>
                    <tr>
                      <td>Paid</td>
                      <td>{formatCurrency(b.paidAmount)}</td>
                    </tr>
                    <tr>
                      <td>Balance due</td>
                      <td>{formatCurrency(b.balanceDue)}</td>
                    </tr>
                    <tr>
                      <td>Payment status</td>
                      <td>{b.paymentStatus}</td>
                    </tr>
                    {b.cancelFee > 0 && (
                      <tr>
                        <td>Cancellation charge</td>
                        <td className={shared.negative}>{formatCurrency(b.cancelFee)}</td>
                      </tr>
                    )}
                    {(role === 'vendor' || role === 'admin') && b.stage === 'Completed' && (
                      <tr>
                        <td>Platform commission</td>
                        <td>{formatCurrency(b.commission)}</td>
                      </tr>
                    )}
                    {role === 'technician' && b.stage === 'Completed' && (
                      <tr>
                        <td>Your earning</td>
                        <td className={shared.positive}>{formatCurrency(b.techEarning)}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <p className={`${shared.muted} ${shared.small}`} style={{ marginTop: 8 }}>
                  Paid with {b.paidWith || '-'}.
                </p>
                {(role === 'vendor' || role === 'technician') &&
                  b.stage === 'Completed' &&
                  b.balanceDue > 0 && (
                    <div className={shared.formActions}>
                      <Input
                        label="Cash received"
                        type="number"
                        min="0.01"
                        max={b.balanceDue}
                        step="0.01"
                        value={cashAmount}
                        onChange={(event) => setCashAmount(event.target.value)}
                      />
                      <Button
                        loading={recordCash.isPending}
                        disabled={
                          feeProblem(cashAmount, 'cash payment', b.balanceDue) !== undefined ||
                          Number(cashAmount) <= 0 ||
                          Number(cashAmount) > b.balanceDue
                        }
                        onClick={() => recordCash.mutate(undefined)}
                      >
                        Record cash
                      </Button>
                    </div>
                  )}
                {recordCash.isError && (
                  <p className={shared.negative}>{recordCash.error.message}</p>
                )}
              </Panel>
            </div>
          </>
        )}
      </QueryState>
    </div>
  )
}
