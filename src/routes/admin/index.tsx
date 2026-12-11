import React, { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { motion, useReducedMotion } from 'motion/react'
import {
  TrendingUp,
  Package,
  ShoppingBag,
  AlertTriangle,
  ArrowRight,
  MessageSquare,
  Boxes,
  ExternalLink,
  Plus,
  Shirt,
} from 'lucide-react'
import { Numeral } from '@/components/Numeral'
import { api, getAdminSession } from '@/api/client'
import { formatNaira } from '@/lib/money'

export const Route = createFileRoute('/admin/')({
  component: AdminOverviewPage,
})

function AdminOverviewPage() {
  const prefersReduced = useReducedMotion()
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d')
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getAdminOverview>> | null>(null)
  const [loading, setLoading] = useState(true)
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null)

  const adminName = getAdminSession()?.user?.name || 'Owner'

  useEffect(() => {
    let isMounted = true
    setLoading(true)
    api
      .getAdminOverview(range)
      .then((res) => {
        if (isMounted) {
          setData(res)
          setLoading(false)
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false)
      })
    return () => {
      isMounted = false
    }
  }, [range])

  if (loading || !data) {
    return (
      <div className="space-y-6 w-full animate-pulse">
        <div className="h-20 rounded-2xl bg-[var(--card-surface)] border border-[var(--border-soft)]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 h-72 rounded-2xl bg-[var(--card-surface)] border border-[var(--border-soft)]" />
          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            <div className="h-[88px] rounded-2xl bg-[var(--card-surface)] border border-[var(--border-soft)]" />
            <div className="h-[88px] rounded-2xl bg-[var(--card-surface)] border border-[var(--border-soft)]" />
            <div className="h-[88px] rounded-2xl bg-[var(--card-surface)] border border-[var(--border-soft)]" />
          </div>
        </div>
      </div>
    )
  }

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
  const hoveredBucket = hoveredDayIdx !== null ? dailyData[hoveredDayIdx] : null
  const maxTopSold = Math.max(...(data.topPieces || []).map((p: any) => Number(p.soldCount || 0)), 1)

  const pluralize = (count: number, singular: string, plural?: string) =>
    `${count} ${count === 1 ? singular : plural || `${singular}s`}`

  return (
    <div className="space-y-6 w-full">
      {/* 1. Greeting, Live Status & Date Range Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[var(--border-soft)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="label-caps text-[var(--acc-adaptive)]">Studio Dashboard</span>
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-mono uppercase tracking-wider text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Hub Connected
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            Welcome back, {adminName.split(' ')[0]}
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-sans">
            Lagos Fulfillment Hub &middot; Operating under ROF RAGE OS v1.0
          </p>
        </div>

        {/* Sliding Segmented Date Switcher */}
        <div className="flex items-center rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] p-1 w-full md:w-auto gap-1">
          {(['today', '7d', '30d'] as const).map((r) => {
            const active = range === r
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`relative flex-1 md:flex-initial min-h-[40px] sm:min-h-[34px] px-4 py-1.5 rounded-lg text-xs uppercase tracking-wider font-sans transition-colors cursor-pointer ${
                  active
                    ? 'text-[#F4F4F0] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'adminDateRangePill'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#2B3BFF] shadow-sm"
                  />
                )}
                <span className="relative z-10">
                  {r === 'today' ? 'Today' : r === '7d' ? '7 Days' : '30 Days'}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Quick Action Strip (1-Click Studio Navigation) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] hover:border-[#2B3BFF] text-xs font-sans font-medium text-[var(--text-primary)] whitespace-nowrap transition-colors"
        >
          <Plus className="h-3.5 w-3.5 text-[var(--acc-adaptive)]" />
          <span>Add New Product</span>
        </Link>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] hover:border-[#2B3BFF] text-xs font-sans font-medium text-[var(--text-primary)] whitespace-nowrap transition-colors"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-[var(--acc-adaptive)]" />
          <span>Process Orders</span>
        </Link>
        <Link
          to="/admin/inventory"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] hover:border-[#2B3BFF] text-xs font-sans font-medium text-[var(--text-primary)] whitespace-nowrap transition-colors"
        >
          <Boxes className="h-3.5 w-3.5 text-[var(--acc-adaptive)]" />
          <span>Restock Sizes</span>
        </Link>
        <Link
          to="/admin/messages"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] hover:border-[#2B3BFF] text-xs font-sans font-medium text-[var(--text-primary)] whitespace-nowrap transition-colors"
        >
          <MessageSquare className="h-3.5 w-3.5 text-[var(--acc-adaptive)]" />
          <span>Concierge Inbox</span>
        </Link>
        <Link
          to="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card-surface)] hover:border-[#2B3BFF] text-xs font-sans font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] whitespace-nowrap transition-colors ml-auto"
        >
          <span>Live Storefront</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>

      {/* 2. Primary KPI Stage */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        {/* Interactive Revenue Card (7 cols) */}
        <div className="lg:col-span-7 p-5 sm:p-8 rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans">
              <span className="label-caps text-[var(--text-muted)]">
                Gross Revenue ({range === 'today' ? 'Today' : range})
              </span>
              {hoveredBucket ? (
                <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 bg-[#2B3BFF] text-[#F4F4F0] text-xs font-mono font-semibold">
                  <span>{hoveredBucket.day}:</span>
                  <span>{formatNaira(hoveredBucket.revenue)}</span>
                  <span className="opacity-80">({pluralize(hoveredBucket.count, 'order')})</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 bg-[#2B3BFF]/15 text-[var(--acc-adaptive)] text-xs font-semibold">
                  <TrendingUp className="h-3.5 w-3.5" /> +28.4% vs last cycle
                </span>
              )}
            </div>

            <div className="mt-4">
              <span className="text-4xl sm:text-6xl xl:text-7xl font-display text-[var(--acc-adaptive)] font-bold tracking-tight">
                {formatNaira(hoveredBucket ? hoveredBucket.revenue : data.revenue)}
              </span>
            </div>

            {/* Interactive Bar Chart */}
            <div className="mt-7 flex items-end gap-2 sm:gap-3 h-24 pt-2 border-b border-[var(--border-soft)]">
              {dailyData.map((d, i) => {
                const heightPct =
                  d.revenue > 0 ? Math.max(16, Math.round((d.revenue / maxSparklineRevenue) * 100)) : 10
                const isHovered = hoveredDayIdx === i
                return (
                  <button
                    key={d.day}
                    type="button"
                    onMouseEnter={() => setHoveredDayIdx(i)}
                    onMouseLeave={() => setHoveredDayIdx(null)}
                    onFocus={() => setHoveredDayIdx(i)}
                    onBlur={() => setHoveredDayIdx(null)}
                    aria-label={`${d.day}: ${formatNaira(d.revenue)} (${pluralize(d.count, 'order')})`}
                    className="flex-1 flex flex-col items-center gap-1.5 group h-full justify-end cursor-pointer focus:outline-none"
                  >
                    <div
                      className={`w-full rounded-t-xl transition-all duration-200 ${
                        isHovered || d.isPeak
                          ? 'bg-[#2B3BFF] shadow-[0_0_20px_rgba(43,59,255,0.35)]'
                          : d.revenue > 0
                          ? 'bg-[var(--text-primary)] opacity-35 group-hover:opacity-75'
                          : 'bg-[var(--border-soft)]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span
                      className={`text-[10px] font-mono pb-1 transition-colors ${
                        isHovered ? 'text-[var(--acc-adaptive)] font-bold' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {d.day}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] font-sans">
            <span>Server recomputed totals (hover bars to inspect daily breakdown)</span>
            <span className="text-[var(--text-primary)] font-medium">Paystack &amp; Bank Transfer</span>
          </div>
        </div>

        {/* Three Secondary KPI Cards (5 cols, balanced responsive grid on tablet too) */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
          <div className="p-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] flex items-center justify-between gap-3 hover:border-[var(--border-strong)] transition-colors">
            <div>
              <span className="label-caps text-[var(--text-muted)]">Orders Placed</span>
              <p className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1 font-bold">
                {data.orderCount}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] font-sans mt-0.5">Across 18 Nigerian states</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-soft)] flex items-center justify-center shrink-0">
              <ShoppingBag className="h-5 w-5 text-[var(--acc-adaptive)]" />
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] flex items-center justify-between gap-3 hover:border-[var(--border-strong)] transition-colors">
            <div>
              <span className="label-caps text-[var(--text-muted)]">Average Basket</span>
              <p className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1 font-bold">
                {formatNaira(data.averageOrderValue)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] font-sans mt-0.5">Per completed order</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-soft)] flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5 text-[var(--acc-adaptive)]" />
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] flex items-center justify-between gap-3 hover:border-[var(--border-strong)] transition-colors">
            <div>
              <span className="label-caps text-[var(--text-muted)]">Garments Sold</span>
              <p className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1 font-bold">
                {data.piecesSold}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] font-sans mt-0.5">320 GSM tees fulfilled</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-soft)] flex items-center justify-center shrink-0">
              <Package className="h-5 w-5 text-[var(--acc-adaptive)]" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* 3. Interactive Urgent Attention Queue */}
      <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card-surface)] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--border-soft)]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[var(--acc-adaptive)]" />
            <h2 className="label-caps text-[var(--acc-adaptive)]">Urgent Attention Queue</h2>
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline">
            Click any card to resolve
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
          <Link
            to="/admin/orders"
            className="group p-4 sm:p-5 rounded-xl border border-[var(--border-soft)] bg-[var(--card-subtle)] hover:border-[#2B3BFF] hover:-translate-y-0.5 transition-all space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)] uppercase tracking-wider font-mono text-[11px]">
                New Orders Awaiting Confirmation
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--acc-adaptive)] group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-primary)]">
              {pluralize(data.needsAction.newOrders.length, 'order')}
            </p>
            <span className="text-[var(--acc-adaptive)] inline-block font-medium">
              Confirm in orders ledger
            </span>
          </Link>

          <Link
            to="/admin/inventory"
            className="group p-4 sm:p-5 rounded-xl border border-[var(--border-soft)] bg-[var(--card-subtle)] hover:border-[#2B3BFF] hover:-translate-y-0.5 transition-all space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)] uppercase tracking-wider font-mono text-[11px]">
                Low Stock Sizes (&lt; 10 Left)
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--acc-adaptive)] group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="font-display font-bold text-2xl sm:text-3xl text-[var(--acc-adaptive)]">
              {pluralize(data.needsAction.lowStock.length, 'variant')}
            </p>
            <span className="text-[var(--acc-adaptive)] inline-block font-medium">
              Restock in inventory
            </span>
          </Link>

          <Link
            to="/admin/messages"
            className="group p-4 sm:p-5 rounded-xl border border-[var(--border-soft)] bg-[var(--card-subtle)] hover:border-[#2B3BFF] hover:-translate-y-0.5 transition-all space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)] uppercase tracking-wider font-mono text-[11px]">
                Unanswered Studio Messages
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--acc-adaptive)] group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-primary)]">
              {pluralize(data.needsAction.unreadMessages.length, 'inquiry', 'inquiries')}
            </p>
            <span className="text-[var(--acc-adaptive)] inline-block font-medium">
              View messages inbox
            </span>
          </Link>
        </div>
      </div>

      {/* 4. Recent Orders Table & Top Pieces */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Recent Orders (8 cols) */}
        <div className="xl:col-span-8 rounded-2xl border border-[var(--border-soft)] p-5 sm:p-6 bg-[var(--card-surface)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)]">
            <h3 className="font-display font-semibold text-xl sm:text-2xl text-[var(--text-primary)]">
              Recent Orders
            </h3>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[var(--acc-adaptive)] hover:underline"
            >
              <span>View All Orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Desktop / Tablet Table */}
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
                    <td className="py-3 text-[var(--text-muted)]">
                      {pluralize(o.items.length, 'item')}
                    </td>
                    <td className="py-3 font-semibold text-[var(--text-primary)]">{formatNaira(o.total)}</td>
                    <td className="py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold tracking-wider ${
                          o.status === 'received'
                            ? 'bg-[#2B3BFF]/15 text-[var(--acc-adaptive)]'
                            : o.status === 'delivered'
                            ? 'bg-[var(--text-primary)] text-[var(--page-bg)]'
                            : 'border border-[var(--border-soft)] text-[var(--text-muted)]'
                        }`}
                      >
                        {o.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        to="/admin/orders/$id"
                        params={{ id: o.id }}
                        className="inline-flex items-center gap-1 text-[var(--acc-adaptive)] font-medium hover:underline"
                      >
                        <span>Review</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Order Cards (< md) */}
          <div className="md:hidden divide-y divide-[var(--border-soft)]">
            {data.recentOrders.map((o: any) => (
              <div key={o.id} className="py-3.5 space-y-2 text-xs font-sans">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[var(--text-primary)]">{o.id}</span>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold tracking-wider ${
                      o.status === 'received'
                        ? 'bg-[#2B3BFF]/15 text-[var(--acc-adaptive)]'
                        : o.status === 'delivered'
                        ? 'bg-[var(--text-primary)] text-[var(--page-bg)]'
                        : 'border border-[var(--border-soft)] text-[var(--text-muted)]'
                    }`}
                  >
                    {o.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span className="text-[var(--text-primary)]">{o.customer.name}</span>
                  <span>
                    {pluralize(o.items.length, 'item')} &bull;{' '}
                    <strong className="text-[var(--text-primary)]">{formatNaira(o.total)}</strong>
                  </span>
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

        {/* Top Pieces With Demand Share Bars (4 cols) */}
        <div className="xl:col-span-4 rounded-2xl border border-[var(--border-soft)] p-5 sm:p-6 bg-[var(--card-surface)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)]">
            <div>
              <h3 className="font-display font-semibold text-xl sm:text-2xl text-[var(--text-primary)]">
                Top Pieces
              </h3>
              <span className="text-[11px] text-[var(--text-muted)] font-sans">
                Fastest moving in Collection 01
              </span>
            </div>
            <Link
              to="/admin/products"
              aria-label="Manage products"
              className="h-9 w-9 rounded-xl bg-[var(--card-subtle)] border border-[var(--border-soft)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--acc-adaptive)]"
            >
              <Shirt className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {data.topPieces.map((p: any, idx: number) => {
              const barWidth = Math.max(12, Math.round((Number(p.soldCount || 0) / maxTopSold) * 100))
              return (
                <Link
                  key={p.id || idx}
                  to="/admin/products"
                  className="block p-3.5 rounded-xl border border-[var(--border-soft)] bg-[var(--card-subtle)] hover:border-[#2B3BFF] transition-colors space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <Numeral value={idx + 1} size="sm" />
                      <div className="min-w-0">
                        <h4 className="font-display font-semibold text-sm sm:text-base text-[var(--text-primary)] leading-tight truncate">
                          {p.name}
                        </h4>
                        <span className="text-[10px] text-[var(--text-muted)] font-mono uppercase">
                          {p.colour}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {p.soldCount} claimed
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)] font-mono">
                        {formatNaira(p.price)}
                      </p>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--border-soft)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2B3BFF] transition-all duration-500"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
