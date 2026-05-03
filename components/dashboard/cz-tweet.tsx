"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import useSWR from "swr"
import { Heart, Repeat2, MessageCircle, ExternalLink, RefreshCw } from "lucide-react"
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
  tweets: Tweet[]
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

// Firework particle component
function Firework({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <div 
      className="absolute pointer-events-none"
      style={{ left: x, top: y }}
    >
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 rounded-full animate-firework"
          style={{
            backgroundColor: color,
            transform: `rotate(${i * 30}deg) translateY(-20px)`,
            animationDelay: `${Math.random() * 0.2}s`,
          }}
        />
      ))}
    </div>
  )
}

export function CZTweet() {
  const [isHighlighted, setIsHighlighted] = useState(false)
  const [showFireworks, setShowFireworks] = useState(false)
  const [fireworkPositions, setFireworkPositions] = useState<{ x: number; y: number; color: string }[]>([])
  const lastSeenTweetIdRef = useRef<string | null>(null)
  const isFirstLoadRef = useRef(true)
  const highlightTimerRef = useRef<NodeJS.Timeout | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  
  // Firework colors
  const fireworkColors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#a855f7"]
  
  const { data, error, isLoading, isValidating, mutate } = useSWR<CZData>("/api/twitter/cz", fetcher, {
    refreshInterval: 60000,
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  })
  
  const handleRefresh = useCallback(() => {
    mutate(undefined, { revalidate: true })
  }, [mutate])

  useEffect(() => {
    const latestTweet = data?.tweets?.[0]
    if (!latestTweet?.id) return
    
    if (isFirstLoadRef.current) {
      lastSeenTweetIdRef.current = latestTweet.id
      isFirstLoadRef.current = false
      return
    }
    
    if (lastSeenTweetIdRef.current && latestTweet.id !== lastSeenTweetIdRef.current) {
      setIsHighlighted(true)
      
      // Trigger fireworks effect
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        const positions = []
        for (let i = 0; i < 5; i++) {
          positions.push({
            x: Math.random() * (rect.width - 40) + 20,
            y: Math.random() * (rect.height - 40) + 20,
            color: fireworkColors[Math.floor(Math.random() * fireworkColors.length)]
          })
        }
        setFireworkPositions(positions)
        setShowFireworks(true)
        
        // Hide fireworks after animation
        setTimeout(() => {
          setShowFireworks(false)
          setFireworkPositions([])
        }, 2000)
      }
      
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
      }
      highlightTimerRef.current = setTimeout(() => {
        setIsHighlighted(false)
      }, 10 * 60 * 1000)
    }
    
    lastSeenTweetIdRef.current = latestTweet.id
  }, [data?.tweets])
  
  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  const tweets = data?.tweets || []
  const hasError = error || data?.error

  const getTweetTypeLabel = (type?: string) => {
    if (type === "retweet") return "转发"
    if (type === "quote") return "引用"
    return null
  }

  return (
    <div 
      ref={containerRef}
      className={cn(
        "h-full flex flex-col rounded-lg border p-2 transition-all relative overflow-hidden",
        isHighlighted 
          ? "bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.4)]" 
          : "bg-gradient-to-r from-amber-950/20 to-yellow-950/10 border-amber-800/30"
      )}
    >
      {/* Fireworks effect */}
      {showFireworks && fireworkPositions.map((pos, idx) => (
        <Firework key={idx} x={pos.x} y={pos.y} color={pos.color} />
      ))}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium">
          <div className={cn(
            "w-5 h-5 rounded-full flex items-center justify-center",
            isHighlighted ? "bg-yellow-500" : "bg-amber-600"
          )}>
            <span className="text-[10px] font-bold text-white">CZ</span>
          </div>
          <span className="text-amber-500 font-semibold">CZ</span>
          <span className="text-[9px] text-muted-foreground">@cz_binance</span>
          <span className="text-[9px] px-1 py-0.5 rounded bg-amber-500/20 text-amber-400">
            {tweets.length}条
          </span>
          {isHighlighted && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-500 font-bold animate-pulse">
              新推文!
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5"
            onClick={handleRefresh}
            disabled={isLoading || isValidating}
          >
            <RefreshCw className={cn("w-3 h-3", (isLoading || isValidating) && "animate-spin")} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5"
            onClick={() => window.open("https://twitter.com/cz_binance", "_blank")}
          >
            <ExternalLink className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5">
        {isLoading && tweets.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
            加载中...
          </div>
        ) : hasError && tweets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-xs gap-2">
            <span>获取推文失败</span>
            <Button variant="outline" size="sm" onClick={() => mutate()}>
              重试
            </Button>
          </div>
        ) : tweets.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
            暂无推文
          </div>
        ) : (
          tweets.map((tweet, index) => (
            <div 
              key={tweet.id}
              className={cn(
                "rounded-md border p-1.5 cursor-pointer transition-all",
                index === 0 && isHighlighted 
                  ? "border-yellow-500 bg-yellow-500/10" 
                  : "bg-amber-950/20 border-amber-800/30 hover:border-amber-500/50"
              )}
              onClick={() => window.open(`https://twitter.com/cz_binance/status/${tweet.id}`, "_blank")}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-[9px] text-muted-foreground">{formatRelativeTime(tweet.createdAt)}</span>
                {tweet.type && getTweetTypeLabel(tweet.type) && (
                  <span className="text-[8px] px-1 py-0.5 rounded bg-amber-500/20 text-amber-400">
                    {getTweetTypeLabel(tweet.type)}
                  </span>
                )}
                {index === 0 && isHighlighted && (
                  <span className="text-[8px] px-1 py-0.5 rounded bg-yellow-500/20 text-yellow-500 font-bold animate-pulse">
                    新!
                  </span>
                )}
                <span className="ml-auto flex items-center gap-0.5 text-[9px] text-muted-foreground">
                  <Heart className="w-2.5 h-2.5" />
                  {formatNumber(tweet.likes)}
                </span>
              </div>
              <p className="text-[11px] text-foreground leading-relaxed line-clamp-2">
                {tweet.text}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="mt-1 pt-1 border-t border-amber-800/30 text-[9px] text-muted-foreground flex justify-between">
        <span className="flex items-center gap-1">
          <span className={cn(
            "w-1.5 h-1.5 rounded-full",
            isHighlighted ? "bg-yellow-500 animate-pulse" : "bg-amber-500"
          )} />
          监测中
        </span>
        {data?.updatedAt && (
          <span>更新: {new Date(data.updatedAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
        )}
      </div>
    </div>
  )
}
