import { api } from '@/api'
import { BarList } from '@/components/charts'
import { QueryState } from '@/components/feedback/QueryState'
import { Grid } from '@/components/layout/Grid'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, DataTable, Panel, StatCard } from '@/components/ui'
import { useApiQuery } from '@/hooks/useApi'
import shared from '@/styles/shared.module.css'
import { formatCurrency, formatPercent } from '@/utils/format'

export default function ReportsPage() {
  const summary = useApiQuery(['admin', 'summary'], api.admin.summary)
  const report = useApiQuery(['admin', 'report'], api.admin.report)
  const r = report.data
  const s = summary.data

  const downloadCsv = () => {
    if (!r) return
    const lines = [
      ['Metric', 'Value'],
      ['Total bookings', r.totalBookings],
      ['Completed bookings', r.completedBookings],
      ['Pending bookings', r.pendingBookings],
      ['Cancelled bookings', r.cancelledBookings],
      ['Total revenue', r.totalRevenue],
      ['Total paid', r.totalPaid],
      ['Balance due', r.totalBalance],
      [],
      ['Category', 'Share'],
      ...r.shares.map((x) => [x.name, `${x.percent}%`]),
    ]
    const csv = lines
      .map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `sahjog-report-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className={shared.stack}>
      <PageHeader
        title="Reports"
        description="Where the revenue comes from."
        actions={
          r ? (
            <Button variant="secondary" onClick={downloadCsv}>
              Download CSV
            </Button>
          ) : undefined
        }
      />
      <QueryState
        isLoading={report.isLoading || summary.isLoading}
        error={report.error ?? summary.error}
      >
        {r && s && (
          <>
            <Grid variant="stats">
              <StatCard
                label="Total revenue"
                value={formatCurrency(r.totalRevenue)}
                hint={`${r.totalBookings} completed bookings`}
              />
              <StatCard label="Commission earned" value={formatCurrency(s.commission)} />
              <StatCard
                label="Average booking"
                value={formatCurrency(
                  r.completedBookings ? r.totalRevenue / r.completedBookings : 0,
                )}
              />
              <StatCard label="Pending bookings" value={String(r.pendingBookings)} />
              <StatCard label="Cancelled / rejected" value={String(r.cancelledBookings)} />
              <StatCard label="Total paid" value={formatCurrency(r.totalPaid)} />
              <StatCard label="Balance outstanding" value={formatCurrency(r.totalBalance)} />
            </Grid>
            <div className={shared.grid2}>
              <Panel title="Share by category">
                {r.shares.length > 0 ? (
                  <BarList
                    items={r.shares.map((x) => ({ label: x.name, value: x.percent }))}
                    formatValue={formatPercent}
                  />
                ) : (
                  <p className={shared.muted}>No completed bookings yet.</p>
                )}
              </Panel>
              <Panel title="Category table" flush>
                <DataTable
                  rows={r.shares}
                  getRowId={(x) => x.name}
                  emptyMessage="No completed bookings yet."
                  columns={[
                    { key: 'name', header: 'Category', render: (x) => x.name },
                    {
                      key: 'percent',
                      header: 'Share',
                      align: 'right',
                      render: (x) => formatPercent(x.percent),
                    },
                    {
                      key: 'revenue',
                      header: 'Revenue',
                      align: 'right',
                      render: (x) => formatCurrency((r.totalRevenue * x.percent) / 100),
                    },
                  ]}
                />
              </Panel>
            </div>
          </>
        )}
      </QueryState>
    </div>
  )
}
