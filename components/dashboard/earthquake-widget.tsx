"use client"

import React from "react"

import { useEffect, useRef, useState } from "react"
import useSWR from "swr"
import { Activity, MapPin, ExternalLink } from "lucide-react"

interface Earthquake {
  id: string
  magnitude: number
  location: string
  time: string
  depth: number
  url: string
  isChina?: boolean
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function getMagnitudeColor(magnitude: number): string {
  if (magnitude >= 7) return "text-red-600 bg-red-500/20"
  if (magnitude >= 6) return "text-red-500 bg-red-500/15"
  if (magnitude >= 5) return "text-orange-500 bg-orange-500/15"
  if (magnitude >= 4) return "text-yellow-500 bg-yellow-500/15"
  return "text-green-500 bg-green-500/15"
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
  const scrollRef = useRef<HTMLDivElement>(null)
  const [isUserScrolling, setIsUserScrolling] = useState(false)
  const userScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  const { data } = useSWR<{ earthquakes: Earthquake[] }>(
    "/api/earthquakes",
    fetcher,
    { refreshInterval: 120000 }
  )

  const earthquakes = data?.earthquakes || []

  // Handle mouse wheel scroll
  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation()
    setIsUserScrolling(true)
    
    // Clear existing timeout
    if (userScrollTimeoutRef.current) {
      clearTimeout(userScrollTimeoutRef.current)
    }
    
    // Resume auto-scroll after 3 seconds of no user interaction
    userScrollTimeoutRef.current = setTimeout(() => {
      setIsUserScrolling(false)
    }, 3000)
  }

  // Auto-scroll effect
  useEffect(() => {
    const container = scrollRef.current
    if (!container || earthquakes.length <= 3) return

    let scrollPosition = container.scrollTop
    const scrollSpeed = 0.5
    let isPaused = false
    let animationId: number

    const scroll = () => {
      if (!isPaused && !isUserScrolling && container) {
        scrollPosition += scrollSpeed
        if (scrollPosition >= container.scrollHeight - container.clientHeight) {
          scrollPosition = 0
        }
        container.scrollTop = scrollPosition
      }
      animationId = requestAnimationFrame(scroll)
    }

    const handleMouseEnter = () => { isPaused = true }
    const handleMouseLeave = () => { 
      isPaused = false
      scrollPosition = container.scrollTop
    }

    container.addEventListener("mouseenter", handleMouseEnter)
    container.addEventListener("mouseleave", handleMouseLeave)
    animationId = requestAnimationFrame(scroll)

    return () => {
      cancelAnimationFrame(animationId)
      container.removeEventListener("mouseenter", handleMouseEnter)
      container.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [earthquakes, isUserScrolling])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (userScrollTimeoutRef.current) {
        clearTimeout(userScrollTimeoutRef.current)
      }
    }
  }, [])

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border/50 bg-card/50">
        <Activity className="w-4 h-4 text-red-500 animate-pulse" />
        <span className="text-sm font-medium text-foreground">全球地震监测</span>
        <span className="text-xs text-muted-foreground ml-auto">M4.0+ | USGS</span>
      </div>
      <div 
        ref={scrollRef}
        onWheel={handleWheel}
        className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin"
        style={{ scrollBehavior: isUserScrolling ? "smooth" : "auto" }}
      >
        {earthquakes.length === 0 ? (
          <div className="text-center text-muted-foreground py-4 text-sm">加载中...</div>
        ) : (
          earthquakes.map((eq) => (
            <a
              key={eq.id}
              href={eq.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2 p-2 rounded-lg bg-background/30 hover:bg-background/50 transition-colors group"
            >
              <div className={`flex-shrink-0 px-1.5 py-0.5 rounded text-xs font-bold ${getMagnitudeColor(eq.magnitude)}`}>
                M{eq.magnitude.toFixed(1)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm text-foreground truncate">{eq.location}</span>
                  {eq.isChina && (
                    <span className="text-xs px-1 rounded bg-red-500/20 text-red-400 flex-shrink-0">中国</span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-xs text-muted-foreground">{formatTimeAgo(eq.time)}</span>
                  <span className="text-xs text-muted-foreground">深度 {eq.depth.toFixed(0)}km</span>
                </div>
              </div>
              <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-1" />
            </a>
          ))
        )}
      </div>
      <div className="px-3 py-1.5 border-t border-border/50 bg-card/30">
        <p className="text-xs text-muted-foreground text-center">
          过去7天 M4.0以上地震 | 鼠标滚轮可手动滚动
        </p>
      </div>
    </div>
  )
}
