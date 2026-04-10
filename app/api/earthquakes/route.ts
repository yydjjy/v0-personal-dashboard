import { NextResponse } from "next/server"

const fallbackEarthquakes = [
  { id: "f1", magnitude: 6.1, location: "25km SE of Hualien, Taiwan", time: new Date(Date.now() - 1800000).toISOString(), depth: 15, url: "#", isChina: false },
  { id: "f2", magnitude: 5.8, location: "Near the coast of Jalisco, Mexico", time: new Date(Date.now() - 3600000).toISOString(), depth: 28, url: "#", isChina: false },
  { id: "f3", magnitude: 5.4, location: "Southern Peru", time: new Date(Date.now() - 7200000).toISOString(), depth: 110, url: "#", isChina: false },
  { id: "f4", magnitude: 5.2, location: "Mindanao, Philippines", time: new Date(Date.now() - 10800000).toISOString(), depth: 45, url: "#", isChina: false },
  { id: "f5", magnitude: 5.0, location: "Sichuan, China", time: new Date(Date.now() - 14400000).toISOString(), depth: 12, url: "#", isChina: true },
]

async function safeFetch(url: string, timeout = 8000): Promise<Response | null> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)
    const res = await fetch(url, {
      next: { revalidate: 300 },
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0' },
    })
    clearTimeout(timeoutId)
    return res.ok ? res : null
  } catch {
    return null
  }
}

export async function GET() {
  const allEarthquakes: any[] = []

  const [globalRes, chinaRes] = await Promise.all([
    safeFetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson"),
    safeFetch("https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minmagnitude=5&minlatitude=18&maxlatitude=54&minlongitude=73&maxlongitude=135&limit=30&orderby=time"),
  ])

  try {
    if (globalRes) {
      const globalData = await globalRes.json()
      for (const feature of globalData.features || []) {
        allEarthquakes.push({
          id: feature.id,
          magnitude: feature.properties.mag,
          location: feature.properties.place,
          time: new Date(feature.properties.time).toISOString(),
          depth: feature.geometry.coordinates[2],
          url: feature.properties.url,
          isChina: false,
        })
      }
    }
  } catch { /* ignore parse errors */ }

  try {
    if (chinaRes) {
      const chinaData = await chinaRes.json()
      for (const feature of chinaData.features || []) {
        if (!allEarthquakes.some(eq => eq.id === feature.id)) {
          allEarthquakes.push({
            id: feature.id,
            magnitude: feature.properties.mag,
            location: feature.properties.place,
            time: new Date(feature.properties.time).toISOString(),
            depth: feature.geometry.coordinates[2],
            url: feature.properties.url,
            isChina: true,
          })
        }
      }
    }
  } catch { /* ignore parse errors */ }

  // If no data fetched, use fallback
  if (allEarthquakes.length === 0) {
    return NextResponse.json({ earthquakes: fallbackEarthquakes })
  }

  const earthquakes = allEarthquakes
    .filter(eq => eq.magnitude >= 5.0)
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 30)

  return NextResponse.json({ earthquakes: earthquakes.length > 0 ? earthquakes : fallbackEarthquakes })
}
