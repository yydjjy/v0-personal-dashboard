"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface MarketInfo {
  name: string
  status: "open" | "closed" | "pre" | "post"
  label: string
}

function getMarketStatus(): MarketInfo[] {
  const now = new Date()
  const utcHours = now.getUTCHours()
  const utcMinutes = now.getUTCMinutes()
  const utcDay = now.getUTCDay()
  
  // Convert to local market times
  const isWeekend = utcDay === 0 || utcDay === 6
  
  // US Market: 9:30 AM - 4:00 PM EST (14:30 - 21:00 UTC)
  const usOpen = utcHours > 14 || (utcHours === 14 && utcMinutes >= 30)
  const usClose = utcHours < 21
  const usMarketOpen = !isWeekend && usOpen && usClose
  const usPreMarket = !isWeekend && utcHours >= 9 && utcHours < 14
  const usPostMarket = !isWeekend && utcHours >= 21 && utcHours < 25
  
  // A股: 9:30 AM - 3:00 PM CST (1:30 - 7:00 UTC)
  const aShareOpen = utcHours >= 1 && utcHours < 7
  const aShareMarketOpen = !isWeekend && aShareOpen
  
  // 港股: 9:30 AM - 4:00 PM HKT (1:30 - 8:00 UTC)
  const hkOpen = utcHours >= 1 && utcHours < 8
  const hkMarketOpen = !isWeekend && hkOpen

  return [
    {
      name: "美股",
      status: usMarketOpen ? "open" : usPreMarket ? "pre" : usPostMarket ? "post" : "closed",
      label: usMarketOpen ? "交易中" : usPreMarket ? "盘前" : usPostMarket ? "盘后" : "收盘"
    },
    {
      name: "A股",
      status: aShareMarketOpen ? "open" : "closed",
      label: aShareMarketOpen ? "交易中" : "收盘"
    },
    {
      name: "港股",
      status: hkMarketOpen ? "open" : "closed",
      label: hkMarketOpen ? "交易中" : "收盘"
    },
    {
      name: "Crypto",
      status: "open",
      label: "24/7"
    }
  ]
}

export function MarketStatus() {
  const [markets, setMarkets] = useState<MarketInfo[]>(getMarketStatus())

  useEffect(() => {
    const timer = setInterval(() => {
      setMarkets(getMarketStatus())
    }, 60000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex items-center gap-3">
      {markets.map((market) => (
        <div key={market.name} className="flex items-center gap-1.5">
          <span className={cn(
            "w-1.5 h-1.5 rounded-full",
            market.status === "open" ? "bg-emerald-500 animate-pulse" :
            market.status === "pre" || market.status === "post" ? "bg-amber-500" :
            "bg-red-500"
          )} />
          <span className="text-xs text-muted-foreground">{market.name}</span>
          <span className={cn(
            "text-xs font-medium",
            market.status === "open" ? "text-emerald-500" :
            market.status === "pre" || market.status === "post" ? "text-amber-500" :
            "text-red-500"
          )}>
            {market.label}
          </span>
        </div>
      ))}
    </div>
  )
}
