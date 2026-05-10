"use client"

import useSWR from "swr"
import { Activity, MapPin, ExternalLink } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Earthquake {
  id: string
  magnitude: number
  location: string
  time: string
  depth: number
  url: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function getMagnitudeColor(magnitude: number): string {
  if (magnitude >= 6) return "text-red-500 bg-red-500/10"
  if (magnitude >= 5) return "text-orange-500 bg-orange-500/10"
  if (magnitude >= 4) return "text-yellow-500 bg-yellow-500/10"
  return "text-green-500 bg-green-500/10"
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000)

  if (diffInMinutes < 1) return "刚刚"
  if (diffInMinutes < 60) return `${diffInMinutes}分钟前`
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}小时前`
  return `${Math.floor(diffInMinutes / 1440)}天前`
}

export function EarthquakeWidget() {
  const { data } = useSWR<{ earthquakes: Earthquake[] }>(
    "/api/earthquakes",
    fetcher,
    { refreshInterval: 300000 } // Refresh every 5 minutes
  )

  const earthquakes = data?.earthquakes || []

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center gap-2 px-2 py-1.5 border-b border-border/50 bg-card/50">
        <Activity className="w-3 h-3 text-red-500" />
        <span className="text-xs font-medium text-foreground">全球地震</span>
        <span className="text-xs text-muted-foreground ml-auto">USGS</span>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-1.5 space-y-1">
          {earthquakes.length === 0 ? (
            <div className="text-center text-muted-foreground py-4 text-xs">加载中...</div>
          ) : (
            earthquakes.map((eq) => (
              <a
                key={eq.id}
                href={eq.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-1.5 p-1 rounded bg-card/30 hover:bg-card/50 transition-colors group"
              >
                <div className={`flex-shrink-0 px-1 py-0.5 rounded text-xs font-bold ${getMagnitudeColor(eq.magnitude)}`}>
                  M{eq.magnitude.toFixed(1)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-2.5 h-2.5 text-muted-foreground flex-shrink-0" />
                    <span className="text-xs text-foreground truncate">{eq.location}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">{formatTimeAgo(eq.time)}</span>
                    <span className="text-xs text-muted-foreground">深度{eq.depth.toFixed(0)}km</span>
                  </div>
                </div>
                <ExternalLink className="w-2.5 h-2.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              </a>
            ))
          )}
        </div>
      </ScrollArea>
      <div className="px-2 py-0.5 border-t border-border/50 bg-card/30">
        <p className="text-xs text-muted-foreground text-center">
          过去24小时 M2.5+
        </p>
      </div>
    </div>
  )
}
