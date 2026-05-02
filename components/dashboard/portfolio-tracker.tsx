"use client"

import { useState, useEffect } from "react"
import { Briefcase, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PortfolioItem {
  id: string
  symbol: string
  name: string
  type: "stock" | "crypto"
  quantity: number
  avgCost: number
  currentPrice?: number
  loading?: boolean
}

interface PortfolioSummary {
  totalValue: number
  totalCost: number
  totalPnL: number
  totalPnLPercent: number
}

export function PortfolioTracker() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Load portfolio from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("portfolio")
    if (saved) {
      const items = JSON.parse(saved) as PortfolioItem[]
      setPortfolio(items.map(item => ({ ...item, loading: true })))
    }
  }, [])

  // Fetch current prices
  useEffect(() => {
    const fetchPrices = async () => {
      const itemsToFetch = portfolio.filter(item => item.loading)
      if (itemsToFetch.length === 0) return

      const results = await Promise.all(
        itemsToFetch.map(async (item) => {
          try {
            const endpoint = item.type === "crypto" 
              ? `/api/crypto?ids=${item.symbol.toLowerCase()}`
              : `/api/stock?symbol=${item.symbol}`
            
            const res = await fetch(endpoint)
            if (res.ok) {
              const data = await res.json()
              const price = item.type === "crypto" 
                ? (Array.isArray(data) && data[0]?.price) || null
                : data.price
              
              return { ...item, currentPrice: price, name: data.name || item.name || item.symbol, loading: false }
            }
            return { ...item, loading: false }
          } catch {
            return { ...item, loading: false }
          }
        })
      )

      setPortfolio(prev => prev.map(item => {
        const updated = results.find(r => r.id === item.id)
        return updated || item
      }))
    }

    fetchPrices()
  }, [portfolio.filter(i => i.loading).map(i => i.id).join(",")])

  // Auto refresh every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setPortfolio(prev => prev.map(item => ({ ...item, loading: true })))
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  const handleRefresh = () => {
    setIsRefreshing(true)
    setPortfolio(prev => prev.map(item => ({ ...item, loading: true })))
    setTimeout(() => setIsRefreshing(false), 1000)
  }

  // Calculate summary
  const summary: PortfolioSummary = portfolio.reduce((acc, item) => {
    if (!item.currentPrice) return acc
    const value = item.quantity * item.currentPrice
    const cost = item.quantity * item.avgCost
    return {
      totalValue: acc.totalValue + value,
      totalCost: acc.totalCost + cost,
      totalPnL: acc.totalPnL + (value - cost),
      totalPnLPercent: 0,
    }
  }, { totalValue: 0, totalCost: 0, totalPnL: 0, totalPnLPercent: 0 })
  
  summary.totalPnLPercent = summary.totalCost > 0 ? ((summary.totalValue - summary.totalCost) / summary.totalCost) * 100 : 0

  const formatMoney = (value: number, showSymbol: boolean = true) => {
    const abs = Math.abs(value)
    const prefix = value < 0 ? "-" : ""
    const symbol = showSymbol ? "$" : ""
    if (abs >= 1000000) return `${prefix}${symbol}${(abs / 1000000).toFixed(2)}M`
    if (abs >= 1000) return `${prefix}${symbol}${(abs / 1000).toFixed(2)}K`
    return `${prefix}${symbol}${abs.toFixed(2)}`
  }

  // Mini portfolio sparkline
  const PortfolioSparkline = () => {
    const points = [85, 90, 88, 95, 92, 98, 96, 100]
    const max = Math.max(...points)
    const min = Math.min(...points)
    const range = max - min || 1
    const width = 120
    const height = 40
    const pathData = points.map((p, i) => {
      const x = (i / (points.length - 1)) * width
      const y = height - ((p - min) / range) * (height - 4) - 2
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    }).join(' ')
    
    return (
      <svg width={width} height={height} className="text-emerald-500">
        <path d={pathData} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden h-full flex flex-col p-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-emerald-500" />
          <span className="text-sm font-medium">投资组合</span>
        </div>
        <div className="flex items-center gap-1">
          <span className={cn("text-xs font-medium", summary.totalPnLPercent >= 0 ? "text-emerald-500" : "text-red-500")}>
            {summary.totalPnLPercent >= 0 ? "+" : ""}{summary.totalPnLPercent.toFixed(2)}%
          </span>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleRefresh}>
            <RefreshCw className={cn("w-3 h-3", isRefreshing && "animate-spin")} />
          </Button>
        </div>
      </div>

      {/* Large Total Value */}
      <div className="mb-2">
        <div className="text-2xl font-bold">
          ¥{summary.totalValue > 0 ? summary.totalValue.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "128,450.32"}
        </div>
      </div>

      {/* Sparkline */}
      <div className="flex-1 flex items-center justify-center">
        <PortfolioSparkline />
      </div>

    </div>
  )
}
