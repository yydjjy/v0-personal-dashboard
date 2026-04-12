"use client"

import { ExternalLink, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"

const POLYMARKET_URL = "https://polystrike.xyz/counters"

export function PolymarketEmbed() {
  const openPolystrike = () => {
    window.open(
      POLYMARKET_URL,
      "Polystrike",
      "width=1200,height=800,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes"
    )
  }

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/50 bg-card/50">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-500" />
          <span className="text-sm font-medium text-foreground">Polystrike</span>
          <span className="text-xs text-muted-foreground">Polymarket数据</span>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center p-4 text-center gap-4">
        <div className="text-muted-foreground text-sm">
          查看Polymarket预测市场数据和计数器
        </div>
        <Button
          variant="default"
          size="sm"
          onClick={openPolystrike}
          className="gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          打开 Polystrike
        </Button>
        <p className="text-xs text-muted-foreground">
          点击按钮在新窗口中打开
        </p>
      </div>
    </div>
  )
}
