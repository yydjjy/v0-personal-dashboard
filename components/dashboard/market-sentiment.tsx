"use client"

import useSWR from "swr"
import { Gauge, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

interface SentimentData {
  fearGreed: {
    value: number
    classification: string
    timestamp: string
  }
  vix: {
    value: number
    change: number
  }
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

function getFearGreedColor(value: number): string {
  if (value <= 25) return "text-red-500"
  if (value <= 45) return "text-orange-500"
  if (value <= 55) return "text-yellow-500"
  if (value <= 75) return "text-lime-500"
  return "text-emerald-500"
}

function getFearGreedBg(value: number): string {
  if (value <= 25) return "bg-red-500"
  if (value <= 45) return "bg-orange-500"
  if (value <= 55) return "bg-yellow-500"
  if (value <= 75) return "bg-lime-500"
  return "bg-emerald-500"
}

function getVixLevel(value: number): { label: string; color: string } {
  if (value < 15) return { label: "低波动", color: "text-emerald-500" }
  if (value < 20) return { label: "正常", color: "text-yellow-500" }
  if (value < 25) return { label: "较高", color: "text-orange-500" }
  if (value < 30) return { label: "高波动", color: "text-red-500" }
  return { label: "极端恐慌", color: "text-red-600" }
}

export function MarketSentiment() {
  const { data } = useSWR<SentimentData>("/api/sentiment", fetcher, {
    refreshInterval: 300000, // 5分钟刷新
    fallbackData: {
      fearGreed: { value: 50, classification: "中性", timestamp: new Date().toISOString() },
      vix: { value: 18.5, change: 0 },
    },
  })

  const fearGreed = data?.fearGreed || { value: 50, classification: "中性" }
  const vix = data?.vix || { value: 18.5, change: 0 }
  const vixLevel = getVixLevel(vix.value)

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-3">
        <Gauge className="w-4 h-4 text-purple-500" />
        <span className="text-sm font-medium text-foreground">市场情绪</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Fear & Greed Index */}
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground">恐惧贪婪指数</div>
          <div className="flex items-center gap-2">
            <div className={cn("text-2xl font-bold font-mono", getFearGreedColor(fearGreed.value))}>
              {fearGreed.value}
            </div>
            <div className={cn("text-xs px-1.5 py-0.5 rounded", getFearGreedBg(fearGreed.value), "text-white")}>
              {fearGreed.classification}
            </div>
          </div>
          {/* Progress bar */}
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className={cn("h-full transition-all duration-500", getFearGreedBg(fearGreed.value))}
              style={{ width: `${fearGreed.value}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>恐惧</span>
            <span>贪婪</span>
          </div>
        </div>

        {/* VIX Index */}
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            VIX 恐慌指数
          </div>
          <div className="flex items-center gap-2">
            <div className={cn("text-2xl font-bold font-mono", vixLevel.color)}>
              {vix.value.toFixed(2)}
            </div>
            <div className="flex flex-col">
              <span className={cn("text-xs", vixLevel.color)}>{vixLevel.label}</span>
              <span className={cn("text-xs flex items-center gap-0.5", vix.change >= 0 ? "text-red-500" : "text-emerald-500")}>
                {vix.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {vix.change >= 0 ? "+" : ""}{vix.change.toFixed(2)}%
              </span>
            </div>
          </div>
          {/* VIX gauge */}
          <div className="flex gap-0.5">
            {[15, 20, 25, 30, 40].map((threshold, i) => (
              <div 
                key={threshold}
                className={cn(
                  "h-1.5 flex-1 rounded-sm",
                  vix.value >= (i === 0 ? 0 : [0, 15, 20, 25, 30][i]) 
                    ? ["bg-emerald-500", "bg-yellow-500", "bg-orange-500", "bg-red-500", "bg-red-600"][i]
                    : "bg-muted"
                )}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>平静</span>
            <span>恐慌</span>
          </div>
        </div>
      </div>
    </div>
  )
}
