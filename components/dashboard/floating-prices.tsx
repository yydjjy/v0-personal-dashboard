"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import useSWR from "swr"
import { 
  X, 
  GripVertical, 
  TrendingUp, 
  TrendingDown,
  Bitcoin,
  Coins,
  BarChart3,
  RefreshCw,
  Minus,
  Maximize2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface PriceData {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  type: "metal" | "crypto" | "index"
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

interface FloatingPricesProps {
  onClose: () => void
}

export function FloatingPrices({ onClose }: FloatingPricesProps) {
  const [position, setPosition] = useState({ x: window.innerWidth - 280, y: 100 })
  const [isDragging, setIsDragging] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  
  const [prices, setPrices] = useState<PriceData[]>([
    { symbol: "XAU", name: "黄金", price: 2650.30, change: 12.50, changePercent: 0.47, type: "metal" },
    { symbol: "XAG", name: "白银", price: 31.25, change: -0.15, changePercent: -0.48, type: "metal" },
    { symbol: "BTC", name: "比特币", price: 87500, change: 1250, changePercent: 1.45, type: "crypto" },
    { symbol: "ETH", name: "以太坊", price: 3250, change: -45, changePercent: -1.37, type: "crypto" },
    { symbol: "SPX", name: "标普500", price: 5890.25, change: 23.45, changePercent: 0.40, type: "index" },
    { symbol: "NDX", name: "纳斯达克", price: 21250.80, change: -85.30, changePercent: -0.40, type: "index" },
    { symbol: "N225", name: "日经225", price: 38456.78, change: 250.30, changePercent: 0.65, type: "index" },
    { symbol: "KOSPI", name: "韩国KOSPI", price: 2654.32, change: 11.20, changePercent: 0.42, type: "index" },
  ])

  const { data: pricesData, mutate } = useSWR("/api/prices", fetcher, {
    refreshInterval: 30000,
    revalidateOnFocus: false,
  })

  // Update prices from API
  useEffect(() => {
    if (pricesData) {
      setPrices(prev => {
        const updated = [...prev]
        
        if (pricesData.gold) {
          const idx = updated.findIndex(p => p.symbol === "XAU")
          if (idx >= 0) {
            updated[idx] = { ...updated[idx], price: pricesData.gold.price, change: pricesData.gold.change, changePercent: pricesData.gold.changePercent }
          }
        }
        
        if (pricesData.silver) {
          const idx = updated.findIndex(p => p.symbol === "XAG")
          if (idx >= 0) {
            updated[idx] = { ...updated[idx], price: pricesData.silver.price, change: pricesData.silver.change, changePercent: pricesData.silver.changePercent }
          }
        }
        
        if (pricesData.crypto) {
          const btcIdx = updated.findIndex(p => p.symbol === "BTC")
          const ethIdx = updated.findIndex(p => p.symbol === "ETH")
          
          const btc = pricesData.crypto.find((c: { symbol: string }) => c.symbol === "BTC")
          const eth = pricesData.crypto.find((c: { symbol: string }) => c.symbol === "ETH")
          
          if (btc && btcIdx >= 0) {
            updated[btcIdx] = { ...updated[btcIdx], price: btc.price, change: btc.change24h, changePercent: btc.changePercent24h }
          }
          if (eth && ethIdx >= 0) {
            updated[ethIdx] = { ...updated[ethIdx], price: eth.price, change: eth.change24h, changePercent: eth.changePercent24h }
          }
        }
        
        // Update from direct API fields
        if (pricesData.sp500) {
          const spxIdx = updated.findIndex(p => p.symbol === "SPX")
          if (spxIdx >= 0) {
            updated[spxIdx] = { ...updated[spxIdx], price: pricesData.sp500.price, changePercent: pricesData.sp500.change }
          }
        }
        if (pricesData.nasdaq) {
          const ndxIdx = updated.findIndex(p => p.symbol === "NDX")
          if (ndxIdx >= 0) {
            updated[ndxIdx] = { ...updated[ndxIdx], price: pricesData.nasdaq.price, changePercent: pricesData.nasdaq.change }
          }
        }
        if (pricesData.nikkei) {
          const n225Idx = updated.findIndex(p => p.symbol === "N225")
          if (n225Idx >= 0) {
            updated[n225Idx] = { ...updated[n225Idx], price: pricesData.nikkei.price, changePercent: pricesData.nikkei.change }
          }
        }
        if (pricesData.kospi) {
          const kospiIdx = updated.findIndex(p => p.symbol === "KOSPI")
          if (kospiIdx >= 0) {
            updated[kospiIdx] = { ...updated[kospiIdx], price: pricesData.kospi.price, changePercent: pricesData.kospi.change }
          }
        }
        if (pricesData.btc) {
          const btcIdx = updated.findIndex(p => p.symbol === "BTC")
          if (btcIdx >= 0) {
            updated[btcIdx] = { ...updated[btcIdx], price: pricesData.btc.price, changePercent: pricesData.btc.change }
          }
        }
        if (pricesData.eth) {
          const ethIdx = updated.findIndex(p => p.symbol === "ETH")
          if (ethIdx >= 0) {
            updated[ethIdx] = { ...updated[ethIdx], price: pricesData.eth.price, changePercent: pricesData.eth.change }
          }
        }
        
        return updated
      })
    }
  }, [pricesData])

  // Handle mouse drag
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top })
      setIsDragging(true)
    }
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const newX = Math.max(0, Math.min(window.innerWidth - 260, e.clientX - dragOffset.x))
        const newY = Math.max(0, Math.min(window.innerHeight - 100, e.clientY - dragOffset.y))
        setPosition({ x: newX, y: newY })
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, dragOffset])

  const getIcon = (type: string) => {
    switch (type) {
      case "metal": return <Coins className="w-3.5 h-3.5 text-yellow-500" />
      case "crypto": return <Bitcoin className="w-3.5 h-3.5 text-orange-500" />
      case "index": return <BarChart3 className="w-3.5 h-3.5 text-blue-500" />
      default: return null
    }
  }

  const formatPrice = (price: number, symbol: string) => {
    const safePrice = price || 0
    if (symbol === "BTC" || symbol === "ETH") {
      return safePrice.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    }
    if (symbol === "XAG") {
      return safePrice.toFixed(2)
    }
    return safePrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "fixed z-[9999] select-none",
        "bg-background/95 backdrop-blur-xl border border-border/50",
        "shadow-2xl rounded-xl overflow-hidden",
        isDragging && "cursor-grabbing"
      )}
      style={{
        left: position.x,
        top: position.y,
        width: isMinimized ? 160 : 260,
      }}
    >
      {/* Header - Draggable */}
      <div
        className={cn(
          "flex items-center justify-between px-3 py-2",
          "bg-gradient-to-r from-slate-900 to-slate-800",
          "cursor-grab border-b border-border/30",
          isDragging && "cursor-grabbing"
        )}
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-2">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
          <span className="text-xs font-medium text-white">实时行情</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 hover:bg-white/10"
            onClick={() => mutate()}
          >
            <RefreshCw className="w-3 h-3 text-muted-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 hover:bg-white/10"
            onClick={() => setIsMinimized(!isMinimized)}
          >
            {isMinimized ? (
              <Maximize2 className="w-3 h-3 text-muted-foreground" />
            ) : (
              <Minus className="w-3 h-3 text-muted-foreground" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 hover:bg-red-500/20"
            onClick={onClose}
          >
            <X className="w-3 h-3 text-muted-foreground hover:text-red-500" />
          </Button>
        </div>
      </div>

      {/* Price List */}
      {!isMinimized && (
        <>
          <div className="p-2 space-y-1 max-h-[400px] overflow-y-auto">
            {prices.map((item) => (
              <div
                key={item.symbol}
                className={cn(
                  "flex items-center justify-between p-2 rounded-lg",
                  "bg-card/50 hover:bg-card/80 transition-colors",
                  "border border-transparent hover:border-border/30"
                )}
              >
                <div className="flex items-center gap-2">
                  {getIcon(item.type)}
                  <div>
                    <div className="text-xs font-medium text-foreground">{item.name}</div>
                    <div className="text-[10px] text-muted-foreground">{item.symbol}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono font-semibold text-foreground">
                    ${formatPrice(item.price || 0, item.symbol)}
                  </div>
                  <div className={cn(
                    "flex items-center justify-end gap-0.5 text-[10px] font-medium",
                    (item.changePercent ?? 0) >= 0 ? "text-emerald-500" : "text-red-500"
                  )}>
                    {(item.changePercent ?? 0) >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>{(item.changePercent ?? 0) >= 0 ? "+" : ""}{(item.changePercent ?? 0).toFixed(2)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="px-3 py-1.5 border-t border-border/30 bg-muted/30">
            <div className="flex items-center justify-between text-[9px] text-muted-foreground">
              <span>30秒刷新</span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                实时
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
