import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  employeeDashboardDataset,
  indiaSalesDashboardDataset,
  projects,
  restaurantDashboardDataset,
  socialLinks,
} from '../data/portfolioData'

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

const RATING_COLORS = {
  Excellent: '#10b981',
  Good: '#3898ff',
  Average: '#facc15',
  Poor: '#f87171',
}

function formatINR(value, decimals = 2) {
  return `₹ ${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)}`
}

function formatCompact(value) {
  if (Math.abs(value) >= 10000000) return `${(value / 10000000).toFixed(2)}Cr`
  if (Math.abs(value) >= 1000000) return `${(value / 1000000).toFixed(2)}M`
  if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(1)}K`
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function computeMedian(values) {
  if (!values.length) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

function getExpBand(exp) {
  if (exp <= 3) return '0–3 yrs'
  if (exp <= 7) return '4–7 yrs'
  if (exp <= 11) return '8–11 yrs'
  return '12–15 yrs'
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

function aggregateEmployees(dataset, filters) {
  const { departments, cities, educations, ratings, weekdays, records } = dataset

  const salaryByDept = new Map()
  const countByDept = new Map()
  const salCountByDept = new Map()
  const salaryByCity = new Map()
  const countByCity = new Map()
  const countByEdu = new Map()
  const countByRating = new Map()
  const salaryByRating = new Map()
  const salCountByRating = new Map()
  const countByExpBand = new Map()
  const countByYear = new Map()
  const countByWeekday = new Map()
  const deptRatingMap = new Map()
  const eduCityMap = new Map()

  const validSalaries = []
  const validAges = []
  const filteredRows = []
  let totalSalary = 0
  let totalExp = 0
  let cleaningFlags = 0

  const addTo = (map, key, val) => map.set(key, (map.get(key) || 0) + val)

  for (const row of records) {
    const [empId, name, deptIdx, cityIdx, eduIdx, ratingIdx, exp, age, salary, joinDate, joinYear, wdIdx] = row
    const dept = departments[deptIdx]
    const city = cities[cityIdx]
    const edu = educations[eduIdx]
    const rating = ratings[ratingIdx]
    const expBand = getExpBand(exp)
    const weekday = weekdays[wdIdx]

    if (filters.department && dept !== filters.department) continue
    if (filters.city && city !== filters.city) continue
    if (filters.education && edu !== filters.education) continue
    if (filters.rating && rating !== filters.rating) continue
    if (filters.expBand && expBand !== filters.expBand) continue
    if (filters.year && String(joinYear) !== String(filters.year)) continue

    filteredRows.push({
      empId,
      name,
      dept,
      city,
      edu,
      rating,
      exp,
      age,
      salary,
      joinDate,
      joinYear,
      weekday,
    })

    totalExp += exp
    addTo(countByDept, dept, 1)
    addTo(countByCity, city, 1)
    addTo(countByEdu, edu, 1)
    addTo(countByRating, rating, 1)
    addTo(countByExpBand, expBand, 1)
    addTo(countByYear, joinYear, 1)
    addTo(countByWeekday, weekday, 1)

    if (salary !== null) {
      totalSalary += salary
      validSalaries.push(salary)
      addTo(salaryByDept, dept, salary)
      addTo(salCountByDept, dept, 1)
      addTo(salaryByCity, city, salary)
      addTo(salaryByRating, rating, salary)
      addTo(salCountByRating, rating, 1)
    }

    if (age !== null && age >= 18 && age <= 80) {
      validAges.push(age)
    }

    if (salary === null || age === null || age < 18 || age > 80 || salary > 1000000) {
      cleaningFlags += 1
    }

    if (!deptRatingMap.has(dept)) {
      deptRatingMap.set(dept, { label: dept, Excellent: 0, Good: 0, Average: 0, Poor: 0, total: 0 })
    }
    const dr = deptRatingMap.get(dept)
    dr[rating] += 1
    dr.total += 1

    if (!eduCityMap.has(city)) {
      eduCityMap.set(city, { label: city, Bachelors: 0, Masters: 0, Diploma: 0, total: 0 })
    }
    const ec = eduCityMap.get(city)
    ec[edu] += 1
    ec.total += 1
  }

  const toSorted = (map) =>
    Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)

  const avgSalaryByDept = Array.from(countByDept.keys())
    .map((dept) => {
      const cnt = salCountByDept.get(dept) || 0
      return { label: dept, value: cnt > 0 ? (salaryByDept.get(dept) || 0) / cnt : 0 }
    })
    .sort((a, b) => b.value - a.value)

  const avgSalaryByRating = Array.from(countByRating.keys())
    .map((rat) => {
      const cnt = salCountByRating.get(rat) || 0
      return { label: rat, value: cnt > 0 ? (salaryByRating.get(rat) || 0) / cnt : 0 }
    })
    .sort((a, b) => b.value - a.value)

  const expBandsOrder = ['0–3 yrs', '4–7 yrs', '8–11 yrs', '12–15 yrs']
  const countByExpBandOrdered = expBandsOrder.map((band) => ({
    label: band,
    value: countByExpBand.get(band) || 0,
  }))

  const years = Array.from({ length: 11 }, (_, i) => 2015 + i)
  const yearlySeries = years.map((yr) => ({
    key: String(yr),
    label: String(yr),
    value: countByYear.get(yr) || 0,
  }))

  const peakYearObj = yearlySeries.reduce(
    (best, cur) => (cur.value > best.value ? cur : best),
    { label: '—', value: 0 },
  )

  const weekdaySeries = weekdays.map((wd) => ({
    label: wd,
    value: countByWeekday.get(wd) || 0,
  }))

  const headCount = filteredRows.length
  const avgSalary = validSalaries.length > 0 ? totalSalary / validSalaries.length : 0
  const medianSalary = computeMedian(validSalaries)
  const avgExp = headCount > 0 ? totalExp / headCount : 0
  const avgAge = validAges.length > 0 ? validAges.reduce((s, a) => s + a, 0) / validAges.length : 0

  return {
    kpis: {
      headCount,
      totalSalary,
      avgSalary,
      medianSalary,
      avgExp,
      avgAge,
      cleaningFlags,
      excellentCount: countByRating.get('Excellent') || 0,
      goodAvgCount: (countByRating.get('Good') || 0) + (countByRating.get('Average') || 0),
      poorCount: countByRating.get('Poor') || 0,
      peakYear: peakYearObj,
    },
    salaryByDept: toSorted(salaryByDept),
    countByDept: toSorted(countByDept),
    avgSalaryByDept,
    salaryByCity: toSorted(salaryByCity),
    countByCity: toSorted(countByCity),
    countByEdu: toSorted(countByEdu),
    countByRating: toSorted(countByRating),
    salaryByRating: toSorted(salaryByRating),
    avgSalaryByRating,
    countByExpBand: countByExpBandOrdered,
    yearlySeries,
    weekdaySeries,
    deptRatingRows: Array.from(deptRatingMap.values()).sort((a, b) => b.total - a.total),
    eduCityRows: Array.from(eduCityMap.values()).sort((a, b) => b.total - a.total),
    filteredRows: filteredRows.sort((a, b) => (b.salary || 0) - (a.salary || 0)),
  }
}

function aggregateRestaurantOrders(dataset, filters) {
  const { cities, categories, foodItems, channels, statuses, customerTypes, orders } = dataset

  const revByCity = new Map()
  const countByCity = new Map()
  const packByCity = new Map()
  const delivSumByCity = new Map()
  const delivCntByCity = new Map()

  const revByCat = new Map()
  const countByCat = new Map()
  const discByCat = new Map()

  const revByChannel = new Map()
  const countByChannel = new Map()
  const commByChannel = new Map()

  const countByStatus = new Map()
  const countByCustomerType = new Map()
  const countByRating = new Map()
  const revByMonth = new Map()
  const foodMap = new Map()

  let totalOrders = 0
  let totalRevenue = 0
  let totalDiscount = 0
  let totalCommission = 0
  let totalFoodCost = 0
  let totalPackagingCost = 0
  let totalRefunds = 0
  let deliveredCount = 0
  let delivSum = 0
  let delivCnt = 0
  let ratingSum = 0
  let ratingCnt = 0

  const addTo = (map, key, val) => map.set(key, (map.get(key) || 0) + val)

  for (const row of orders) {
    const [
      ,
      monthKey,
      cityIdx,
      catIdx,
      foodIdx,
      ,
      channelIdx,
      orderValue,
      discount,
      commission,
      foodCost,
      packagingCost,
      refundAmount,
      deliveryTime,
      rating,
      statusIdx,
      customerTypeIdx,
    ] = row

    const year = monthKey.slice(0, 4)
    const city = cities[cityIdx]
    const category = categories[catIdx]
    const foodItem = foodItems[foodIdx]
    const channel = channels[channelIdx]
    const status = statuses[statusIdx]
    const customerType = customerTypes[customerTypeIdx]
    const ratingLabel = rating === 0 ? '(Blank)' : `${rating}★`

    if (filters.city && city !== filters.city) continue
    if (filters.category && category !== filters.category) continue
    if (filters.channel && channel !== filters.channel) continue
    if (filters.status && status !== filters.status) continue
    if (filters.customerType && customerType !== filters.customerType) continue
    if (filters.rating && ratingLabel !== filters.rating) continue
    if (filters.year && year !== filters.year) continue
    if (filters.month && monthKey !== filters.month) continue
    if (filters.foodItem && foodItem !== filters.foodItem) continue

    totalOrders += 1
    totalRevenue += orderValue
    totalDiscount += discount
    totalCommission += commission
    totalFoodCost += foodCost
    totalPackagingCost += packagingCost
    totalRefunds += refundAmount

    if (status === 'Delivered') deliveredCount += 1
    if (deliveryTime !== null && deliveryTime > 0) {
      delivSum += deliveryTime
      delivCnt += 1
      addTo(delivSumByCity, city, deliveryTime)
      addTo(delivCntByCity, city, 1)
    }
    if (rating > 0) {
      ratingSum += rating
      ratingCnt += 1
    }

    addTo(revByCity, city, orderValue)
    addTo(countByCity, city, 1)
    addTo(packByCity, city, packagingCost)

    addTo(revByCat, category, orderValue)
    addTo(countByCat, category, 1)
    addTo(discByCat, category, discount)

    addTo(revByChannel, channel, orderValue)
    addTo(countByChannel, channel, 1)
    addTo(commByChannel, channel, commission)

    addTo(countByStatus, status, 1)
    addTo(countByCustomerType, customerType, 1)
    addTo(countByRating, ratingLabel, 1)
    addTo(revByMonth, monthKey, orderValue)

    if (!foodMap.has(foodItem)) {
      foodMap.set(foodItem, {
        foodItem,
        category,
        orders: 0,
        revenue: 0,
        foodCost: 0,
        ratingSum: 0,
        ratingCount: 0,
      })
    }
    const fObj = foodMap.get(foodItem)
    fObj.orders += 1
    fObj.revenue += orderValue
    fObj.foodCost += foodCost
    if (rating > 0) {
      fObj.ratingSum += rating
      fObj.ratingCount += 1
    }
  }

  const toSorted = (map) =>
    Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)

  const months = [
    '2025-01', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06',
    '2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12',
    '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06',
  ]
  const monthlySeries = months.map((m) => ({
    key: m,
    label: m.slice(2),
    value: revByMonth.get(m) || 0,
  }))

  const avgDelivByCity = cities
    .map((city) => {
      const cnt = delivCntByCity.get(city) || 0
      return { label: city, value: cnt > 0 ? (delivSumByCity.get(city) || 0) / cnt : 0 }
    })
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)

  const ratingOrder = ['5★', '4★', '3★', '2★', '1★', '(Blank)']
  const ratingSeries = ratingOrder
    .map((r) => ({ label: r, value: countByRating.get(r) || 0 }))
    .filter((r) => r.value > 0)

  const foodList = Array.from(foodMap.values()).map((f) => ({
    ...f,
    avgRating: f.ratingCount > 0 ? f.ratingSum / f.ratingCount : 0,
    marginPct: f.revenue > 0 ? ((f.revenue - f.foodCost) / f.revenue) * 100 : 0,
  }))
  const topFoodsByRev = [...foodList]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8)
    .map((f) => ({ label: f.foodItem, value: f.revenue }))
  const topFoodsByOrders = [...foodList]
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 8)
    .map((f) => ({ label: f.foodItem, value: f.orders }))

  const costBreakdown = [
    { label: 'Food Cost', value: totalFoodCost },
    { label: 'Commission', value: totalCommission },
    { label: 'Discount', value: totalDiscount },
    { label: 'Packaging', value: totalPackagingCost },
    { label: 'Refunds', value: totalRefunds },
  ].filter((c) => c.value > 0)

  const netContribution = totalRevenue - totalFoodCost - totalPackagingCost - totalCommission - totalRefunds
  const returningAndLoyal = (countByCustomerType.get('Returning') || 0) + (countByCustomerType.get('Loyal') || 0)

  return {
    kpis: {
      totalOrders,
      totalRevenue,
      avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      netContribution,
      totalDiscount,
      totalCommission,
      totalFoodCost,
      totalPackagingCost,
      totalRefunds,
      deliverySuccessRate: totalOrders > 0 ? (deliveredCount / totalOrders) * 100 : 0,
      avgDeliveryTime: delivCnt > 0 ? delivSum / delivCnt : 0,
      avgRating: ratingCnt > 0 ? ratingSum / ratingCnt : 0,
      returningAndLoyal,
      returningShare: totalOrders > 0 ? (returningAndLoyal / totalOrders) * 100 : 0,
      topDish: topFoodsByRev[0] || { label: '—', value: 0 },
    },
    revByCity: toSorted(revByCity),
    countByCity: toSorted(countByCity),
    packByCity: toSorted(packByCity),
    avgDelivByCity,
    revByCat: toSorted(revByCat),
    countByCat: toSorted(countByCat),
    discByCat: toSorted(discByCat),
    revByChannel: toSorted(revByChannel),
    countByChannel: toSorted(countByChannel),
    commByChannel: toSorted(commByChannel),
    countByStatus: toSorted(countByStatus),
    countByCustomerType: toSorted(countByCustomerType),
    ratingSeries,
    monthlySeries,
    costBreakdown,
    topFoodsByRev,
    topFoodsByOrders,
    foodTableRows: [...foodList].sort((a, b) => b.revenue - a.revenue),
  }
}

const MONTH_SHORT_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatYearMonthLabel(ym) {
  const [yr, m] = ym.split('-')
  const mIdx = Number(m) - 1
  return `${MONTH_SHORT_LABELS[mIdx] || m} ${yr}`
}

function formatMillions(value) {
  return `₹ ${(value / 1000000).toFixed(2)}M`
}

function aggregateIndiaSales(dataset, filters) {
  const { regions, cities, segments, categories, records } = dataset

  const netByCity = new Map()
  const profitByCity = new Map()
  const ordersByCat = new Map()
  const profitByCat = new Map()
  const netByRegion = new Map()
  const profitByRegion = new Map()
  const netBySegment = new Map()
  const ordersByYm = new Map()
  const profitByYm = new Map()
  const ordersByMonth2025 = new Map()
  const ordersByMonth2026 = new Map()

  let totalOrders = 0
  let totalUnits = 0
  let totalNetRevenue = 0
  let totalProfit = 0

  const addTo = (map, key, val) => map.set(key, (map.get(key) || 0) + val)

  for (const row of records) {
    const [, yearMonth, regionIdx, cityIdx, segmentIdx, catIdx, , unitsSold, netRev, profit] = row
    const year = yearMonth.slice(0, 4)
    const monthNum = yearMonth.slice(5, 7)
    const region = regions[regionIdx]
    const city = cities[cityIdx]
    const segment = segments[segmentIdx]
    const category = categories[catIdx]

    if (filters.year && year !== filters.year) continue
    if (filters.yearMonth && yearMonth !== filters.yearMonth) continue
    if (filters.monthNum && monthNum !== filters.monthNum) continue
    if (filters.region && region !== filters.region) continue
    if (filters.city && city !== filters.city) continue
    if (filters.segment && segment !== filters.segment) continue
    if (filters.category && category !== filters.category) continue

    totalOrders += 1
    totalUnits += unitsSold
    totalNetRevenue += netRev
    totalProfit += profit

    addTo(netByCity, city, netRev)
    addTo(profitByCity, city, profit)
    addTo(ordersByCat, category, 1)
    addTo(profitByCat, category, profit)
    addTo(netByRegion, region, netRev)
    addTo(profitByRegion, region, profit)
    addTo(netBySegment, segment, netRev)
    addTo(ordersByYm, yearMonth, 1)
    addTo(profitByYm, yearMonth, profit)

    if (year === '2025') addTo(ordersByMonth2025, monthNum, 1)
    if (year === '2026') addTo(ordersByMonth2026, monthNum, 1)
  }

  const toSorted = (map) =>
    Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)

  const marginByRegion = Array.from(netByRegion.keys())
    .map((region) => {
      const nr = netByRegion.get(region) || 0
      const pr = profitByRegion.get(region) || 0
      return { label: region, value: nr > 0 ? (pr / nr) * 100 : 0 }
    })
    .sort((a, b) => b.value - a.value)

  const monthSeriesCompare = MONTH_SHORT_LABELS.map((label, idx) => {
    const mKey = String(idx + 1).padStart(2, '0')
    return {
      key: mKey,
      label,
      y2025: ordersByMonth2025.get(mKey) || 0,
      y2026: ordersByMonth2026.get(mKey) || 0,
    }
  })

  const allYearMonths = []
  for (const yr of ['2025', '2026']) {
    for (let m = 1; m <= 12; m += 1) {
      allYearMonths.push(`${yr}-${String(m).padStart(2, '0')}`)
    }
  }

  const yearMonthSeries = allYearMonths.map((ym) => ({
    key: ym,
    label: formatYearMonthLabel(ym),
    orders: ordersByYm.get(ym) || 0,
    profit: profitByYm.get(ym) || 0,
  }))

  return {
    kpis: {
      totalOrders,
      totalUnits,
      totalNetRevenue,
      totalProfit,
      avgOrderValue: totalOrders > 0 ? totalNetRevenue / totalOrders : 0,
      profitMarginPct: totalNetRevenue > 0 ? (totalProfit / totalNetRevenue) * 100 : 0,
    },
    netByCity: toSorted(netByCity),
    profitByCity: toSorted(profitByCity),
    ordersByCat: toSorted(ordersByCat),
    profitByCat: toSorted(profitByCat),
    netByRegion: toSorted(netByRegion),
    marginByRegion,
    netBySegment: toSorted(netBySegment),
    monthSeriesCompare,
    yearMonthSeries,
    allYearMonths,
  }
}

function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <div
      className={`rounded-lg bg-[#191919] border border-white/10 p-3.5 flex flex-col justify-between min-h-[215px] ${className}`}
    >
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
      <div className="flex items-end gap-1.5 sm:gap-2 h-36 pt-4">
        {items.map((item) => {
          const heightPct = Math.max((item.value / maxVal) * 100, item.value > 0 ? 6 : 0)
          const isSelected = activeKey === item.label
          const isDimmed = activeKey && !isSelected

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelect && onSelect(item.label)}
              title={`${item.label}: ${formatValue(item.value)}`}
              className={`flex-1 min-w-0 flex flex-col items-center justify-end h-full group cursor-pointer transition-opacity ${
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
              onClick={() => onSelect && onSelect(item.label)}
              title={`${item.label}: ${formatValue(item.value)}`}
              className={`flex items-center gap-2 text-left group cursor-pointer transition-opacity ${
                isDimmed ? 'opacity-35 hover:opacity-75' : 'opacity-100'
              }`}
            >
              <span className="w-24 shrink-0 text-[10px] text-white/70 truncate group-hover:text-white">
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
              <span className="w-12 shrink-0 text-right text-[10px] font-semibold text-white/75">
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
        color: RATING_COLORS[item.label] || CHART_COLORS[idx % CHART_COLORS.length],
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
              onClick={() => onSelect && onSelect(slices[0].label)}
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
                  onClick={() => onSelect && onSelect(slice.label)}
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
                onClick={() => onSelect && onSelect(slice.label)}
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
            <p className="text-[9px] text-white/40 pl-3.5">+{slices.length - maxLegend} more (hover chart)</p>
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

function TrendLineChart({
  title,
  subtitle,
  points,
  formatPointValue,
  activeKey,
  onSelect,
  gradientId,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const width = 300
  const height = 115
  const padX = 14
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
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${height - padY} Z`
      : ''
  const activePt = hoveredIdx !== null ? coords[hoveredIdx] : coords.find((c) => c.key === activeKey)

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="my-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32 overflow-visible">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3898ff" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#3898ff" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
          {linePath && <path d={linePath} fill="none" stroke="#3898ff" strokeWidth="2.2" strokeLinejoin="round" />}
          {coords.map((pt, idx) => {
            const isSelected = activeKey && pt.key === activeKey
            const isActive = hoveredIdx === idx || isSelected
            return (
              <g
                key={pt.key}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelect && onSelect(pt.key)}
                className="cursor-pointer"
              >
                <circle cx={pt.x} cy={pt.y} r={8} fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 4.2 : 2.3}
                  fill={isActive ? '#ff2a2a' : '#3898ff'}
                />
              </g>
            )
          })}
        </svg>
        <div className="flex items-center justify-between text-[10px] text-white/50 px-1 gap-2">
          <span>{points[0]?.label || ''}</span>
          <span className="text-white/80 font-semibold truncate">
            {activePt ? `${activePt.label}: ${formatPointValue(activePt.value)}` : 'Click or hover points'}
          </span>
          <span>{points[points.length - 1]?.label || ''}</span>
        </div>
      </div>
    </ChartCard>
  )
}

function MatrixCard({ title, subtitle, columns, rows, activeRow, onSelectRow }) {
  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="overflow-x-auto my-auto">
        <table className="w-full text-[10px] text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-white/55">
              <th className="py-1.5 pr-2 font-bold">Group</th>
              {columns.map((col) => (
                <th key={col} className="py-1.5 px-1.5 font-bold text-right">
                  {col}
                </th>
              ))}
              <th className="py-1.5 pl-1.5 font-bold text-right text-white/80">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isSelected = activeRow === row.label
              return (
                <tr
                  key={row.label}
                  onClick={() => onSelectRow && onSelectRow(row.label)}
                  className={`border-b border-white/5 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#ff2a2a]/20 text-white' : 'hover:bg-white/5 text-white/80'
                  }`}
                >
                  <td className="py-1.5 pr-2 font-semibold">{row.label}</td>
                  {columns.map((col) => (
                    <td key={col} className="py-1.5 px-1.5 text-right tabular-nums text-white/70">
                      {row[col]}
                    </td>
                  ))}
                  <td className="py-1.5 pl-1.5 text-right font-bold tabular-nums text-[#3898ff]">
                    {row.total}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </ChartCard>
  )
}

function KpiGrid({ items }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map((kpi) => (
        <div
          key={kpi.label}
          className="rounded-lg bg-[#191919] border border-white/10 px-3.5 py-3 text-center"
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">{kpi.label}</p>
          <p className="text-base md:text-xl font-black text-white mt-1 tabular-nums truncate">{kpi.value}</p>
          {kpi.hint && <p className="text-[10px] text-white/45 mt-0.5 truncate">{kpi.hint}</p>}
        </div>
      ))}
    </div>
  )
}

function FullscreenDashboardModal({ reportTitle, pages, activeIndex, onSelect, onClose, children }) {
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
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 md:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#111111] border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#151515] border-b border-white/10">
          <div>
            <h3 className="text-sm md:text-base font-black text-white">
              {reportTitle} · {page.title}
            </h3>
            <p className="text-xs text-white/55">{page.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
                {`Page ${idx + 1}`}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close expanded dashboard"
              className="ml-1 px-3 py-1.5 rounded-full text-xs font-bold bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              ✕ Close
            </button>
          </div>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

function DashboardShell({
  title,
  footerSummary,
  pages,
  activePageIdx,
  onSelectPage,
  slicers,
  hasActiveFilter,
  onClearFilters,
  onOpenModal,
  children,
}) {
  const activePage = pages[activePageIdx]

  return (
    <div className="rounded-xl border border-white/15 bg-[#0d0d0d] overflow-hidden shadow-2xl">
      {/* Power BI Top Header & Slicers */}
      <div className="px-4 py-3 bg-[#151515] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-amber-400/15 text-amber-400">
            <PowerBIIcon className="w-4 h-4" />
          </span>
          <div>
            <p className="text-xs font-black tracking-wide text-white uppercase">
              {title} · {activePage.title}
            </p>
            <p className="text-[11px] text-white/50">
              Click any bar, slice, or slicer below to cross-filter all {pages.length} pages live
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {slicers}
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onClearFilters}
              className="px-2.5 py-1 rounded-lg bg-[#ff2a2a]/20 border border-[#ff2a2a]/40 text-[11px] font-bold text-[#ff6b6b] hover:bg-[#ff2a2a]/30 cursor-pointer"
            >
              Clear Filters
            </button>
          )}
          {onOpenModal && (
            <button
              type="button"
              onClick={onOpenModal}
              title="Open full-screen interactive dashboard"
              className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-bold text-white/85 hover:bg-white/20 cursor-pointer"
            >
              ⤢ Expand
            </button>
          )}
        </div>
      </div>

      {/* Active Page Body */}
      <div className="p-3.5 md:p-4 space-y-3.5">{children}</div>

      {/* Power BI Bottom Report Page Tabs */}
      <div className="px-4 py-2 bg-[#151515] border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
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
              {`PAGE ${idx + 1}`}
            </button>
          ))}
        </div>
        <span className="text-[10px] text-white/45 hidden sm:inline">{footerSummary}</span>
      </div>
    </div>
  )
}

function EmployeePerformanceDashboard({ pages, activePageIdx, onSelectPage, onOpenModal, isModal = false }) {
  const [filters, setFilters] = useState({
    department: '',
    city: '',
    education: '',
    rating: '',
    expBand: '',
    year: '',
  })
  const [searchQuery, setSearchQuery] = useState('')

  const toggleFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? '' : value,
    }))
  }

  const clearFilters = () => {
    setFilters({ department: '', city: '', education: '', rating: '', expBand: '', year: '' })
    setSearchQuery('')
  }

  const hasActiveFilter = Object.values(filters).some(Boolean) || searchQuery.trim() !== ''
  const summary = useMemo(() => aggregateEmployees(employeeDashboardDataset, filters), [filters])

  const tableRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const rows = q
      ? summary.filteredRows.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            String(r.empId).includes(q) ||
            r.dept.toLowerCase().includes(q) ||
            r.city.toLowerCase().includes(q),
        )
      : summary.filteredRows
    return rows.slice(0, 30)
  }, [searchQuery, summary.filteredRows])

  const slicers = (
    <>
      <select
        aria-label="Filter by Department"
        value={filters.department}
        onChange={(e) => setFilters((prev) => ({ ...prev, department: e.target.value }))}
        className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
      >
        <option value="">All Departments</option>
        {employeeDashboardDataset.departments.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by City"
        value={filters.city}
        onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
        className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
      >
        <option value="">All Cities</option>
        {employeeDashboardDataset.cities.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by Performance Rating"
        value={filters.rating}
        onChange={(e) => setFilters((prev) => ({ ...prev, rating: e.target.value }))}
        className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
      >
        <option value="">All Ratings</option>
        {employeeDashboardDataset.ratings.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
    </>
  )

  return (
    <DashboardShell
      title="EMPLOYEE PERFORMANCE DASHBOARD"
      footerSummary="200 Employees · 4 Departments · 2015–2025 · Python, MySQL, Excel & Power BI"
      pages={pages}
      activePageIdx={activePageIdx}
      onSelectPage={onSelectPage}
      slicers={slicers}
      hasActiveFilter={hasActiveFilter}
      onClearFilters={clearFilters}
      onOpenModal={isModal ? null : onOpenModal}
    >
      {activePageIdx === 0 && (
        <>
          <KpiGrid
            items={[
              { label: 'HEAD COUNT', value: summary.kpis.headCount.toLocaleString('en-IN'), hint: 'Active workforce' },
              { label: 'TOTAL SALARY', value: formatINR(summary.kpis.totalSalary, 0), hint: 'Annual payroll' },
              { label: 'AVERAGE SALARY', value: formatINR(summary.kpis.avgSalary, 0), hint: 'Mean compensation' },
              { label: 'MEDIAN SALARY', value: formatINR(summary.kpis.medianSalary, 0), hint: 'Outlier-resistant mid' },
            ]}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <VerticalBarChart
              title="Total Salary"
              subtitle="by Department"
              items={summary.salaryByDept}
              formatValue={(v) => formatINR(v, 0)}
              activeKey={filters.department}
              onSelect={(val) => toggleFilter('department', val)}
            />
            <PieOrDonutChart
              title="Headcount Share"
              subtitle="by Department"
              items={summary.countByDept}
              formatValue={(v) => `${v} employees`}
              innerRadius={28}
              centerLabel={String(summary.kpis.headCount)}
              activeKey={filters.department}
              onSelect={(val) => toggleFilter('department', val)}
            />
            <VerticalBarChart
              title="Total Salary"
              subtitle="by City"
              items={summary.salaryByCity}
              formatValue={(v) => formatINR(v, 0)}
              activeKey={filters.city}
              onSelect={(val) => toggleFilter('city', val)}
            />
            <HorizontalBarChart
              title="No of Employees"
              subtitle="by City"
              items={summary.countByCity}
              formatValue={(v) => `${v} employees`}
              activeKey={filters.city}
              onSelect={(val) => toggleFilter('city', val)}
            />
            <HorizontalBarChart
              title="Average Salary"
              subtitle="by Department"
              items={summary.avgSalaryByDept}
              formatValue={(v) => formatINR(v, 0)}
              activeKey={filters.department}
              onSelect={(val) => toggleFilter('department', val)}
            />
            <PieOrDonutChart
              title="Employees"
              subtitle="by Education Level"
              items={summary.countByEdu}
              formatValue={(v) => `${v} employees`}
              activeKey={filters.education}
              onSelect={(val) => toggleFilter('education', val)}
            />
          </div>
        </>
      )}

      {activePageIdx === 1 && (
        <>
          <KpiGrid
            items={[
              {
                label: 'EXCELLENT RATING',
                value: String(summary.kpis.excellentCount),
                hint: `${summary.kpis.headCount ? ((summary.kpis.excellentCount / summary.kpis.headCount) * 100).toFixed(1) : 0}% of workforce`,
              },
              {
                label: 'GOOD & AVERAGE',
                value: String(summary.kpis.goodAvgCount),
                hint: 'Core steady performers',
              },
              {
                label: 'POOR / NEEDS REVIEW',
                value: String(summary.kpis.poorCount),
                hint: 'Coaching priority',
              },
              {
                label: 'AVG EXPERIENCE',
                value: `${summary.kpis.avgExp.toFixed(2)} yrs`,
                hint: 'Tenure depth',
              },
            ]}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <PieOrDonutChart
              title="Performance Rating"
              subtitle="Headcount distribution"
              items={summary.countByRating}
              formatValue={(v) => `${v} employees`}
              innerRadius={28}
              centerLabel={String(summary.kpis.headCount)}
              activeKey={filters.rating}
              onSelect={(val) => toggleFilter('rating', val)}
            />
            <VerticalBarChart
              title="Total Salary"
              subtitle="by Performance Rating"
              items={summary.salaryByRating}
              formatValue={(v) => formatINR(v, 0)}
              activeKey={filters.rating}
              onSelect={(val) => toggleFilter('rating', val)}
            />
            <HorizontalBarChart
              title="Average Salary"
              subtitle="by Performance Rating"
              items={summary.avgSalaryByRating}
              formatValue={(v) => formatINR(v, 0)}
              activeKey={filters.rating}
              onSelect={(val) => toggleFilter('rating', val)}
            />
            <VerticalBarChart
              title="Headcount"
              subtitle="by Experience Band"
              items={summary.countByExpBand}
              formatValue={(v) => `${v} employees`}
              activeKey={filters.expBand}
              onSelect={(val) => toggleFilter('expBand', val)}
            />
            <MatrixCard
              title="Department × Rating"
              subtitle="Click a row to filter department"
              columns={['Excellent', 'Good', 'Average', 'Poor']}
              rows={summary.deptRatingRows}
              activeRow={filters.department}
              onSelectRow={(val) => toggleFilter('department', val)}
            />
            <MatrixCard
              title="City × Education"
              subtitle="Click a row to filter city"
              columns={['Bachelors', 'Masters', 'Diploma']}
              rows={summary.eduCityRows}
              activeRow={filters.city}
              onSelectRow={(val) => toggleFilter('city', val)}
            />
          </div>
        </>
      )}

      {activePageIdx === 2 && (
        <>
          <KpiGrid
            items={[
              {
                label: 'PEAK HIRING YEAR',
                value: `${summary.kpis.peakYear.label} (${summary.kpis.peakYear.value})`,
                hint: 'Highest intake year',
              },
              {
                label: 'CLEANED AVG AGE',
                value: `${summary.kpis.avgAge.toFixed(1)} yrs`,
                hint: 'Valid range 18–80 yrs',
              },
              {
                label: 'DATA AUDIT FLAGS',
                value: String(summary.kpis.cleaningFlags),
                hint: 'Nulls & outliers handled',
              },
              {
                label: 'HIRING WINDOW',
                value: '2015–2025',
                hint: '11-year workforce history',
              },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <TrendLineChart
              title="Annual Hiring Trend (2015–2025)"
              subtitle="Click any year point to filter"
              points={summary.yearlySeries}
              formatPointValue={(v) => `${v} hires`}
              activeKey={filters.year}
              onSelect={(yr) => toggleFilter('year', yr)}
              gradientId="empHiringGrad"
            />
            <VerticalBarChart
              title="Hiring Volume by Join Weekday"
              subtitle="Distribution across Sun–Sat"
              items={summary.weekdaySeries}
              formatValue={(v) => `${v} hires`}
              activeKey=""
              onSelect={null}
            />
          </div>
          <div className="rounded-lg bg-[#191919] border border-white/10 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h4 className="text-xs font-bold text-white">Employee Directory & Salary Audit</h4>
                <p className="text-[11px] text-white/50">
                  Showing {tableRows.length} of {summary.filteredRows.length} matching records (sorted by salary)
                </p>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, ID, dept, city..."
                aria-label="Search employee records"
                className="px-3 py-1.5 rounded-lg bg-[#111] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ff2a2a] w-full sm:w-64"
              />
            </div>
            <div className="overflow-x-auto max-h-60 overflow-y-auto">
              <table className="w-full text-[11px] text-left border-collapse">
                <thead className="sticky top-0 bg-[#191919] border-b border-white/10 text-white/55">
                  <tr>
                    <th className="py-2 pr-3 font-bold">ID</th>
                    <th className="py-2 pr-3 font-bold">Name</th>
                    <th className="py-2 pr-3 font-bold">Dept</th>
                    <th className="py-2 pr-3 font-bold">City</th>
                    <th className="py-2 pr-3 font-bold">Education</th>
                    <th className="py-2 pr-3 font-bold">Rating</th>
                    <th className="py-2 pr-3 font-bold text-right">Exp</th>
                    <th className="py-2 pr-3 font-bold text-right">Salary</th>
                    <th className="py-2 font-bold text-right">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((emp) => (
                    <tr key={emp.empId} className="border-b border-white/5 text-white/80 hover:bg-white/5">
                      <td className="py-1.5 pr-3 font-mono text-white/55">{emp.empId}</td>
                      <td className="py-1.5 pr-3 font-semibold text-white">{emp.name}</td>
                      <td className="py-1.5 pr-3">{emp.dept}</td>
                      <td className="py-1.5 pr-3">{emp.city}</td>
                      <td className="py-1.5 pr-3 text-white/65">{emp.edu}</td>
                      <td className="py-1.5 pr-3">
                        <span
                          className="px-1.5 py-0.5 rounded text-[10px] font-bold"
                          style={{
                            color: RATING_COLORS[emp.rating],
                            backgroundColor: `${RATING_COLORS[emp.rating]}18`,
                          }}
                        >
                          {emp.rating}
                        </span>
                      </td>
                      <td className="py-1.5 pr-3 text-right tabular-nums">{emp.exp}y</td>
                      <td className="py-1.5 pr-3 text-right tabular-nums font-semibold">
                        {emp.salary === null ? (
                          <span className="text-amber-400">Missing</span>
                        ) : (
                          formatINR(emp.salary, 0)
                        )}
                      </td>
                      <td className="py-1.5 text-right font-mono text-white/55">{emp.joinDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  )
}

function RestaurantAnalysisDashboard({ pages, activePageIdx, onSelectPage, onOpenModal, isModal = false }) {
  const [filters, setFilters] = useState({
    city: '',
    category: '',
    channel: '',
    status: '',
    customerType: '',
    rating: '',
    year: '',
    month: '',
    foodItem: '',
  })

  const toggleFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? '' : value,
    }))
  }

  const clearFilters = () =>
    setFilters({
      city: '',
      category: '',
      channel: '',
      status: '',
      customerType: '',
      rating: '',
      year: '',
      month: '',
      foodItem: '',
    })

  const hasActiveFilter = Object.values(filters).some(Boolean)
  const summary = useMemo(() => aggregateRestaurantOrders(restaurantDashboardDataset, filters), [filters])

  const slicers = (
    <>
      <select
        aria-label="Filter by City"
        value={filters.city}
        onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
        className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
      >
        <option value="">All Cities</option>
        {restaurantDashboardDataset.cities.map((c) => (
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
        {restaurantDashboardDataset.categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by Ordering Channel"
        value={filters.channel}
        onChange={(e) => setFilters((prev) => ({ ...prev, channel: e.target.value }))}
        className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
      >
        <option value="">All Channels</option>
        {restaurantDashboardDataset.channels.map((ch) => (
          <option key={ch} value={ch}>
            {ch}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by Year"
        value={filters.year}
        onChange={(e) => setFilters((prev) => ({ ...prev, year: e.target.value }))}
        className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
      >
        <option value="">All Years</option>
        <option value="2025">2025</option>
        <option value="2026">2026</option>
      </select>
    </>
  )

  return (
    <DashboardShell
      title="RESTAURANT ANALYSIS DASHBOARD"
      footerSummary="1,500 Orders · 40 Food Items · 4 Cities · Jan 2025–Jun 2026 · Python, MySQL, Excel & Power BI"
      pages={pages}
      activePageIdx={activePageIdx}
      onSelectPage={onSelectPage}
      slicers={slicers}
      hasActiveFilter={hasActiveFilter}
      onClearFilters={clearFilters}
      onOpenModal={isModal ? null : onOpenModal}
    >
      {activePageIdx === 0 && (
        <>
          <KpiGrid
            items={[
              { label: 'TOTAL ORDERS', value: summary.kpis.totalOrders.toLocaleString('en-IN'), hint: 'Across 4 cities' },
              { label: 'TOTAL REVENUE', value: formatINR(summary.kpis.totalRevenue, 2), hint: 'Gross order value' },
              { label: 'AVERAGE ORDER VALUE', value: formatINR(summary.kpis.avgOrderValue, 2), hint: 'Revenue / Order' },
              {
                label: 'NET CONTRIBUTION',
                value: formatINR(summary.kpis.netContribution, 0),
                hint: 'After food, pack, comm & refunds',
              },
            ]}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <VerticalBarChart
              title="Total Revenue"
              subtitle="by City"
              items={summary.revByCity}
              formatValue={(v) => formatINR(v)}
              activeKey={filters.city}
              onSelect={(val) => toggleFilter('city', val)}
            />
            <PieOrDonutChart
              title="Orders Share"
              subtitle="by City"
              items={summary.countByCity}
              formatValue={(v) => `${v} orders`}
              innerRadius={28}
              centerLabel={formatCompact(summary.kpis.totalOrders)}
              activeKey={filters.city}
              onSelect={(val) => toggleFilter('city', val)}
            />
            <HorizontalBarChart
              title="Total Revenue"
              subtitle="by Food Category"
              items={summary.revByCat}
              formatValue={(v) => formatINR(v)}
              activeKey={filters.category}
              onSelect={(val) => toggleFilter('category', val)}
            />
            <VerticalBarChart
              title="Total Orders"
              subtitle="by Food Category"
              items={summary.countByCat}
              formatValue={(v) => `${v} orders`}
              activeKey={filters.category}
              onSelect={(val) => toggleFilter('category', val)}
            />
            <VerticalBarChart
              title="Total Revenue"
              subtitle="by Ordering Channel"
              items={summary.revByChannel}
              formatValue={(v) => formatINR(v)}
              activeKey={filters.channel}
              onSelect={(val) => toggleFilter('channel', val)}
            />
            <TrendLineChart
              title="Monthly Revenue Trend"
              subtitle="Jan 2025 – Jun 2026 (click month)"
              points={summary.monthlySeries}
              formatPointValue={(v) => formatINR(v, 0)}
              activeKey={filters.month}
              onSelect={(m) => toggleFilter('month', m)}
              gradientId="restMonthlyGrad"
            />
          </div>
        </>
      )}

      {activePageIdx === 1 && (
        <>
          <KpiGrid
            items={[
              {
                label: 'PLATFORM COMMISSION',
                value: formatINR(summary.kpis.totalCommission, 0),
                hint: 'Swiggy, Zomato & Direct fees',
              },
              { label: 'FOOD COST', value: formatINR(summary.kpis.totalFoodCost, 0), hint: 'Direct COGS' },
              {
                label: 'PACKAGING COST',
                value: formatINR(summary.kpis.totalPackagingCost, 0),
                hint: 'Order packaging spend',
              },
              {
                label: 'AVG DELIVERY TIME',
                value: `${summary.kpis.avgDeliveryTime.toFixed(1)} min`,
                hint: `${summary.kpis.deliverySuccessRate.toFixed(1)}% delivered`,
              },
            ]}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <PieOrDonutChart
              title="Orders Mix"
              subtitle="by Ordering Channel"
              items={summary.countByChannel}
              formatValue={(v) => `${v} orders`}
              innerRadius={28}
              centerLabel={formatCompact(summary.kpis.totalOrders)}
              activeKey={filters.channel}
              onSelect={(val) => toggleFilter('channel', val)}
            />
            <VerticalBarChart
              title="Platform Commission"
              subtitle="by Ordering Channel"
              items={summary.commByChannel}
              formatValue={(v) => formatINR(v)}
              activeKey={filters.channel}
              onSelect={(val) => toggleFilter('channel', val)}
            />
            <HorizontalBarChart
              title="Order Status"
              subtitle="Delivered / Cancelled / Refunded"
              items={summary.countByStatus}
              formatValue={(v) => `${v} orders`}
              activeKey={filters.status}
              onSelect={(val) => toggleFilter('status', val)}
            />
            <VerticalBarChart
              title="Packaging Cost"
              subtitle="by City"
              items={summary.packByCity}
              formatValue={(v) => formatINR(v)}
              activeKey={filters.city}
              onSelect={(val) => toggleFilter('city', val)}
            />
            <HorizontalBarChart
              title="Avg Delivery Time (min)"
              subtitle="by City (valid delivery orders)"
              items={summary.avgDelivByCity}
              formatValue={(v) => `${v.toFixed(1)} min`}
              activeKey={filters.city}
              onSelect={(val) => toggleFilter('city', val)}
            />
            <PieOrDonutChart
              title="Cost & Discount Structure"
              subtitle="Food, Commission, Discount, Pack & Refunds"
              items={summary.costBreakdown}
              formatValue={(v) => formatINR(v, 0)}
              activeKey=""
              onSelect={null}
            />
          </div>
        </>
      )}

      {activePageIdx === 2 && (
        <>
          <KpiGrid
            items={[
              {
                label: 'RETURNING + LOYAL',
                value: summary.kpis.returningAndLoyal.toLocaleString('en-IN'),
                hint: `${summary.kpis.returningShare.toFixed(1)}% repeat customer base`,
              },
              { label: 'TOTAL DISCOUNTS', value: formatINR(summary.kpis.totalDiscount, 0), hint: 'Promotional spend' },
              { label: 'AVG CUSTOMER RATING', value: `${summary.kpis.avgRating.toFixed(2)} ★`, hint: 'Rated orders average' },
              {
                label: 'TOP REVENUE DISH',
                value: summary.kpis.topDish.label,
                hint: formatINR(summary.kpis.topDish.value, 0),
              },
            ]}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <HorizontalBarChart
              title="Top 8 Food Items"
              subtitle="by Total Revenue (click dish)"
              items={summary.topFoodsByRev}
              formatValue={(v) => formatINR(v)}
              activeKey={filters.foodItem}
              onSelect={(val) => toggleFilter('foodItem', val)}
            />
            <HorizontalBarChart
              title="Top 8 Food Items"
              subtitle="by Order Count (click dish)"
              items={summary.topFoodsByOrders}
              formatValue={(v) => `${v} orders`}
              activeKey={filters.foodItem}
              onSelect={(val) => toggleFilter('foodItem', val)}
            />
            <PieOrDonutChart
              title="Customer Segments"
              subtitle="Returning / New / Loyal"
              items={summary.countByCustomerType}
              formatValue={(v) => `${v} orders`}
              innerRadius={28}
              centerLabel={formatCompact(summary.kpis.totalOrders)}
              activeKey={filters.customerType}
              onSelect={(val) => toggleFilter('customerType', val)}
            />
            <VerticalBarChart
              title="Customer Ratings"
              subtitle="1★ to 5★ & Blank"
              items={summary.ratingSeries}
              formatValue={(v) => `${v} orders`}
              activeKey={filters.rating}
              onSelect={(val) => toggleFilter('rating', val)}
            />
            <HorizontalBarChart
              title="Total Discount"
              subtitle="by Food Category"
              items={summary.discByCat}
              formatValue={(v) => formatINR(v)}
              activeKey={filters.category}
              onSelect={(val) => toggleFilter('category', val)}
            />
            <div className="rounded-lg bg-[#191919] border border-white/10 p-3.5 flex flex-col min-h-[215px]">
              <div className="mb-2">
                <h4 className="text-xs font-bold text-white leading-tight">Menu Profitability Table</h4>
                <p className="text-[11px] text-white/50">Click any dish to cross-filter</p>
              </div>
              <div className="overflow-y-auto max-h-40 pr-1">
                <table className="w-full text-[10px] text-left border-collapse">
                  <thead className="sticky top-0 bg-[#191919] border-b border-white/10 text-white/55">
                    <tr>
                      <th className="py-1 pr-2 font-bold">Item</th>
                      <th className="py-1 px-1 text-right font-bold">Orders</th>
                      <th className="py-1 px-1 text-right font-bold">Rev</th>
                      <th className="py-1 pl-1 text-right font-bold">Margin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.foodTableRows.map((item) => {
                      const isSelected = filters.foodItem === item.foodItem
                      return (
                        <tr
                          key={item.foodItem}
                          onClick={() => toggleFilter('foodItem', item.foodItem)}
                          className={`border-b border-white/5 cursor-pointer ${
                            isSelected ? 'bg-[#ff2a2a]/20 text-white' : 'text-white/80 hover:bg-white/5'
                          }`}
                        >
                          <td className="py-1 pr-2 font-medium truncate max-w-[115px]">{item.foodItem}</td>
                          <td className="py-1 px-1 text-right tabular-nums">{item.orders}</td>
                          <td className="py-1 px-1 text-right tabular-nums">{formatCompact(item.revenue)}</td>
                          <td className="py-1 pl-1 text-right tabular-nums text-emerald-400">
                            {item.marginPct.toFixed(0)}%
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  )
}

function ScrollableCityBarChart({ title, subtitle, items, formatValue, formatShort, activeKey, onSelect }) {
  const maxVal = Math.max(...items.map((d) => d.value), 1)

  return (
    <div className="rounded-lg bg-[#191919] border border-white/10 p-3.5 flex flex-col h-full min-h-[440px]">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-white leading-tight">{title}</h4>
          <p className="text-[11px] text-white/50">{subtitle}</p>
        </div>
        <span className="text-[10px] text-white/40 font-semibold">{items.length} cities</span>
      </div>
      <div className="flex flex-col gap-1.5 flex-1 justify-between overflow-y-auto pr-1">
        {items.map((item) => {
          const widthPct = Math.max((item.value / maxVal) * 100, item.value > 0 ? 4 : 0)
          const isSelected = activeKey === item.label
          const isDimmed = activeKey && !isSelected

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelect && onSelect(item.label)}
              title={`${item.label}: ${formatValue(item.value)}`}
              className={`flex items-center gap-2 text-left group cursor-pointer transition-opacity ${
                isDimmed ? 'opacity-35 hover:opacity-75' : 'opacity-100'
              }`}
            >
              <span className="w-24 shrink-0 text-[10px] text-white/75 truncate group-hover:text-white">
                {item.label}
              </span>
              <div className="flex-1 h-2.5 bg-white/5 rounded overflow-hidden">
                <div
                  className={`h-full rounded transition-all duration-300 ${
                    isSelected ? 'bg-[#ff2a2a]' : 'bg-[#3898ff] group-hover:bg-[#60adff]'
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
              <span className="w-14 shrink-0 text-right text-[10px] font-semibold text-white/70 tabular-nums">
                {formatShort(item.value)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function MarginBarChart({ title, subtitle, items, activeKey, onSelect }) {
  const maxVal = Math.max(...items.map((d) => d.value), 1)

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="flex items-end gap-3 h-36 pt-4">
        {items.map((item) => {
          const heightPct = Math.max((item.value / maxVal) * 100, item.value > 0 ? 10 : 0)
          const isSelected = activeKey === item.label
          const isDimmed = activeKey && !isSelected

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelect && onSelect(item.label)}
              title={`${item.label}: ${item.value.toFixed(2)}%`}
              className={`flex-1 min-w-0 flex flex-col items-center justify-end h-full group cursor-pointer transition-opacity ${
                isDimmed ? 'opacity-35 hover:opacity-75' : 'opacity-100'
              }`}
            >
              <span className="text-[10px] font-bold text-[#ff6b6b] group-hover:text-white mb-1 whitespace-nowrap">
                {item.value.toFixed(1)}%
              </span>
              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className={`w-full max-w-[38px] rounded-t transition-all duration-300 ${
                    isSelected
                      ? 'bg-[#ff2a2a] shadow-[0_0_12px_rgba(255,42,42,0.45)]'
                      : 'bg-[#3898ff] group-hover:bg-[#60adff]'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span className="text-[10px] text-white/70 mt-1.5 font-semibold">{item.label}</span>
            </button>
          )
        })}
      </div>
    </ChartCard>
  )
}

function MultiYearOrdersLineChart({ title, subtitle, points, activeMonth, activeYear, onSelectMonth }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const width = 320
  const height = 128
  const padX = 16
  const padTop = 14
  const padBottom = 18

  const show2025 = !activeYear || activeYear === '2025'
  const show2026 = !activeYear || activeYear === '2026'

  const allVals = []
  points.forEach((p) => {
    if (show2025) allVals.push(p.y2025)
    if (show2026) allVals.push(p.y2026)
  })
  const maxVal = Math.max(...allVals, 1)
  const minVal = Math.min(...allVals, 0)
  const span = Math.max(maxVal - minVal, 1)

  const xOf = (idx) => padX + (idx / Math.max(points.length - 1, 1)) * (width - padX * 2)
  const yOf = (val) => height - padBottom - ((val - minVal) / span) * (height - padTop - padBottom)

  const path2025 = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(p.y2025)}`).join(' ')
  const path2026 = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(p.y2026)}`).join(' ')
  const activePt = hoveredIdx !== null ? points[hoveredIdx] : points.find((p) => p.key === activeMonth)

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="my-auto">
        <div className="flex items-center gap-3 text-[10px] mb-1">
          {show2025 && (
            <span className="inline-flex items-center gap-1.5 text-white/75">
              <span className="w-2.5 h-0.5 bg-[#10b981] inline-block rounded" />
              2025
            </span>
          )}
          {show2026 && (
            <span className="inline-flex items-center gap-1.5 text-white/75">
              <span className="w-2.5 h-0.5 bg-[#a855f7] inline-block rounded border-b border-dashed border-[#a855f7]" />
              2026
            </span>
          )}
          <span className="ml-auto text-white/80 font-semibold truncate">
            {activePt
              ? `${activePt.label}: ${show2025 ? `2025=${activePt.y2025}` : ''}${
                  show2025 && show2026 ? ' · ' : ''
                }${show2026 ? `2026=${activePt.y2026}` : ''}`
              : 'Click month to filter'}
          </span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 overflow-visible">
          {show2025 && (
            <path d={path2025} fill="none" stroke="#10b981" strokeWidth="2.1" strokeLinejoin="round" />
          )}
          {show2026 && (
            <path
              d={path2026}
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.1"
              strokeDasharray="4 2.5"
              strokeLinejoin="round"
            />
          )}
          {points.map((p, idx) => {
            const x = xOf(idx)
            const isSelected = activeMonth === p.key
            const isHovered = hoveredIdx === idx
            const isActive = isSelected || isHovered
            return (
              <g
                key={p.key}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectMonth && onSelectMonth(p.key)}
                className="cursor-pointer"
              >
                <rect x={x - 10} y={padTop - 4} width={20} height={height - padTop - padBottom + 8} fill="transparent" />
                {isActive && (
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={height - padBottom}
                    stroke="#ff2a2a"
                    strokeWidth="1"
                    strokeOpacity="0.45"
                  />
                )}
                {show2025 && (
                  <circle
                    cx={x}
                    cy={yOf(p.y2025)}
                    r={isActive ? 4 : 2.3}
                    fill={isSelected ? '#ff2a2a' : '#10b981'}
                  />
                )}
                {show2026 && (
                  <circle
                    cx={x}
                    cy={yOf(p.y2026)}
                    r={isActive ? 4 : 2.3}
                    fill={isSelected ? '#ff2a2a' : '#a855f7'}
                  />
                )}
                <text
                  x={x}
                  y={height - 3}
                  textAnchor="middle"
                  className={`text-[8px] ${isSelected ? 'fill-[#ff6b6b] font-bold' : 'fill-white/50'}`}
                >
                  {p.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </ChartCard>
  )
}

function OrdersProfitComboChart({ title, subtitle, points, activeYearMonth, onSelectYearMonth }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const width = 640
  const height = 165
  const padLeft = 28
  const padRight = 38
  const padTop = 14
  const padBottom = 30
  const chartW = width - padLeft - padRight
  const chartH = height - padTop - padBottom

  const maxOrders = Math.max(...points.map((p) => p.orders), 1)
  const maxProfit = Math.max(...points.map((p) => p.profit), 1)
  const stepW = chartW / Math.max(points.length, 1)
  const barW = Math.max(stepW * 0.56, 4)

  const xCenter = (idx) => padLeft + idx * stepW + stepW / 2
  const yOrders = (val) => padTop + chartH - (val / maxOrders) * chartH
  const yProfit = (val) => padTop + chartH - (val / maxProfit) * chartH

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xCenter(i)} ${yProfit(p.profit)}`)
    .join(' ')
  const activePt = hoveredIdx !== null ? points[hoveredIdx] : points.find((p) => p.key === activeYearMonth)

  return (
    <ChartCard title={title} subtitle={subtitle} className="min-h-[245px]">
      <div className="my-auto">
        <div className="flex flex-wrap items-center gap-3 text-[10px] mb-1.5">
          <span className="inline-flex items-center gap-1.5 text-white/75">
            <span className="w-2.5 h-2.5 bg-[#3898ff] inline-block rounded-sm" />
            Total Orders (left)
          </span>
          <span className="inline-flex items-center gap-1.5 text-white/75">
            <span className="w-2.5 h-0.5 bg-[#ff5c5c] inline-block rounded" />
            Total Profit (right)
          </span>
          <span className="ml-auto text-white/85 font-semibold truncate">
            {activePt
              ? `${activePt.label}: ${activePt.orders} orders · ${formatMillions(activePt.profit)} profit`
              : 'Click any month bar to cross-filter'}
          </span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          {/* Horizontal gridlines */}
          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + chartH - ratio * chartH
            return (
              <g key={ratio}>
                <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="rgba(255,255,255,0.07)" />
                <text x={padLeft - 5} y={y + 3} textAnchor="end" className="fill-white/45 text-[8px]">
                  {Math.round(maxOrders * ratio)}
                </text>
                <text x={width - padRight + 5} y={y + 3} textAnchor="start" className="fill-[#ff8a8a]/70 text-[8px]">
                  {`${((maxProfit * ratio) / 1000000).toFixed(0)}M`}
                </text>
              </g>
            )
          })}

          {/* Order bars */}
          {points.map((p, idx) => {
            const cx = xCenter(idx)
            const yTop = yOrders(p.orders)
            const bH = Math.max(padTop + chartH - yTop, p.orders > 0 ? 2 : 0)
            const isSelected = activeYearMonth === p.key
            const isDimmed = activeYearMonth && !isSelected

            return (
              <g
                key={p.key}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectYearMonth && onSelectYearMonth(p.key)}
                className="cursor-pointer"
              >
                <rect
                  x={cx - barW / 2}
                  y={yTop}
                  width={barW}
                  height={bH}
                  rx={2}
                  fill={isSelected ? '#ff2a2a' : '#3898ff'}
                  opacity={isDimmed ? 0.3 : hoveredIdx === idx ? 0.95 : 0.78}
                />
                <text
                  x={cx}
                  y={height - 14}
                  textAnchor="middle"
                  className={`text-[7.5px] ${isSelected ? 'fill-[#ff6b6b] font-bold' : 'fill-white/55'}`}
                >
                  {p.label.slice(0, 3)}
                </text>
                <text x={cx} y={height - 5} textAnchor="middle" className="fill-white/35 text-[7px]">
                  {p.label.slice(4)}
                </text>
              </g>
            )
          })}

          {/* Profit line */}
          <path d={linePath} fill="none" stroke="#ff5c5c" strokeWidth="2" strokeLinejoin="round" className="pointer-events-none" />
          {points.map((p, idx) => {
            const isActive = hoveredIdx === idx || activeYearMonth === p.key
            return (
              <circle
                key={`${p.key}-pt`}
                cx={xCenter(idx)}
                cy={yProfit(p.profit)}
                r={isActive ? 3.8 : 2.1}
                fill={isActive ? '#ffffff' : '#ff5c5c'}
                stroke="#ff5c5c"
                strokeWidth="1.2"
                className="pointer-events-none"
              />
            )
          })}
        </svg>
      </div>
    </ChartCard>
  )
}

function IndiaSalesDashboard({ pages, activePageIdx, onSelectPage, onOpenModal, isModal = false }) {
  const [filters, setFilters] = useState({
    year: '',
    yearMonth: '',
    monthNum: '',
    region: '',
    city: '',
    segment: '',
    category: '',
  })

  const toggleFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? '' : value,
    }))
  }

  const clearFilters = () =>
    setFilters({
      year: '',
      yearMonth: '',
      monthNum: '',
      region: '',
      city: '',
      segment: '',
      category: '',
    })

  const hasActiveFilter = Object.values(filters).some(Boolean)
  const summary = useMemo(() => aggregateIndiaSales(indiaSalesDashboardDataset, filters), [filters])

  const slicers =
    activePageIdx === 0 ? (
      <>
        <select
          aria-label="Filter by Year"
          value={filters.year}
          onChange={(e) => setFilters((prev) => ({ ...prev, year: e.target.value, yearMonth: '' }))}
          className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
        >
          <option value="">All Years</option>
          <option value="2025">2025</option>
          <option value="2026">2026</option>
        </select>

        <select
          aria-label="Filter by Region"
          value={filters.region}
          onChange={(e) => setFilters((prev) => ({ ...prev, region: e.target.value }))}
          className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
        >
          <option value="">All Regions</option>
          {indiaSalesDashboardDataset.regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Customer Segment"
          value={filters.segment}
          onChange={(e) => setFilters((prev) => ({ ...prev, segment: e.target.value }))}
          className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
        >
          <option value="">All Segments</option>
          {indiaSalesDashboardDataset.segments.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </>
    ) : (
      <>
        <select
          aria-label="Filter by Year Month"
          value={filters.yearMonth}
          onChange={(e) => setFilters((prev) => ({ ...prev, yearMonth: e.target.value, year: '', monthNum: '' }))}
          className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
        >
          <option value="">All Months</option>
          {summary.allYearMonths.map((ym) => (
            <option key={ym} value={ym}>
              {formatYearMonthLabel(ym)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by City"
          value={filters.city}
          onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
          className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
        >
          <option value="">All Cities</option>
          {indiaSalesDashboardDataset.cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Region"
          value={filters.region}
          onChange={(e) => setFilters((prev) => ({ ...prev, region: e.target.value }))}
          className="px-2.5 py-1 rounded-lg bg-[#222] border border-white/15 text-[11px] font-semibold text-white focus:outline-none focus:border-[#ff2a2a]"
        >
          <option value="">All Regions</option>
          {indiaSalesDashboardDataset.regions.map((r) => (
            <option key={r} value={r}>
              {r}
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
          {indiaSalesDashboardDataset.categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </>
    )

  return (
    <DashboardShell
      title="INDIA SALES PERFORMANCE DASHBOARD"
      footerSummary="1,200 Orders · 24 Cities · 4 Regions · Jan 2025–Dec 2026 · Excel & Power BI"
      pages={pages}
      activePageIdx={activePageIdx}
      onSelectPage={onSelectPage}
      slicers={slicers}
      hasActiveFilter={hasActiveFilter}
      onClearFilters={clearFilters}
      onOpenModal={isModal ? null : onOpenModal}
    >
      {activePageIdx === 0 && (
        <>
          <KpiGrid
            items={[
              {
                label: 'TOTAL ORDERS',
                value: summary.kpis.totalOrders.toLocaleString('en-IN'),
                hint: '2025–2026 orders',
              },
              {
                label: 'TOTAL UNITS SOLD',
                value: summary.kpis.totalUnits.toLocaleString('en-IN'),
                hint: 'Across 16 products',
              },
              {
                label: 'TOTAL NET REVENUE',
                value: formatINR(summary.kpis.totalNetRevenue, 1),
                hint: formatMillions(summary.kpis.totalNetRevenue),
              },
              {
                label: 'AVERAGE ORDER VALUE',
                value: formatINR(summary.kpis.avgOrderValue, 2),
                hint: 'Net Revenue / Orders',
              },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-4">
              <ScrollableCityBarChart
                title="Total Net Revenue by City"
                subtitle="Click any city to filter"
                items={summary.netByCity}
                formatValue={(v) => formatINR(v, 2)}
                formatShort={(v) => `₹${(v / 1000000).toFixed(1)}M`}
                activeKey={filters.city}
                onSelect={(val) => toggleFilter('city', val)}
              />
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-3">
              <HorizontalBarChart
                title="Total Orders by Category"
                subtitle="Count of Order ID"
                items={summary.ordersByCat}
                formatValue={(v) => `${v} orders`}
                activeKey={filters.category}
                onSelect={(val) => toggleFilter('category', val)}
              />
              <HorizontalBarChart
                title="Total Net Revenue by Region"
                subtitle="India regional split"
                items={summary.netByRegion}
                formatValue={(v) => formatINR(v, 2)}
                activeKey={filters.region}
                onSelect={(val) => toggleFilter('region', val)}
              />
              <PieOrDonutChart
                title="Total Net Revenue by Customer Segment"
                subtitle="Share of net revenue"
                items={summary.netBySegment}
                formatValue={(v) => formatINR(v, 2)}
                innerRadius={28}
                centerLabel={`${(summary.kpis.totalNetRevenue / 1000000).toFixed(1)}M`}
                activeKey={filters.segment}
                onSelect={(val) => toggleFilter('segment', val)}
              />
              <MultiYearOrdersLineChart
                title="Total Orders by Month and Year"
                subtitle="2025 vs 2026 monthly velocity"
                points={summary.monthSeriesCompare}
                activeMonth={filters.monthNum}
                activeYear={filters.year}
                onSelectMonth={(mKey) => toggleFilter('monthNum', mKey)}
              />
            </div>
          </div>
        </>
      )}

      {activePageIdx === 1 && (
        <>
          <KpiGrid
            items={[
              {
                label: 'TOTAL NET REVENUE',
                value: formatINR(summary.kpis.totalNetRevenue, 1),
                hint: formatMillions(summary.kpis.totalNetRevenue),
              },
              {
                label: 'TOTAL PROFIT',
                value: formatINR(summary.kpis.totalProfit, 2),
                hint: formatMillions(summary.kpis.totalProfit),
              },
              {
                label: 'AVERAGE ORDER VALUE',
                value: formatINR(summary.kpis.avgOrderValue, 2),
                hint: 'Net Revenue / Orders',
              },
              {
                label: 'PROFIT MARGIN (%)',
                value: `${summary.kpis.profitMarginPct.toFixed(2)}%`,
                hint: 'Total Profit / Net Revenue',
              },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-4">
              <ScrollableCityBarChart
                title="Total Profit by City"
                subtitle="Click any city to filter"
                items={summary.profitByCity}
                formatValue={(v) => formatINR(v, 2)}
                formatShort={(v) => `₹${(v / 1000000).toFixed(1)}M`}
                activeKey={filters.city}
                onSelect={(val) => toggleFilter('city', val)}
              />
            </div>

            <div className="lg:col-span-8 flex flex-col gap-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <MarginBarChart
                  title="Profit Margin (%) by Region"
                  subtitle="Click any region to filter"
                  items={summary.marginByRegion}
                  activeKey={filters.region}
                  onSelect={(val) => toggleFilter('region', val)}
                />
                <HorizontalBarChart
                  title="Total Profit by Category"
                  subtitle="Services, Software, Hardware & Accessories"
                  items={summary.profitByCat}
                  formatValue={(v) => formatINR(v, 2)}
                  activeKey={filters.category}
                  onSelect={(val) => toggleFilter('category', val)}
                />
              </div>

              <OrdersProfitComboChart
                title="Total Orders and Total Profit by Year Month"
                subtitle="Jan 2025 – Dec 2026 (24-month trend)"
                points={summary.yearMonthSeries}
                activeYearMonth={filters.yearMonth}
                onSelectYearMonth={(ym) => toggleFilter('yearMonth', ym)}
              />
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  )
}

function ProjectCard({ project, aosDelay }) {
  const [activePageIdx, setActivePageIdx] = useState(0)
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

  const renderDashboard = (isModal = false) => {
    if (project.dashboardType === 'employee') {
      return (
        <EmployeePerformanceDashboard
          pages={powerbiPages}
          activePageIdx={activePageIdx}
          onSelectPage={setActivePageIdx}
          onOpenModal={() => setModalOpen(true)}
          isModal={isModal}
        />
      )
    }
    if (project.dashboardType === 'indiaSales') {
      return (
        <IndiaSalesDashboard
          pages={powerbiPages}
          activePageIdx={activePageIdx}
          onSelectPage={setActivePageIdx}
          onOpenModal={() => setModalOpen(true)}
          isModal={isModal}
        />
      )
    }
    return (
      <RestaurantAnalysisDashboard
        pages={powerbiPages}
        activePageIdx={activePageIdx}
        onSelectPage={setActivePageIdx}
        onOpenModal={() => setModalOpen(true)}
        isModal={isModal}
      />
    )
  }

  return (
    <div
      data-aos="fade-up"
      data-aos-delay={aosDelay}
      className={`p-[1px] rounded-2xl transition-all duration-300 ${borderGradientClass}`}
    >
      <div className="rounded-2xl p-6 md:p-8 backdrop-blur-md bg-[#0f0f0f]/90 flex flex-col justify-between h-full">
        <div>
          {project.badge && (
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-red-600/10 text-[#ff2a2a] border border-red-500/20 mb-4 w-fit">
              {project.badge}
            </span>
          )}

          <div className="flex items-baseline gap-4 mb-3">
            <span className="text-4xl md:text-5xl font-black text-white/10 font-serif italic select-none shrink-0">
              {project.number}
            </span>
            <h3 className="text-2xl md:text-3xl font-black text-white leading-tight">
              {project.title}
            </h3>
          </div>

          <p className="text-white/60 text-sm md:text-base leading-relaxed my-4">
            {project.description}
          </p>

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

        {/* Action Buttons: GitHub + 3 Power BI Pages */}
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

          {project.links?.demo && project.links.demo.trim() !== '' && (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold bg-[#ff2a2a] text-white hover:bg-red-600 transition-all duration-200 shadow-md shadow-red-500/20"
            >
              <span>Live Demo</span>
              <ExternalLinkIcon className="w-4 h-4 stroke-current fill-none" />
            </a>
          )}
        </div>

        {project.hasLivePowerBI && hasPowerBIPages && (
          <div ref={dashboardRef} className="mt-6">
            {renderDashboard(false)}
          </div>
        )}
      </div>

      {modalOpen && hasPowerBIPages && (
        <FullscreenDashboardModal
          reportTitle={project.title}
          pages={powerbiPages}
          activeIndex={activePageIdx}
          onSelect={setActivePageIdx}
          onClose={() => setModalOpen(false)}
        >
          {renderDashboard(true)}
        </FullscreenDashboardModal>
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
          A showcase of real-world data analytics solutions built with Python, MySQL, Excel, and multi-page Power BI dashboards.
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
