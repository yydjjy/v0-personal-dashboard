"use client"

import { useState, useRef, useEffect } from "react"
import useSWR from "swr"
import { Send, RefreshCw, ExternalLink, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TelegramMessage {
  id: string
  text: string
  date: string
}

interface TelegramData {
  messages: TelegramMessage[]
  updatedAt: string
  error?: string
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return "刚刚"
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  return `${days}天前`
}

function getMessageType(text: string): { type: string; color: string } | null {
  if (text.includes("每日情报") || text.includes("今日框架")) {
    return { type: "情报", color: "bg-blue-500/20 text-blue-400" }
  }
  if (text.includes("热门代币雷达")) {
    return { type: "代币", color: "bg-orange-500/20 text-orange-400" }
  }
  if (text.includes("宏观决策卡")) {
    return { type: "宏观", color: "bg-purple-500/20 text-purple-400" }
  }
  if (text.includes("群聊早报")) {
    return { type: "早报", color: "bg-green-500/20 text-green-400" }
  }
  return null
}

function MessageCard({ message, isNew }: { message: TelegramMessage; isNew?: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const msgType = getMessageType(message.text)
  const isLong = message.text.length > 300
  const displayText = expanded ? message.text : message.text.slice(0, 300)
  
  return (
    <div 
      className={cn(
        "rounded-md border p-2 transition-all",
        isNew 
          ? "border-cyan-500 bg-cyan-500/10 shadow-[0_0_10px_rgba(6,182,212,0.3)]" 
          : "border-border/30 bg-card/30 hover:border-cyan-500/50"
      )}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-[9px] text-muted-foreground">{formatRelativeTime(message.date)}</span>
        {msgType && (
          <span className={cn("text-[8px] px-1 py-0.5 rounded font-medium", msgType.color)}>
            {msgType.type}
          </span>
        )}
        {isNew && (
          <span className="text-[8px] px-1 py-0.5 rounded bg-cyan-500/20 text-cyan-400 font-bold animate-pulse">
            新!
          </span>
        )}
      </div>
      <p className="text-[11px] text-foreground leading-relaxed whitespace-pre-wrap">
        {displayText}
        {isLong && !expanded && "..."}
      </p>
      {isLong && (
        <Button
          variant="ghost"
          size="sm"
          className="h-5 px-1 mt-1 text-[10px] text-muted-foreground"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3 h-3 mr-0.5" />
              收起
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3 mr-0.5" />
              展开
            </>
          )}
        </Button>
      )}
    </div>
  )
}

export function TelegramFeed() {
  const [isHighlighted, setIsHighlighted] = useState(false)
  const lastSeenMsgIdRef = useRef<string | null>(null)
  const isFirstLoadRef = useRef(true)
  const highlightTimerRef = useRef<NodeJS.Timeout | null>(null)

  const { data, error, isLoading, isValidating, mutate } = useSWR<TelegramData>("/api/telegram", fetcher, {
    refreshInterval: 2 * 60 * 1000, // Check every 2 minutes
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  })

  useEffect(() => {
    const latestMsg = data?.messages?.[0]
    if (!latestMsg?.id) return
    
    if (isFirstLoadRef.current) {
      lastSeenMsgIdRef.current = latestMsg.id
      isFirstLoadRef.current = false
      return
    }
    
    if (lastSeenMsgIdRef.current && latestMsg.id !== lastSeenMsgIdRef.current) {
      setIsHighlighted(true)
      
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
      }
      highlightTimerRef.current = setTimeout(() => {
        setIsHighlighted(false)
      }, 5 * 60 * 1000)
    }
    
    lastSeenMsgIdRef.current = latestMsg.id
  }, [data?.messages])

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  const messages = data?.messages || []
  const hasError = error || data?.error

  const handleRefresh = async () => {
    // Force refresh with fresh data
    const freshData = await fetch("/api/telegram?refresh=1").then(r => r.json())
    mutate(freshData, { revalidate: false })
  }

  return (
    <div className={cn(
      "h-full flex flex-col rounded-lg border p-2 transition-all",
      isHighlighted 
        ? "bg-gradient-to-r from-cyan-500/20 to-blue-500/10 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.4)]" 
        : "bg-gradient-to-r from-cyan-950/20 to-blue-950/10 border-cyan-800/30"
    )}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium">
          <Send className="w-3.5 h-3.5 text-cyan-500" />
          <span className="text-cyan-500 font-semibold">Telegram</span>
          <span className="text-[9px] text-muted-foreground">@groupdigest</span>
          <span className="text-[9px] px-1 py-0.5 rounded bg-cyan-500/20 text-cyan-400">
            {messages.length}条
          </span>
          {isHighlighted && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-500 font-bold animate-pulse">
              新消息!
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
            onClick={() => window.open("https://t.me/groupdigest", "_blank")}
          >
            <ExternalLink className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5">
        {isLoading && messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
            加载中...
          </div>
        ) : hasError && messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-xs gap-2">
            <span>获取消息失败</span>
            <Button variant="outline" size="sm" onClick={() => mutate()}>
              重试
            </Button>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
            暂无消息
          </div>
        ) : (
          messages.slice(0, 5).map((msg, index) => (
            <MessageCard 
              key={msg.id} 
              message={msg} 
              isNew={index === 0 && isHighlighted}
            />
          ))
        )}
      </div>

      <div className="mt-1 pt-1 border-t border-cyan-800/30 text-[9px] text-muted-foreground flex justify-between">
        <span className="flex items-center gap-1">
          <span className={cn(
            "w-1.5 h-1.5 rounded-full",
            isHighlighted ? "bg-cyan-500 animate-pulse" : "bg-cyan-500/50"
          )} />
          wizz radar
        </span>
        {data?.updatedAt && (
          <span>更新: {new Date(data.updatedAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}</span>
        )}
      </div>
    </div>
  )
}
