"use client"

import { useState } from "react"
import { ExternalLink, ShoppingCart, BookOpen, Link2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PriceDistribution {
  range: string
  value: number
  isCenter?: boolean
}

export function PolymarketTracker() {
  const [stats] = useState({
    weeklyTweets: 187,
    prediction: 268,
    centerRange: "260-279",
    timeLeft: "2d 13h",
    daysLeft: -81,
    optimalEV: 0.08,
    evRange: "220-239",
    totalCost: 0.94,
  })

  const [distribution] = useState<PriceDistribution[]>([
    { range: "<200", value: 0.02 },
    { range: "200-219", value: 0.05 },
    { range: "220-239", value: 0.12 },
    { range: "240-259", value: 0.18 },
    { range: "260-279", value: 0.52, isCenter: true },
    { range: "280-299", value: 0.08 },
    { range: "300+", value: 0.03 },
  ])

  const maxValue = Math.max(...distribution.map(d => d.value))

  return (
    <div className="h-full flex flex-col bg-card/30 border border-border/50 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">🐦</span>
          <span className="font-semibold">Elon Musk × Polymarket 联动</span>
          <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-500">实时监测</span>
        </div>
        <span className="text-xs text-muted-foreground">市场: April 28 - May 5, 2026</span>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        <div className="bg-card/50 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">本周已发推文</div>
          <div className="text-2xl font-bold text-emerald-500">{stats.weeklyTweets}</div>
          <div className="text-xs text-emerald-500">↑ 趋势正常</div>
        </div>
        <div className="bg-card/50 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">XTracker 预测目数</div>
          <div className="text-2xl font-bold text-sky-500">{stats.prediction}</div>
          <div className="text-xs text-muted-foreground">中心档: {stats.centerRange}</div>
        </div>
        <div className="bg-card/50 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">剩余时间</div>
          <div className="text-2xl font-bold text-purple-500">{stats.timeLeft}</div>
          <div className="text-xs text-muted-foreground">需再发 {stats.daysLeft} 条</div>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">最优策略 EV</div>
          <div className="text-2xl font-bold text-emerald-500">+${stats.optimalEV.toFixed(2)}</div>
          <div className="text-xs text-muted-foreground">{stats.evRange} 档</div>
        </div>
      </div>

      {/* Price Distribution Chart */}
      <div className="flex-1 mb-4">
        <div className="text-xs text-muted-foreground mb-2">各档位 YES 价格分布</div>
        <div className="flex items-end justify-between h-24 gap-1">
          {distribution.map((item) => (
            <div key={item.range} className="flex-1 flex flex-col items-center gap-1">
              <div 
                className={cn(
                  "w-full rounded-t transition-all",
                  item.isCenter ? "bg-emerald-500" : "bg-sky-500/60"
                )}
                style={{ height: `${(item.value / maxValue) * 100}%`, minHeight: '4px' }}
              />
              <span className="text-[9px] text-muted-foreground">{item.range}</span>
            </div>
          ))}
        </div>
        <div className="text-right text-[10px] text-muted-foreground mt-1">
          价格总和: ${stats.totalCost.toFixed(2)} ({'<'}$1 套利空间 +EV)
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
          <ShoppingCart className="w-4 h-4" />
          一键买入中心档 + 旁档
        </Button>
        <Button variant="outline" className="gap-2">
          <BookOpen className="w-4 h-4" />
          查看完整订单簿
        </Button>
        <Button variant="outline" className="gap-2" onClick={() => window.open("https://polymarket.com", "_blank")}>
          <Link2 className="w-4 h-4" />
          在 Polymarket 打开
        </Button>
      </div>
    </div>
  )
}
