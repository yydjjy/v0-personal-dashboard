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
    refreshInterval: 30000, // Check every 30 seconds - since_id makes this cost-efficient
    revalidateOnFocus: false, // Don't refetch on focus to save API calls
    dedupingInterval: 15000,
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

  return (
    <div className={cn(
      "h-full flex flex-col rounded-lg border p-2 transition-all",
      isHighlighted 
        ? "bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.4)]" 
        : "bg-gradient-to-r from-amber-950/20 to-yellow-950/10 border-amber-800/30"
    )}>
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
          {tweet?.type && getTweetTypeLabel(tweet.type) && (
            <span className="text-[9px] px-1 py-0.5 rounded bg-amber-500/20 text-amber-400">
              {getTweetTypeLabel(tweet.type)}
            </span>
          )}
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

      <div className="flex-1 overflow-hidden">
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
              "rounded-md border p-2 cursor-pointer transition-all h-full flex flex-col",
              isHighlighted 
                ? "border-yellow-500 bg-yellow-500/10" 
                : "bg-amber-950/20 border-amber-800/30 hover:border-amber-500/50"
            )}
            onClick={() => window.open(`https://twitter.com/cz_binance/status/${tweet.id}`, "_blank")}
          >
            <p className="text-xs text-foreground leading-relaxed flex-1 overflow-hidden line-clamp-3">
              {tweet.text}
            </p>
            <div className="flex items-center gap-3 mt-2 text-muted-foreground text-[10px]">
              <span className="flex items-center gap-0.5">
                <Heart className="w-3 h-3" />
                {formatNumber(tweet.likes)}
              </span>
              <span className="flex items-center gap-0.5">
                <Repeat2 className="w-3 h-3" />
                {formatNumber(tweet.retweets)}
              </span>
              <span className="flex items-center gap-0.5">
                <MessageCircle className="w-3 h-3" />
                {formatNumber(tweet.replies)}
              </span>
              <span className="ml-auto">{formatRelativeTime(tweet.createdAt)}</span>
            </div>
          </div>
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
