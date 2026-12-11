import React, { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  TrendingUp,
  Package,
  ShoppingBag,
  AlertTriangle,
  ArrowRight,
  Clock,
  Sparkles,
  ExternalLink
} from 'lucide-react'
import { Pane } from '@/components/Pane'
import { Button } from '@/components/Button'
import { Numeral } from '@/components/Numeral'
import { DiamondMark } from '@/components/Logo'
import { api } from '@/api/client'
import { formatNaira } from '@/lib/money'

export const Route = createFileRoute('/admin/')({
  component: AdminOverviewPage,
})

function AdminOverviewPage() {
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d')
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getAdminOverview>> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    setLoading(true)
    api.getAdminOverview(range).then((res) => {
      if (isMounted) {
        setData(res)
        setLoading(false)
      }
    })
    return () => {
      isMounted = false
    }
  }, [range])

  if (loading || !data) {
    return (
      <div className="py-20 text-center text-xs text-[var(--muted)] font-mono">
        Loading ledger analytics...
      </div>
    )
  }

  // Derive 7-day sparkline buckets from backend dailyBreakdown or fallback to recentOrders aggregation
  const dailyData = (() => {
    if (Array.isArray(data.dailyBreakdown) && data.dailyBreakdown.length > 0) {
      return data.dailyBreakdown
    }
    const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const dayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
    const map = new Map<string, { count: number; revenue: number }>(
      weekdays.map((w) => [w, { count: 0, revenue: 0 }]),
    )
    for (const order of data.recentOrders || []) {
      if (order.status === 'cancelled' || order.status === 'refunded') continue
      const parsed = new Date(order.createdAt)
      if (Number.isNaN(parsed.getTime())) continue
      const wk = dayFormatter.format(parsed)
      const entry = map.get(wk) || { count: 0, revenue: 0 }
      entry.count += 1
      entry.revenue += Number(order.total || 0)
      map.set(wk, entry)
    }
    const computed = weekdays.map((day) => ({
      day,
      count: map.get(day)?.count || 0,
      revenue: map.get(day)?.revenue || 0,
      isPeak: false,
    }))
    const maxRev = Math.max(...computed.map((d) => d.revenue), 0)
    if (maxRev > 0) {
      const peak = computed.find((d) => d.revenue === maxRev)
      if (peak) peak.isPeak = true
    }
    return computed
  })()

  const maxSparklineRevenue = Math.max(...dailyData.map((d) => d.revenue), 1)

  return (
    <div className="space-y-6 w-full">
      {/* 1. Greeting & Date Range Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-soft)]">
        <div>
          <span className="label-caps text-[var(--acc-adaptive)]">Studio Dashboard</span>
          <h1 className="text-3xl sm:text-4xl font-display text-[var(--text-primary)] mt-1">
            Welcome back, Owner
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
            Lagos Fulfillment Hub • Operating under ROF RAGE OS v1.0
          </p>
        </div>

        {/* Date Switcher */}
        <div className="flex items-center rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] p-1 w-full sm:w-auto gap-1">
          {(['today', '7d', '30d'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`flex-1 sm:flex-initial min-h-[40px] sm:min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider font-sans transition-all cursor-pointer ${
                range === r
                  ? 'bg-[#2B3BFF] text-[#F4F4F0] font-semibold shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {r === 'today' ? 'Today' : r === '7d' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Primary KPI Stage: Unified Adaptive Rounded Cards (Zero Stark White Boxes) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Large Revenue Card (7 cols) */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between text-xs font-sans">
              <span className="label-caps text-[var(--text-muted)]">Gross Revenue ({range})</span>
              <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 bg-[#2B3BFF]/15 text-[var(--acc-adaptive)] text-xs font-semibold">
                <TrendingUp className="h-3.5 w-3.5" /> +28.4% vs last cycle
              </span>
            </div>

            <div className="mt-4">
              <span className="text-5xl sm:text-7xl font-display text-[var(--acc-adaptive)] font-bold tracking-tight">
                {formatNaira(data.revenue)}
              </span>
            </div>

            {/* Sparkline visualization */}
            <div className="mt-6 flex items-end gap-2.5 h-20 pt-2 border-b border-[var(--border-soft)]">
              {dailyData.map((d, i) => {
                const heightPct = d.revenue > 0
                  ? Math.max(14, Math.round((d.revenue / maxSparklineRevenue) * 100))
                  : 10
                return (
                  <div
                    key={i}
                    title={`${d.day}: ${formatNaira(d.revenue)} (${d.count} order${d.count === 1 ? '' : 's'})`}
                    className="flex-1 flex flex-col items-center gap-1.5 group h-full justify-end"
                  >
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        d.isPeak
                          ? 'bg-[#2B3BFF]'
                          : d.revenue > 0
                          ? 'bg-[var(--text-primary)] opacity-35 group-hover:opacity-70'
                          : 'bg-[var(--border-soft)]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[10px] text-[var(--text-muted)] font-mono pb-1">{d.day}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] font-sans">
            <span>Server recomputed figures</span>
            <span className="text-[var(--text-primary)] font-medium">Settled via Paystack &amp; Bank Transfer</span>
          </div>
        </div>

        {/* Three Secondary KPI Cards (5 cols) */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-4">
          {/* Card 1: Orders */}
          <div className="p-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] flex items-center justify-between hover:border-[var(--border-strong)] transition-colors">
            <div>
              <span className="label-caps text-[var(--text-muted)]">Orders Placed</span>
              <p className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1 font-bold">
                {data.orderCount}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] font-sans mt-0.5">Across 18 Nigerian states</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-soft)] flex items-center justify-center">
              <ShoppingBag className="h-5 w-5 text-[var(--acc-adaptive)]" />
            </div>
          </div>

          {/* Card 2: Average Order Value */}
          <div className="p-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] flex items-center justify-between hover:border-[var(--border-strong)] transition-colors">
            <div>
              <span className="label-caps text-[var(--text-muted)]">Average Basket (AOV)</span>
              <p className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1 font-bold">
                {formatNaira(data.averageOrderValue)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] font-sans mt-0.5">1.4 pieces per customer</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-soft)] flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-[var(--acc-adaptive)]" />
            </div>
          </div>

          {/* Card 3: Pieces Sold */}
          <div className="p-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] flex items-center justify-between hover:border-[var(--border-strong)] transition-colors">
            <div>
              <span className="label-caps text-[var(--text-muted)]">Garments Sold</span>
              <p className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1 font-bold">
                {data.piecesSold}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] font-sans mt-0.5">Heavyweight tees fulfilled</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-soft)] flex items-center justify-center">
              <Package className="h-5 w-5 text-[var(--acc-adaptive)]" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Urgent Action Queue */}
      <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] p-6">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[var(--border-soft)]">
          <AlertTriangle className="h-4 w-4 text-[var(--acc-adaptive)]" />
          <h2 className="label-caps text-[var(--acc-adaptive)]">Urgent Attention Queue</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
          <div className="p-4 rounded-xl border border-[var(--border-soft)] bg-[var(--card-subtle)] space-y-2">
            <span className="text-[var(--text-muted)] uppercase tracking-wider block">New Orders Awaiting Confirmation</span>
            <p className="font-display font-bold text-2xl text-[var(--text-primary)]">
              {data.needsAction.newOrders.length} orders
            </p>
            <Link to="/admin/orders" className="text-[var(--acc-adaptive)] hover:underline inline-block pt-1">
              Confirm in orders ledger &rarr;
            </Link>
          </div>

          <div className="p-4 rounded-xl border border-[var(--border-soft)] bg-[var(--card-subtle)] space-y-2">
            <span className="text-[var(--text-muted)] uppercase tracking-wider block">Low Stock Sizes (&lt; 10 left)</span>
            <p className="font-display font-bold text-2xl text-[var(--acc-adaptive)]">
              {data.needsAction.lowStock.length} variants
            </p>
            <Link to="/admin/inventory" className="text-[var(--acc-adaptive)] hover:underline inline-block pt-1">
              Restock in inventory &rarr;
            </Link>
          </div>

          <div className="p-4 rounded-xl border border-[var(--border-soft)] bg-[var(--card-subtle)] space-y-2">
            <span className="text-[var(--text-muted)] uppercase tracking-wider block">Unanswered Studio Messages</span>
            <p className="font-display font-bold text-2xl text-[var(--text-primary)]">
              {data.needsAction.unreadMessages.length} inquiries
            </p>
            <Link to="/admin/messages" className="text-[var(--acc-adaptive)] hover:underline inline-block pt-1">
              View messages inbox &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Recent Orders Table & Top Pieces */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl border border-[var(--border-soft)] p-6 bg-[var(--card-surface)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)]">
            <h3 className="font-display font-semibold text-2xl text-[var(--text-primary)]">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs uppercase tracking-wider text-[var(--acc-adaptive)] hover:underline">
              View All Orders
            </Link>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="border-b border-[var(--border-soft)] text-[var(--text-muted)] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5">Reference</th>
                  <th className="py-2.5">Customer</th>
                  <th className="py-2.5">Pieces</th>
                  <th className="py-2.5">Total</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {data.recentOrders.map((o: any) => (
                  <tr key={o.id} className="hover:bg-[var(--card-subtle)]/60 transition-colors">
                    <td className="py-3 font-mono font-bold text-[var(--text-primary)]">{o.id}</td>
                    <td className="py-3 text-[var(--text-primary)]">{o.customer.name}</td>
                    <td className="py-3 text-[var(--text-muted)]">{o.items.length} items</td>
                    <td className="py-3 font-medium text-[var(--text-primary)]">{formatNaira(o.total)}</td>
                    <td className="py-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold tracking-wider ${
                        o.status === 'received'
                          ? 'bg-[#2B3BFF]/15 text-[var(--acc-adaptive)]'
                          : o.status === 'delivered'
                          ? 'bg-[var(--text-primary)] text-[var(--page-bg)]'
                          : 'border border-[var(--border-soft)] text-[var(--text-muted)]'
                      }`}>
                        {o.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Link to="/admin/orders/$id" params={{ id: o.id }} className="text-[var(--acc-adaptive)] hover:underline">
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-[var(--border-soft)]">
            {data.recentOrders.map((o: any) => (
              <div key={o.id} className="py-3.5 space-y-2 text-xs font-sans">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[var(--text-primary)]">{o.id}</span>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold tracking-wider ${
                    o.status === 'received'
                      ? 'bg-[#2B3BFF]/15 text-[var(--acc-adaptive)]'
                      : o.status === 'delivered'
                      ? 'bg-[var(--text-primary)] text-[var(--page-bg)]'
                      : 'border border-[var(--border-soft)] text-[var(--text-muted)]'
                  }`}>
                    {o.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span className="text-[var(--text-primary)]">{o.customer.name}</span>
                  <span>{o.items.length} items • <strong className="text-[var(--text-primary)]">{formatNaira(o.total)}</strong></span>
                </div>
                <div className="pt-1 flex justify-end">
                  <Link
                    to="/admin/orders/$id"
                    params={{ id: o.id }}
                    className="min-h-[36px] inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-[var(--acc-adaptive)] font-semibold hover:underline"
                  >
                    Review Order &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Pieces (4 cols) */}
        <div className="lg:col-span-4 rounded-2xl border border-[var(--border-soft)] p-6 bg-[var(--card-surface)] space-y-4">
          <div className="pb-3 border-b border-[var(--border-soft)]">
            <h3 className="font-display font-semibold text-2xl text-[var(--text-primary)]">Top Pieces</h3>
            <span className="text-[11px] text-[var(--text-muted)] font-sans">Fastest moving in Collection 01</span>
          </div>

          <div className="space-y-3">
            {data.topPieces.map((p: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border-soft)] bg-[var(--card-subtle)]">
                <div className="flex items-center gap-3">
                  <Numeral value={idx + 1} size="sm" />
                  <div>
                    <h4 className="font-display font-semibold text-base text-[var(--text-primary)] leading-tight">{p.name}</h4>
                    <span className="text-[10px] text-[var(--text-muted)] font-sans uppercase">{p.colour}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{p.soldCount} claimed</p>
                  <p className="text-[10px] text-[var(--text-muted)]">{formatNaira(p.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

