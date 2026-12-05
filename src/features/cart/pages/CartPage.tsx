import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, Panel } from '@/components/ui'
import { ROUTES } from '@/config/routes'
import { calculateBookingPrice } from '@/domain/booking-pricing'
import { useSettings } from '@/features/catalog/hooks/useCatalog'
import shared from '@/styles/shared.module.css'
import { formatCurrency } from '@/utils/format'
import { cartSubtotal, useCartStore } from '../store/cart.store'
import styles from './CartPage.module.css'

export default function CartPage() {
  const navigate = useNavigate()
  const items = useCartStore((state) => state.items)
  const update = useCartStore((state) => state.update)
  const remove = useCartStore((state) => state.remove)
  const settings = useSettings()

  if (items.length === 0) {
    return (
      <div className={shared.stack}>
        <PageHeader title="Your cart" />
        <Panel>
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            action={
              <Link to={ROUTES.services}>
                <Button>Browse services</Button>
              </Link>
            }
          >
            Add a service and a provider, then choose a day, time and address.
          </EmptyState>
        </Panel>
      </div>
    )
  }

  const subtotal = cartSubtotal(items)
  const pricing = settings.data
  const bookingPrices = pricing
    ? items.map((item) =>
        calculateBookingPrice(item.price * item.qty, Boolean(item.vendorServiceId), pricing),
      )
    : []
  const visitFee = bookingPrices.reduce((sum, item) => sum + item.visitFee, 0)
  const platformFee = bookingPrices.reduce((sum, item) => sum + item.platformFee, 0)
  const gst = bookingPrices.reduce((sum, item) => sum + item.tax, 0)
  const total = bookingPrices.reduce((sum, item) => sum + item.total, 0)

  return (
    <div className={shared.stack}>
      <PageHeader
        title="Your cart"
        description="Each service is booked separately, with its own day and time."
      />
      <div className={styles.layout}>
        <Panel title={`${items.length} ${items.length === 1 ? 'service' : 'services'}`} flush>
          <ul className={styles.items}>
            {items.map((item) => (
              <li key={item.id} className={styles.item}>
                <span className={styles.emoji} aria-hidden="true">
                  {item.emoji}
                </span>
                <div className={styles.info}>
                  <strong>{item.serviceName}</strong>
                  <span className={shared.muted}>{item.providerName}</span>
                </div>
                <div
                  className={styles.qty}
                  role="group"
                  aria-label={`Quantity of ${item.serviceName}`}
                >
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label="One less"
                    disabled={item.qty <= 1}
                    onClick={() => update(item.id, { qty: item.qty - 1 })}
                  >
                    <Minus size={14} />
                  </Button>
                  <span className={styles.qtyValue}>{item.qty}</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label="One more"
                    disabled={item.qty >= 5}
                    onClick={() => update(item.id, { qty: item.qty + 1 })}
                  >
                    <Plus size={14} />
                  </Button>
                </div>
                <strong className={styles.price}>{formatCurrency(item.price * item.qty)}</strong>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Remove ${item.serviceName}`}
                  onClick={() => remove(item.id)}
                >
                  <Trash2 size={16} />
                </Button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Summary">
          <table className={shared.ledger}>
            <tbody>
              <tr>
                <td>Services</td>
                <td>{formatCurrency(subtotal)}</td>
              </tr>
              {visitFee > 0 && (
                <tr>
                  <td>Technician visit fee</td>
                  <td>{formatCurrency(visitFee)}</td>
                </tr>
              )}
              {platformFee > 0 && (
                <tr>
                  <td>Platform fee</td>
                  <td>{formatCurrency(platformFee)}</td>
                </tr>
              )}
              {pricing?.gstEnabled && (
                <tr>
                  <td>GST ({pricing.gstRate}%)</td>
                  <td>{formatCurrency(gst)}</td>
                </tr>
              )}
              <tr className={shared.total}>
                <td>Total estimate</td>
                <td>{settings.data ? formatCurrency(total) : '—'}</td>
              </tr>
            </tbody>
          </table>
          <p className={`${shared.muted} ${shared.small}`} style={{ marginTop: 8 }}>
            Final charges are confirmed by the server at checkout. Any coupon is applied there.
          </p>
          <div className={shared.formActions}>
            <Link to={ROUTES.services}>
              <Button variant="secondary">Add more</Button>
            </Link>
            <Button onClick={() => navigate(ROUTES.checkout)}>Choose date &amp; address</Button>
          </div>
        </Panel>
      </div>
    </div>
  )
}
