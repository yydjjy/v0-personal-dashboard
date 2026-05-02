"use client"

import { useState, useEffect } from "react"
import { Sparkles, RefreshCw, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SummaryItem {
  text: string
  highlight?: string
  highlightColor?: "green" | "red" | "blue" | "yellow"
}

export function AISummary() {
  const [summaries, setSummaries] = useState<SummaryItem[]>([
    { text: "美股科技股普涨，", highlight: "TSLA +2.4%", highlightColor: "green" },
    { text: "马斯克昨夜发推 12 条，未触发异常告警" },
    { text: "Polymarket 推文市场中心档至 260-279" },
    { text: "BTC 在 $78K 上方盘整，ETH 持稳" },
  ])
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  const handleRefresh = () => {
    setIsRefreshing(true)
    // Simulate refresh
    setTimeout(() => {
      setIsRefreshing(false)
      setLastUpdate(new Date())
    }, 1000)
  }

  const getHighlightClass = (color?: string) => {
    switch (color) {
      case "green": return "text-emerald-500"
      case "red": return "text-red-500"
      case "blue": return "text-sky-500"
      case "yellow": return "text-amber-500"
      default: return "text-foreground"
    }
  }

  return (
    <div className="h-full flex flex-col bg-card/30 border border-border/50 rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-500" />
          <span className="text-sm font-medium">AI 昨夜今晨摘要</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={cn("w-3 h-3", isRefreshing && "animate-spin")} />
        </Button>
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto">
        {summaries.map((item, idx) => (
          <div key={idx} className="flex items-start gap-1.5 text-xs">
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">
              {item.text}
              {item.highlight && (
                <span className={cn("font-medium", getHighlightClass(item.highlightColor))}>
                  {item.highlight}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>

      <button className="mt-2 pt-2 border-t border-border/30 flex items-center gap-1 text-xs text-purple-500 hover:text-purple-400 transition-colors">
        <ChevronRight className="w-3 h-3" />
        <span>重新生成</span>
      </button>
    </div>
  )
}
