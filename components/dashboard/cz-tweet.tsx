"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import useSWR from "swr"
import { Twitter, Heart, Repeat2, MessageCircle, ExternalLink, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Tweet {
  id: string
  text: string
  createdAt: string
  likes: number
  retweets: number
  replies: number
  type?: "original" | "retweet" | "quote"
}

interface CZData {
  tweet: Tweet | null
  isNew: boolean
  updatedAt: string
  error?: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M"
  if (num >= 1000) return (num / 1000).toFixed(1) + "K"
  return num.toString()
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return "刚刚"
  if (diffMins < 60) return `${diffMins}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 7) return `${diffDays}天前`
  return date.toLocaleDateString("zh-CN", { month: "short", day: "numeric" })
}

export function CZTweet() {
  const [isHighlighted, setIsHighlighted] = useState(false)
  const lastSeenTweetIdRef = useRef<string | null>(null)
  const isFirstLoadRef = useRef(true)
  const highlightTimerRef = useRef<NodeJS.Timeout | null>(null)
  
  const { data, error, isLoading, isValidating, mutate } = useSWR<CZData>("/api/twitter/cz", fetcher, {
    refreshInterval: 60000, // Check every 60 seconds (server caches for 60s)
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  })
  
  const handleRefresh = useCallback(() => {
    mutate(undefined, { revalidate: true })
  }, [mutate])

  // Check for new tweets
  useEffect(() => {
    if (!data?.tweet?.id) return
    
    if (isFirstLoadRef.current) {
      lastSeenTweetIdRef.current = data.tweet.id
      isFirstLoadRef.current = false
      return
    }
    
    if (lastSeenTweetIdRef.current && data.tweet.id !== lastSeenTweetIdRef.current) {
      // New tweet detected!
      setIsHighlighted(true)
      
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
      }
      // Keep highlight for 10 minutes
      highlightTimerRef.current = setTimeout(() => {
        setIsHighlighted(false)
      }, 10 * 60 * 1000)
    }
    
    lastSeenTweetIdRef.current = data.tweet.id
  }, [data?.tweet?.id])
  
  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  const tweet = data?.tweet
  const hasError = error || data?.error

  const getTweetTypeLabel = (type?: string) => {
    if (type === "retweet") return "转发"
    if (type === "quote") return "引用"
    return null
  }

  // Simple sparkline component
  const Sparkline = () => {
    const points = [3, 5, 4, 6, 4, 5, 7, 5, 6, 4, 5, 6]
    const max = Math.max(...points)
    const min = Math.min(...points)
    const range = max - min || 1
    const width = 80
    const height = 24
    const pathData = points.map((p, i) => {
      const x = (i / (points.length - 1)) * width
      const y = height - ((p - min) / range) * height
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    }).join(' ')
    
    return (
      <svg width={width} height={height} className="text-amber-500">
        <path d={pathData} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  return (
    <div className={cn(
      "h-full flex flex-col rounded-lg border p-3 transition-all",
      isHighlighted 
        ? "bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.4)]" 
        : "bg-card/30 border-border/50"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-6 h-6 rounded-full flex items-center justify-center",
            isHighlighted ? "bg-yellow-500" : "bg-amber-600"
          )}>
            <span className="text-[10px] font-bold text-white">CZ</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold">CZ Binance 推文监</span>
              <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500 font-medium">今日4</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] text-emerald-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            LIVE
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={handleRefresh}
            disabled={isLoading || isValidating}
          >
            <RefreshCw className={cn("w-3 h-3", (isLoading || isValidating) && "animate-spin")} />
          </Button>
        </div>
      </div>

      {/* Sparkline */}
      <div className="mb-2">
        <Sparkline />
      </div>

      {/* Tweets List */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {isLoading && !tweet ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
            加载中...
          </div>
        ) : hasError && !tweet ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-xs gap-2">
            <span>获取推文失败</span>
            <Button variant="outline" size="sm" onClick={() => mutate()}>
              重试
            </Button>
          </div>
        ) : !tweet ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
            暂无推文
          </div>
        ) : (
          <div 
            className={cn(
              "rounded-md border p-2 cursor-pointer transition-all hover:bg-card/50",
              isHighlighted 
                ? "border-yellow-500 bg-yellow-500/10" 
                : "border-border/30 hover:border-amber-500/50"
            )}
            onClick={() => window.open(`https://twitter.com/cz_binance/status/${tweet.id}`, "_blank")}
          >
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground mb-1">
              <span>最新 · {formatRelativeTime(tweet.createdAt)}</span>
              {tweet?.type && getTweetTypeLabel(tweet.type) && (
                <span className="px-1 py-0.5 rounded bg-amber-500/20 text-amber-400">
                  {getTweetTypeLabel(tweet.type)}
                </span>
              )}
              {isHighlighted && (
                <span className="px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-500 font-bold animate-pulse">
                  新推文
                </span>
              )}
              <span className="ml-auto flex items-center gap-1">
                {formatNumber(tweet.likes)}
                <Heart className="w-3 h-3" />
              </span>
            </div>
            <p className="text-xs text-foreground leading-relaxed line-clamp-2">
              {tweet.text}
            </p>
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="mt-2 pt-2 border-t border-border/30 flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
          <Twitter className="w-3 h-3" />
          话题关键词:
        </span>
        <div className="flex gap-1">
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">BNB</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400">listing</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400">launch</span>
        </div>
      </div>
    </div>
  )
}
