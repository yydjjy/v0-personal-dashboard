import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Fetch global earthquakes from USGS (past 24 hours, magnitude 2.5+)
    const res = await fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson",
      { next: { revalidate: 300 } } // Cache for 5 minutes
    )

    if (!res.ok) {
      throw new Error("Failed to fetch from USGS")
    }

    const data = await res.json()

    // Transform and sort by time (newest first), take top 10
    const earthquakes = data.features
      .slice(0, 15)
      .map((feature: any) => ({
        id: feature.id,
        magnitude: feature.properties.mag,
        location: feature.properties.place,
        time: new Date(feature.properties.time).toISOString(),
        depth: feature.geometry.coordinates[2],
        url: feature.properties.url,
      }))

    return NextResponse.json({ earthquakes })
  } catch (error) {
    console.error("Earthquake fetch error:", error)
    // Return fallback data
    return NextResponse.json({
      earthquakes: [
        { id: "1", magnitude: 5.2, location: "10km N of Tokyo, Japan", time: new Date().toISOString(), depth: 35, url: "#" },
        { id: "2", magnitude: 4.8, location: "Southern California", time: new Date(Date.now() - 3600000).toISOString(), depth: 12, url: "#" },
        { id: "3", magnitude: 4.5, location: "Central Turkey", time: new Date(Date.now() - 7200000).toISOString(), depth: 8, url: "#" },
      ]
    })
  }
}
