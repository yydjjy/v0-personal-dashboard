import { NextResponse } from "next/server"

const WHITE_HOUSE_USERNAME = "WhiteHouse"
const CACHE_TTL_MS = 5 * 60 * 1000
const XTRACKER_USER_URL = `https://xtracker.polymarket.com/api/users/${WHITE_HOUSE_USERNAME}`
const TARGET_WINDOW_START = "2026-06-02T16:00:00.000Z" // June 2, 12:00 PM ET
const TARGET_WINDOW_END = "2026-06-09T16:00:00.000Z" // June 9, 12:00 PM ET

interface DailyStat {
  date: string
  count: number
  cumulative?: number
}

interface XTrackerTracking {
  id: string
  title: string
  startDate: string
  endDate: string
  isActive: boolean
}

interface XTrackerStatsEntry {
  date: string
  count: number
  cumulative?: number
}

interface XTrackerSummary {
  title: string
  startDate: string
  endDate: string
  total: number
  dailyStats: DailyStat[]
  lastSync?: string
}

let cache = {
  summary: null as XTrackerSummary | null,
  lastFetchTime: 0,
}

async function fetchJson(url: string) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 10000)

  try {
    const res = await fetch(url, {
      signal: controller.signal,
    })

    clearTimeout(timeoutId)
    if (!res.ok) throw new Error(`Fetch failed ${res.status}`)
    return await res.json()
  } catch (error) {
    clearTimeout(timeoutId)
    throw error
  }
}

function etDateString(isoDate: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(isoDate))
}

function chooseTracking(trackings: XTrackerTracking[]): XTrackerTracking | null {
  // Pin this widget to the same Polymarket/XTracker window the user referenced:
  // June 2, 12:00 PM ET → June 9, 2026, 12:00 PM ET.
  const target = trackings.find((tracking) => {
    const startMatches = tracking.startDate === TARGET_WINDOW_START
    const endDiff = Math.abs(new Date(tracking.endDate).getTime() - new Date(TARGET_WINDOW_END).getTime())
    return startMatches && endDiff <= 60 * 1000
  })
  if (target) return target

  // Fallback: newest started active tracking, but not a future market.
  const now = Date.now()
  return [...trackings]
    .filter((tracking) => tracking.isActive && new Date(tracking.startDate).getTime() <= now)
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0] || null
}

function aggregateHourlyToEtDays(hourlyStats: XTrackerStatsEntry[]): DailyStat[] {
  const byDay: Record<string, number> = {}
  const cumulativeByDay: Record<string, number> = {}

  for (const entry of hourlyStats) {
    const day = etDateString(entry.date)
    byDay[day] = (byDay[day] || 0) + (entry.count || 0)
    if (typeof entry.cumulative === "number") cumulativeByDay[day] = entry.cumulative
  }

  return Object.keys(byDay)
    .sort()
    .map((date) => ({
      date,
      count: byDay[date],
      cumulative: cumulativeByDay[date],
    }))
}

async function fetchXTrackerSummary(): Promise<XTrackerSummary> {
  const userPayload = await fetchJson(XTRACKER_USER_URL)
  const userData = userPayload?.data
  const tracking = chooseTracking(userData?.trackings || [])
  if (!tracking) throw new Error("No WhiteHouse XTracker tracking found")

  const trackingPayload = await fetchJson(`https://xtracker.polymarket.com/api/trackings/${tracking.id}?includeStats=true`)
  const stats = trackingPayload?.data?.stats || {}
  const hourlyStats = (stats.daily || []) as XTrackerStatsEntry[]

  return {
    title: tracking.title,
    startDate: tracking.startDate,
    endDate: tracking.endDate,
    total: stats.total || 0,
    dailyStats: aggregateHourlyToEtDays(hourlyStats),
    lastSync: userData?.lastSync,
  }
}

export async function GET() {
  const now = new Date()
  const cacheAge = now.getTime() - cache.lastFetchTime

  if (cache.summary && cacheAge < CACHE_TTL_MS) {
    return NextResponse.json({
      username: WHITE_HOUSE_USERNAME,
      marketTitle: cache.summary.title,
      windowStart: cache.summary.startDate,
      windowEnd: cache.summary.endDate,
      marketTotal: cache.summary.total,
      todayDate: cache.summary.dailyStats[cache.summary.dailyStats.length - 1]?.date || "",
      todayCount: cache.summary.total,
      dailyStats: cache.summary.dailyStats,
      source: "xtracker",
      lastSync: cache.summary.lastSync,
      updatedAt: new Date(cache.lastFetchTime).toISOString(),
      cached: true,
    })
  }

  try {
    const summary = await fetchXTrackerSummary()
    cache = { summary, lastFetchTime: now.getTime() }

    return NextResponse.json({
      username: WHITE_HOUSE_USERNAME,
      marketTitle: summary.title,
      windowStart: summary.startDate,
      windowEnd: summary.endDate,
      marketTotal: summary.total,
      todayDate: summary.dailyStats[summary.dailyStats.length - 1]?.date || "",
      todayCount: summary.total,
      dailyStats: summary.dailyStats,
      source: "xtracker",
      lastSync: summary.lastSync,
      updatedAt: new Date().toISOString(),
      cached: false,
    })
  } catch (error) {
    if (cache.summary) {
      return NextResponse.json({
        username: WHITE_HOUSE_USERNAME,
        marketTitle: cache.summary.title,
        windowStart: cache.summary.startDate,
        windowEnd: cache.summary.endDate,
        marketTotal: cache.summary.total,
        todayDate: cache.summary.dailyStats[cache.summary.dailyStats.length - 1]?.date || "",
        todayCount: cache.summary.total,
        dailyStats: cache.summary.dailyStats,
        source: "xtracker",
        lastSync: cache.summary.lastSync,
        updatedAt: new Date(cache.lastFetchTime).toISOString(),
        cached: true,
        stale: true,
      })
    }

    return NextResponse.json({ error: "Failed to fetch WhiteHouse XTracker stats" }, { status: 500 })
  }
}
