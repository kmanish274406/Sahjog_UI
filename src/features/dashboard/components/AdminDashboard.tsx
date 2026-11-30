import { CalendarCheck, IndianRupee, Percent, Store, UserRound, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '@/api'
import { BarList } from '@/components/charts'
import { QueryState } from '@/components/feedback/QueryState'
import { Grid } from '@/components/layout/Grid'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert, Button, DataTable, Panel, StatCard } from '@/components/ui'
import { PERMISSIONS } from '@/config/permissions'
import { bookingPath, ROUTES } from '@/config/routes'
import { StageBadge } from '@/features/bookings/components/StageBadge'
import { useApiQuery } from '@/hooks/useApi'
import { usePermission } from '@/hooks/usePermission'
import shared from '@/styles/shared.module.css'
import { formatCurrency, formatDate, formatPercent } from '@/utils/format'

export function AdminDashboard() {
  const can = usePermission()
  const canViewDashboard = can(PERMISSIONS.dashboardView)
  const canViewReports = can(PERMISSIONS.reportView)
  const canViewBookings = can(PERMISSIONS.bookingView)
  const canViewUsers = can(PERMISSIONS.userView)
  const summary = useApiQuery(['admin', 'summary'], api.admin.summary, {
    enabled: can.loaded && canViewDashboard && canViewReports,
  })
  const report = useApiQuery(['admin', 'report'], api.admin.report, {
    enabled: can.loaded && canViewDashboard && canViewReports,
  })
  const bookings = useApiQuery(['bookings'], api.bookings.list, {
    enabled: can.loaded && canViewDashboard && canViewBookings,
    refetchInterval: 30_000,
  })
  const vendors = useApiQuery(['admin', 'users', 'Vendor'], () => api.admin.users('Vendor'), {
    enabled: can.loaded && canViewDashboard && canViewUsers,
    refetchInterval: 30_000,
  })
  const s = summary.data
  const pendingVendors = (vendors.data ?? []).filter(
    (vendor) => vendor.approvalStatus === 'pending',
  )
  const recent = [...(bookings.data ?? [])]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 8)

  return (
    <div className={shared.stack}>
      <PageHeader title="Dashboard" description="How your business is doing." />
      {can.loaded && !canViewDashboard && (
        <Alert tone="info">You do not have permission to view the dashboard.</Alert>
      )}
      {canViewDashboard && canViewUsers && (
        <QueryState isLoading={vendors.isLoading} error={vendors.error}>
          {pendingVendors.length > 0 && (
            <Panel
              title={`Pending vendor approvals (${pendingVendors.length})`}
              subtitle="These vendors are waiting for your review."
              actions={
                <Link to={ROUTES.users}>
                  <Button size="sm" variant="secondary">
                    Review vendors
                  </Button>
                </Link>
              }
              flush
            >
              <DataTable
                rows={pendingVendors}
                getRowId={(vendor) => String(vendor.id)}
                emptyMessage="No pending vendor approvals."
                columns={[
                  {
                    key: 'business',
                    header: 'Business',
                    render: (vendor) => vendor.business || vendor.name,
                  },
                  { key: 'owner', header: 'Owner', render: (vendor) => vendor.name },
                ]}
              />
            </Panel>
          )}
        </QueryState>
      )}
      {canViewDashboard && canViewReports && (
        <QueryState isLoading={summary.isLoading} error={summary.error}>
          {s && (
            <Grid variant="stats">
              <StatCard
                label="Revenue"
                value={formatCurrency(s.revenue)}
                icon={IndianRupee}
                hint={`${s.bookings} bookings`}
              />
              <StatCard
                label="Commission earned"
                value={formatCurrency(s.commission)}
                icon={Percent}
              />
              <StatCard label="Customers" value={String(s.customers)} icon={UserRound} />
              <StatCard label="Vendors" value={String(s.vendors)} icon={Store} />
              <StatCard label="Technicians" value={String(s.technicians)} icon={Wrench} />
              <StatCard label="Bookings" value={String(s.bookings)} icon={CalendarCheck} />
            </Grid>
          )}
        </QueryState>
      )}

      <div className={shared.grid2}>
        {canViewDashboard && canViewReports && (
          <Panel
            title="Revenue by category"
            subtitle="Share of completed bookings"
            actions={
              <Link to={ROUTES.reports}>
                <Button size="sm" variant="secondary">
                  Reports
                </Button>
              </Link>
            }
          >
            <QueryState isLoading={report.isLoading} error={report.error}>
              {report.data && report.data.shares.length > 0 ? (
                <BarList
                  items={report.data.shares.map((x) => ({ label: x.name, value: x.percent }))}
                  formatValue={(v) => formatPercent(v)}
                />
              ) : (
                <p className={shared.muted}>No completed bookings yet.</p>
              )}
            </QueryState>
          </Panel>
        )}
        {canViewDashboard && canViewBookings && (
          <Panel
            title="Recent bookings"
            actions={
              <Link to={ROUTES.bookings}>
                <Button size="sm" variant="secondary">
                  All bookings
                </Button>
              </Link>
            }
            flush
          >
            <DataTable
              rows={recent}
              getRowId={(b) => b.id}
              emptyMessage="No bookings yet."
              columns={[
                {
                  key: 'id',
                  header: 'Booking',
                  render: (b) => (
                    <Link to={bookingPath(b.id)} className={shared.mono}>
                      {b.id}
                    </Link>
                  ),
                },
                { key: 'service', header: 'Service', render: (b) => b.service },
                {
                  key: 'when',
                  header: 'When',
                  render: (b) => <span className={shared.nowrap}>{formatDate(b.date)}</span>,
                },
                { key: 'stage', header: 'Status', render: (b) => <StageBadge stage={b.stage} /> },
              ]}
            />
          </Panel>
        )}
      </div>
    </div>
  )
}
