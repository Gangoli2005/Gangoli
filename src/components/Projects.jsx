import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ecommerceDashboardDataset, projects, socialLinks } from '../data/portfolioData'

const CHART_COLORS = [
  '#3898ff',
  '#22d3ee',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#fb923c',
  '#10b981',
  '#facc15',
  '#f87171',
  '#34d399',
]

function formatINR(value) {
  return `₹ ${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`
}

function formatCompact(value) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function GitHubIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  )
}

function ExternalLinkIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}

function PowerBIIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <rect x="3" y="13" width="4" height="8" rx="1" />
      <rect x="10" y="8" width="4" height="13" rx="1" />
      <rect x="17" y="3" width="4" height="18" rx="1" />
    </svg>
  )
}

/**
 * Aggregates the 1,200-order dataset according to active Power BI cross-filters.
 */
function aggregateEcommerceOrders(dataset, filters) {
  const { cities, zones, categories, weathers, payments, slaStatuses, orders } = dataset

  const activeCities = new Set()
  const profitByCat = new Map()
  const revenueByCat = new Map()
  const unitPriceByCat = new Map()
  const discountByCat = new Map()
  const profitByCity = new Map()
  const countByCity = new Map()
  const countByRating = new Map()
  const countBySla = new Map()
  const countByHour = new Map()
  const countByPayment = new Map()
  const countByZone = new Map()
  const countByWeather = new Map()

  let totalOrders = 0
  let totalRevenue = 0
  let totalProfit = 0

  const addTo = (map, key, amount) => {
    map.set(key, (map.get(key) || 0) + amount)
  }

  for (const row of orders) {
    const [
      orderHour,
      cityIdx,
      zoneIdx,
      catIdx,
      unitPrice,
      discountPct,
      weatherIdx,
      paymentIdx,
      slaIdx,
      rating,
      netRev,
      grossProfit,
    ] = row

    const city = cities[cityIdx]
    const zone = zones[zoneIdx]
    const category = categories[catIdx]
    const weather = weathers[weatherIdx]
    const payment = payments[paymentIdx]
    const sla = slaStatuses[slaIdx]
    const ratingLabel = rating === 0 ? '(Blank)' : String(rating)

    if (filters.city && city !== filters.city) continue
    if (filters.category && category !== filters.category) continue
    if (filters.weather && weather !== filters.weather) continue
    if (filters.payment && payment !== filters.payment) continue
    if (filters.sla && sla !== filters.sla) continue
    if (filters.rating && ratingLabel !== filters.rating) continue
    if (filters.zone && zone !== filters.zone) continue

    totalOrders += 1
    totalRevenue += netRev
    totalProfit += grossProfit
    activeCities.add(city)

    addTo(profitByCat, category, grossProfit)
    addTo(revenueByCat, category, netRev)
    addTo(unitPriceByCat, category, unitPrice)
    addTo(discountByCat, category, discountPct * 100)
    addTo(profitByCity, city, grossProfit)
    addTo(countByCity, city, 1)
    addTo(countByRating, ratingLabel, 1)
    addTo(countBySla, sla, 1)
    addTo(countByHour, orderHour, 1)
    addTo(countByPayment, payment, 1)
    addTo(countByZone, zone, 1)
    addTo(countByWeather, weather, 1)
  }

  const toSorted = (map) =>
    Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)

  const hourlySeries = Array.from({ length: 18 }, (_, i) => {
    const hour = i + 6
    return { hour, label: `${String(hour).padStart(2, '0')}:00`, value: countByHour.get(hour) || 0 }
  })

  return {
    kpis: {
      totalOrders,
      totalCities: activeCities.size,
      totalRevenue,
      totalProfit,
    },
    profitByCat: toSorted(profitByCat),
    revenueByCat: toSorted(revenueByCat),
    unitPriceByCat: toSorted(unitPriceByCat),
    discountByCat: toSorted(discountByCat),
    profitByCity: toSorted(profitByCity),
    countByCity: toSorted(countByCity),
    countByRating: toSorted(countByRating),
    countBySla: toSorted(countBySla),
    countByPayment: toSorted(countByPayment),
    countByZone: toSorted(countByZone),
    countByWeather: toSorted(countByWeather),
    hourlySeries,
  }
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="rounded-lg bg-[#191919] border border-white/10 p-3.5 flex flex-col justify-between min-h-[210px]">
      <div className="mb-2">
        <h4 className="text-xs font-bold text-white leading-tight">{title}</h4>
        <p className="text-[11px] text-white/50">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}

function VerticalBarChart({ title, subtitle, items, formatValue = formatCompact, activeKey, onSelect }) {
  const maxVal = Math.max(...items.map((d) => d.value), 1)

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="flex items-end gap-2 h-36 pt-4">
        {items.map((item) => {
          const heightPct = Math.max((item.value / maxVal) * 100, item.value > 0 ? 6 : 0)
          const isSelected = activeKey === item.label
          const isDimmed = activeKey && !isSelected

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelect(item.label)}
              title={`${item.label}: ${formatValue(item.value)}`}
              className={`flex-1 flex flex-col items-center justify-end h-full group cursor-pointer transition-opacity ${
                isDimmed ? 'opacity-35 hover:opacity-75' : 'opacity-100'
              }`}
            >
              <span className="text-[10px] font-semibold text-white/70 group-hover:text-white mb-1 whitespace-nowrap">
                {formatCompact(item.value)}
              </span>
              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className={`w-full max-w-[28px] rounded-t transition-all duration-300 ${
                    isSelected
                      ? 'bg-[#ff2a2a] shadow-[0_0_12px_rgba(255,42,42,0.45)]'
                      : 'bg-[#3898ff] group-hover:bg-[#60adff]'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span className="text-[9px] text-white/60 mt-1.5 leading-tight text-center line-clamp-2 w-full">
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </ChartCard>
  )
}

function HorizontalBarChart({ title, subtitle, items, formatValue = formatCompact, activeKey, onSelect }) {
  const maxVal = Math.max(...items.map((d) => d.value), 1)

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="flex flex-col justify-center gap-2 my-auto py-1">
        {items.map((item) => {
          const widthPct = Math.max((item.value / maxVal) * 100, item.value > 0 ? 4 : 0)
          const isSelected = activeKey === item.label
          const isDimmed = activeKey && !isSelected

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelect(item.label)}
              title={`${item.label}: ${formatValue(item.value)}`}
              className={`flex items-center gap-2 text-left group cursor-pointer transition-opacity ${
                isDimmed ? 'opacity-35 hover:opacity-75' : 'opacity-100'
              }`}
            >
              <span className="w-20 shrink-0 text-[10px] text-white/70 truncate group-hover:text-white">
                {item.label}
              </span>
              <div className="flex-1 h-3.5 bg-white/5 rounded overflow-hidden">
                <div
                  className={`h-full rounded transition-all duration-300 ${
                    isSelected ? 'bg-[#ff2a2a]' : 'bg-[#3898ff] group-hover:bg-[#60adff]'
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
              <span className="w-10 shrink-0 text-right text-[10px] font-semibold text-white/75">
                {formatCompact(item.value)}
              </span>
            </button>
          )
        })}
      </div>
    </ChartCard>
  )
}

function buildArcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
  const toXY = (angle, radius) => ({
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  })

  const startOuter = toXY(startAngle, rOuter)
  const endOuter = toXY(endAngle, rOuter)
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0

  if (rInner <= 0) {
    return [
      `M ${cx} ${cy}`,
      `L ${startOuter.x} ${startOuter.y}`,
      `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}`,
      'Z',
    ].join(' ')
  }

  const startInner = toXY(endAngle, rInner)
  const endInner = toXY(startAngle, rInner)
  return [
    `M ${startOuter.x} ${startOuter.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}`,
    `L ${startInner.x} ${startInner.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${endInner.x} ${endInner.y}`,
    'Z',
  ].join(' ')
}

function PieOrDonutChart({
  title,
  subtitle,
  items,
  formatValue = formatCompact,
  innerRadius = 0,
  centerLabel = '',
  activeKey,
  onSelect,
  maxLegend = 6,
}) {
  const [hovered, setHovered] = useState(null)
  const total = items.reduce((sum, d) => sum + d.value, 0)
  const cx = 60
  const cy = 60
  const rOuter = 52

  const slices = useMemo(() => {
    if (total <= 0) return []
    let angle = -Math.PI / 2
    return items.map((item, idx) => {
      const share = item.value / total
      const sweep = share * Math.PI * 2
      const start = angle
      const end = angle + sweep
      angle = end
      return {
        ...item,
        share,
        start,
        end,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      }
    })
  }, [items, total])

  const activeDisplay = hovered || slices.find((s) => s.label === activeKey)

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="flex items-center gap-3 my-auto">
        <svg viewBox="0 0 120 120" className="w-28 h-28 shrink-0">
          {slices.length === 1 ? (
            <circle
              cx={cx}
              cy={cy}
              r={innerRadius > 0 ? (rOuter + innerRadius) / 2 : rOuter}
              fill={innerRadius > 0 ? 'none' : slices[0].color}
              stroke={innerRadius > 0 ? slices[0].color : 'none'}
              strokeWidth={innerRadius > 0 ? rOuter - innerRadius : 0}
              className="cursor-pointer"
              onClick={() => onSelect(slices[0].label)}
              onMouseEnter={() => setHovered(slices[0])}
              onMouseLeave={() => setHovered(null)}
            />
          ) : (
            slices.map((slice) => {
              const isSelected = activeKey === slice.label
              const isDimmed = activeKey && !isSelected
              return (
                <path
                  key={slice.label}
                  d={buildArcPath(cx, cy, rOuter, innerRadius, slice.start, slice.end)}
                  fill={isSelected ? '#ff2a2a' : slice.color}
                  stroke="#191919"
                  strokeWidth={1.2}
                  opacity={isDimmed ? 0.35 : 1}
                  className="cursor-pointer transition-opacity duration-200 hover:opacity-90"
                  onClick={() => onSelect(slice.label)}
                  onMouseEnter={() => setHovered(slice)}
                  onMouseLeave={() => setHovered(null)}
                />
              )
            })
          )}
          {innerRadius > 0 && (
            <text x={cx} y={cy + 4} textAnchor="middle" className="fill-white text-[13px] font-black">
              {activeDisplay ? formatCompact(activeDisplay.value) : centerLabel}
            </text>
          )}
        </svg>

        <div className="flex-1 min-w-0 space-y-1 max-h-32 overflow-y-auto pr-1">
          {slices.slice(0, maxLegend).map((slice) => {
            const isSelected = activeKey === slice.label
            const isDimmed = activeKey && !isSelected
            return (
              <button
                key={slice.label}
                type="button"
                onClick={() => onSelect(slice.label)}
                onMouseEnter={() => setHovered(slice)}
                onMouseLeave={() => setHovered(null)}
                title={`${slice.label}: ${formatValue(slice.value)} (${(slice.share * 100).toFixed(1)}%)`}
                className={`w-full flex items-center justify-between gap-1.5 text-left text-[10px] cursor-pointer transition-opacity ${
                  isDimmed ? 'opacity-40 hover:opacity-80' : 'opacity-100'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: isSelected ? '#ff2a2a' : slice.color }}
                  />
                  <span className="text-white/80 truncate">{slice.label}</span>
                </span>
                <span className="text-white/55 font-semibold shrink-0">
                  {(slice.share * 100).toFixed(1)}%
                </span>
              </button>
            )
          })}
          {slices.length > maxLegend && (
            <p className="text-[9px] text-white/40 pl-3.5">+{slices.length - maxLegend} more zones (hover chart)</p>
          )}
        </div>
      </div>
      {activeDisplay && (
        <div className="mt-1.5 pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px] text-white/75">
          <span className="truncate font-semibold">{activeDisplay.label}</span>
          <span className="shrink-0 font-bold text-[#3898ff]">
            {formatValue(activeDisplay.value)} ({(activeDisplay.share * 100).toFixed(1)}%)
          </span>
        </div>
      )}
    </ChartCard>
  )
}

function HourlyLineChart({ title, subtitle, points }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const width = 300
  const height = 115
  const padX = 16
  const padY = 14
  const maxVal = Math.max(...points.map((p) => p.value), 1)
  const minVal = Math.min(...points.map((p) => p.value), 0)
  const span = Math.max(maxVal - minVal, 1)

  const coords = points.map((p, idx) => {
    const x = padX + (idx / Math.max(points.length - 1, 1)) * (width - padX * 2)
    const y = height - padY - ((p.value - minVal) / span) * (height - padY * 2)
    return { ...p, x, y }
  })

  const linePath = coords.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${height - padY} Z`
  const activePt = hoveredIdx !== null ? coords[hoveredIdx] : null

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="my-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32 overflow-visible">
          <defs>
            <linearGradient id="hourlyAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3898ff" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#3898ff" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#hourlyAreaGrad)" />
          <path d={linePath} fill="none" stroke="#3898ff" strokeWidth="2.2" strokeLinejoin="round" />
          {coords.map((pt, idx) => (
            <g
              key={pt.hour}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle cx={pt.x} cy={pt.y} r={8} fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={hoveredIdx === idx ? 4 : 2.2}
                fill={hoveredIdx === idx ? '#ff2a2a' : '#3898ff'}
              />
            </g>
          ))}
        </svg>
        <div className="flex items-center justify-between text-[10px] text-white/50 px-1">
          <span>06:00</span>
          <span className="text-white/80 font-semibold">
            {activePt ? `${activePt.label}: ${activePt.value} orders` : 'Hover points for hourly orders'}
          </span>
          <span>23:00</span>
        </div>
      </div>
    </ChartCard>
  )
}

function ScreenshotModal({ pages, activeIndex, onSelect, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onSelect((activeIndex + 1) % pages.length)
      if (e.key === 'ArrowLeft') onSelect((activeIndex - 1 + pages.length) % pages.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, onClose, onSelect, pages.length])

  const page = pages[activeIndex]

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl rounded-2xl bg-[#111111] border border-white/15 overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10">
          <div>
            <h3 className="text-sm md:text-base font-black text-white">{page.title}</h3>
            <p className="text-xs text-white/55">{page.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            {pages.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect(idx)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  idx === activeIndex
                    ? 'bg-[#ff2a2a] text-white'
                    : 'bg-white/10 text-white/75 hover:bg-white/20'
                }`}
              >
                {p.buttonLabel}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Power BI report preview"
              className="ml-2 px-3 py-1.5 rounded-full text-xs font-bold bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              ✕ Close
            </button>
          </div>
        </div>
        <div className="bg-black p-3 md:p-5">
          <img
            src={page.image}
            alt={page.title}
            className="w-full h-auto max-h-[76vh] object-contain mx-auto rounded-lg"
          />
        </div>
      </div>
    </div>,
    document.body,
  )
}

function LivePowerBIDashboard({
  pages,
  activePageIdx,
  onSelectPage,
  viewMode,
  onChangeViewMode,
  onOpenModal,
}) {
  const [filters, setFilters] = useState({
    city: '',
    category: '',
    weather: '',
    payment: '',
    sla: '',
    rating: '',
    zone: '',
  })

  const toggleFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? '' : value,
    }))
  }

  const clearFilters = () =>
    setFilters({ city: '', category: '', weather: '', payment: '', sla: '', rating: '', zone: '' })

  const hasActiveFilter = Object.values(filters).some(Boolean)

  const summary = useMemo(
    () => aggregateEcommerceOrders(ecommerceDashboardDataset, filters),
    [filters],
  )

  const activePage = pages[activePageIdx]

  return (
    <div className="mt-6 rounded-xl border border-white/15 bg-[#0d0d0d] overflow-hidden shadow-2xl">
      {/* Power BI Top Header & Controls */}
      <div className="px-4 py-3 bg-[#151515] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-amber-400/15 text-amber-400">
            <PowerBIIcon className="w-4 h-4" />
          </span>
          <div>
            <p className="text-xs font-black tracking-wide text-white uppercase">
              ECOMMERCE ORDERS REPORT · {activePage.title}
            </p>
            <p className="text-[11px] text-white/50">
              Click any bar, slice, or filter below to cross-filter all visuals live
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Slicers */}
          {viewMode === 'live' && (
            <>
              <select
                aria-label="Filter by City"
                value={filters.city}
                onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
                className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
              >
                <option value="">All Cities</option>
                {ecommerceDashboardDataset.cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by Category"
                value={filters.category}
                onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
                className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
              >
                <option value="">All Categories</option>
                {ecommerceDashboardDataset.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-2.5 py-1 rounded-lg bg-[#ff2a2a]/20 border border-[#ff2a2a]/40 text-[11px] font-bold text-[#ff6b6b] hover:bg-[#ff2a2a]/30 cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </>
          )}

          {/* Live Interactive vs Original PBIX Screenshot Mode Switch */}
          <div className="inline-flex rounded-lg bg-black/50 p-0.5 border border-white/10">
            <button
              type="button"
              onClick={() => onChangeViewMode('live')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                viewMode === 'live' ? 'bg-[#ff2a2a] text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              Live Dashboard
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('screenshot')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                viewMode === 'screenshot' ? 'bg-[#ff2a2a] text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              PBIX Screenshot
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenModal}
            title="Open full-screen Power BI report view"
            className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-bold text-white/85 hover:bg-white/20 cursor-pointer"
          >
            ⤢ Expand
          </button>
        </div>
      </div>

      {/* Dashboard Body */}
      {viewMode === 'screenshot' ? (
        <div className="p-4 bg-[#111111]">
          <button
            type="button"
            onClick={onOpenModal}
            className="w-full block rounded-lg overflow-hidden border border-white/10 hover:border-[#ff2a2a]/50 transition-colors cursor-zoom-in"
          >
            <img
              src={activePage.image}
              alt={activePage.title}
              className="w-full h-auto object-contain bg-black"
            />
          </button>
        </div>
      ) : (
        <div className="p-3.5 md:p-4 space-y-3.5">
          {/* Executive KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'TOTAL ORDERS / CUSTOMERS', value: summary.kpis.totalOrders.toLocaleString('en-IN') },
              { label: 'TOTAL CITIES', value: String(summary.kpis.totalCities) },
              { label: 'TOTAL REVENUE', value: formatINR(summary.kpis.totalRevenue) },
              { label: 'TOTAL PROFIT', value: formatINR(summary.kpis.totalProfit) },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-lg bg-[#191919] border border-white/10 px-3.5 py-3 text-center"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                  {kpi.label}
                </p>
                <p className="text-base md:text-xl font-black text-white mt-1 tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          {/* Page 1 vs Page 2 Visuals Grid */}
          {activePageIdx === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <VerticalBarChart
                title="Total Profit"
                subtitle="by Product_Category"
                items={summary.profitByCat}
                formatValue={formatINR}
                activeKey={filters.category}
                onSelect={(val) => toggleFilter('category', val)}
              />
              <VerticalBarChart
                title="Total Revenue"
                subtitle="by Product_Category"
                items={summary.revenueByCat}
                formatValue={formatINR}
                activeKey={filters.category}
                onSelect={(val) => toggleFilter('category', val)}
              />
              <PieOrDonutChart
                title="Total Customers"
                subtitle="by Customer_Rating"
                items={summary.countByRating}
                formatValue={(v) => `${v} orders`}
                innerRadius={28}
                centerLabel={formatCompact(summary.kpis.totalOrders)}
                activeKey={filters.rating}
                onSelect={(val) => toggleFilter('rating', val)}
              />
              <PieOrDonutChart
                title="Total Unit Price"
                subtitle="by Product_Category"
                items={summary.unitPriceByCat}
                formatValue={formatINR}
                activeKey={filters.category}
                onSelect={(val) => toggleFilter('category', val)}
              />
              <VerticalBarChart
                title="Total Profit"
                subtitle="by City"
                items={summary.profitByCity}
                formatValue={formatINR}
                activeKey={filters.city}
                onSelect={(val) => toggleFilter('city', val)}
              />
              <HorizontalBarChart
                title="No of Customers"
                subtitle="by City"
                items={summary.countByCity}
                formatValue={(v) => `${v} orders`}
                activeKey={filters.city}
                onSelect={(val) => toggleFilter('city', val)}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <PieOrDonutChart
                title="Discount Percentage"
                subtitle="by Product_Category"
                items={summary.discountByCat}
                formatValue={(v) => `${v.toFixed(1)}% pts`}
                activeKey={filters.category}
                onSelect={(val) => toggleFilter('category', val)}
              />
              <HorizontalBarChart
                title="No of Orders"
                subtitle="by Delivery Status"
                items={summary.countBySla}
                formatValue={(v) => `${v} orders`}
                activeKey={filters.sla}
                onSelect={(val) => toggleFilter('sla', val)}
              />
              <HourlyLineChart
                title="No of Orders"
                subtitle="by Order_Hour (06:00–23:00)"
                points={summary.hourlySeries}
              />
              <VerticalBarChart
                title="Total Orders"
                subtitle="by Payment_Mode"
                items={summary.countByPayment}
                formatValue={(v) => `${v} orders`}
                activeKey={filters.payment}
                onSelect={(val) => toggleFilter('payment', val)}
              />
              <PieOrDonutChart
                title="Total Customers"
                subtitle="by Dark_Store_Zone"
                items={summary.countByZone}
                formatValue={(v) => `${v} orders`}
                activeKey={filters.zone}
                onSelect={(val) => toggleFilter('zone', val)}
                maxLegend={7}
              />
              <HorizontalBarChart
                title="No of Orders"
                subtitle="by Weather_Condition"
                items={summary.countByWeather}
                formatValue={(v) => `${v} orders`}
                activeKey={filters.weather}
                onSelect={(val) => toggleFilter('weather', val)}
              />
            </div>
          )}
        </div>
      )}

      {/* Power BI Bottom Report Page Tabs */}
      <div className="px-4 py-2 bg-[#151515] border-t border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {pages.map((page, idx) => (
            <button
              key={page.id}
              type="button"
              onClick={() => onSelectPage(idx)}
              className={`px-3 py-1 rounded text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                idx === activePageIdx
                  ? 'bg-[#2a2a2a] text-white border-b-2 border-[#ff2a2a]'
                  : 'text-white/50 hover:text-white/85 hover:bg-white/5'
              }`}
            >
              {`REPORT ${idx + 1}`}
            </button>
          ))}
        </div>
        <span className="text-[10px] text-white/45 hidden sm:inline">
          1,200 Orders · 24 Dark Stores · Jan–Oct 2026
        </span>
      </div>
    </div>
  )
}

function ProjectCard({ project, aosDelay }) {
  const [activePageIdx, setActivePageIdx] = useState(0)
  const [viewMode, setViewMode] = useState('live')
  const [modalOpen, setModalOpen] = useState(false)
  const dashboardRef = useRef(null)

  const powerbiPages = project.powerbiPages || []
  const hasPowerBIPages = powerbiPages.length > 0
  const isFlagship = project.isFlagship
  const borderGradientClass = isFlagship
    ? 'bg-gradient-to-r from-red-500/50 via-white/10 to-red-500/30 hover:from-red-500/80 hover:via-white/20 hover:to-red-500/60 shadow-[0_0_30px_rgba(255,42,42,0.15)]'
    : 'bg-white/10 hover:bg-white/20'

  const handleSelectPageButton = (idx) => {
    setActivePageIdx(idx)
    if (dashboardRef.current) {
      dashboardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }

  return (
    <div
      data-aos="fade-up"
      data-aos-delay={aosDelay}
      className={`p-[1px] rounded-2xl transition-all duration-300 ${borderGradientClass}`}
    >
      <div className="rounded-2xl p-6 md:p-8 backdrop-blur-md bg-[#0f0f0f]/90 flex flex-col justify-between h-full">
        <div>
          {/* Optional Badge */}
          {project.badge && (
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-red-600/10 text-[#ff2a2a] border border-red-500/20 mb-4 w-fit">
              {project.badge}
            </span>
          )}

          {/* Header Row: Big Number & Title */}
          <div className="flex items-baseline gap-4 mb-3">
            <span className="text-4xl md:text-5xl font-black text-white/10 font-serif italic select-none shrink-0">
              {project.number}
            </span>
            <h3 className="text-2xl md:text-3xl font-black text-white leading-tight">
              {project.title}
            </h3>
          </div>

          {/* Description */}
          <p className="text-white/60 text-sm md:text-base leading-relaxed my-4">
            {project.description}
          </p>

          {/* Tech Tag Pills */}
          <div className="flex flex-wrap gap-2 my-4">
            {project.techTags.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full text-xs font-bold bg-white/5 border border-white/10 text-white/80 hover:text-white hover:bg-red-600/20 hover:border-red-500/40 transition-colors"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons: GitHub + Power BI Pages beside it */}
        <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-white/10">
          {project.links?.github && (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-200"
            >
              <GitHubIcon className="w-4 h-4 fill-current" />
              <span>GitHub</span>
            </a>
          )}

          {/* Power BI Page buttons right beside GitHub */}
          {powerbiPages.map((page, idx) => {
            const isActive = activePageIdx === idx
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => handleSelectPageButton(idx)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs md:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#ff2a2a] text-white shadow-md shadow-red-500/25'
                    : 'bg-amber-400/10 border border-amber-400/30 text-amber-300 hover:bg-amber-400/20'
                }`}
              >
                <PowerBIIcon className="w-4 h-4" />
                <span>{page.buttonLabel}</span>
              </button>
            )
          })}

          {project.links?.demo && project.links.demo.trim() !== '' ? (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold bg-[#ff2a2a] text-white hover:bg-red-600 transition-all duration-200 shadow-md shadow-red-500/20"
            >
              <span>Live Demo</span>
              <ExternalLinkIcon className="w-4 h-4 stroke-current fill-none" />
            </a>
          ) : (
            !hasPowerBIPages && (
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold bg-white/5 border border-white/10 text-white/40 cursor-not-allowed select-none"
              >
                <span>Demo Coming Soon</span>
              </button>
            )
          )}
        </div>

        {/* Embedded Live Power BI Dashboard inside the project card */}
        {project.hasLivePowerBI && hasPowerBIPages && (
          <div ref={dashboardRef}>
            <LivePowerBIDashboard
              pages={powerbiPages}
              activePageIdx={activePageIdx}
              onSelectPage={setActivePageIdx}
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              onOpenModal={() => setModalOpen(true)}
            />
          </div>
        )}
      </div>

      {modalOpen && hasPowerBIPages && (
        <ScreenshotModal
          pages={powerbiPages}
          activeIndex={activePageIdx}
          onSelect={setActivePageIdx}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}

export default function Projects() {
  return (
    <section
      id="projects"
      className="bg-[#0a0a0a] bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:80px_80px] pt-24 pb-32 px-6 md:px-12 relative overflow-hidden"
    >
      {/* Section Header */}
      <div data-aos="fade-up" className="text-center max-w-3xl mx-auto mb-16 relative z-10">
        <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest bg-red-600/10 text-[#ff2a2a] border border-red-500/20 mb-4">
          Featured Projects
        </span>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight mb-4">
          Work that speaks for itself
        </h2>
        <p className="text-white/60 text-sm md:text-base max-w-2xl mx-auto">
          A showcase of real-world data analytics solutions, interactive dashboards, and business insights.
        </p>
      </div>

      {/* Project Cards Stack */}
      <div className="flex flex-col gap-6 md:gap-8 max-w-6xl mx-auto mb-16 relative z-10">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.id || project.number}
            project={project}
            aosDelay={(index + 1) * 100}
          />
        ))}
      </div>

      {/* Explore All Repositories CTA */}
      {socialLinks.github && (
        <div className="text-center relative z-10" data-aos="fade-up">
          <a
            href={socialLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white text-black font-black text-sm uppercase tracking-wider hover:bg-[#ff2a2a] hover:text-white transition-all duration-300 shadow-xl active:scale-95 group"
          >
            <GitHubIcon className="w-5 h-5 fill-current" />
            <span>Explore All My Repositories</span>
            <svg
              className="w-4 h-4 stroke-current fill-none group-hover:translate-x-1 transition-transform"
              strokeWidth={2.5}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </a>
        </div>
      )}
    </section>
  )
}
