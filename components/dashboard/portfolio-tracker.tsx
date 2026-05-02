"use client"

import { useState, useEffect, useRef } from "react"
import { Briefcase, Plus, X, TrendingUp, TrendingDown, Edit2, Check, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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

export function PortfolioTracker() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [newItem, setNewItem] = useState({ symbol: "", quantity: "", avgCost: "", type: "stock" as "stock" | "crypto" })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const saved = localStorage.getItem("portfolio")
    if (saved) {
      try {
        const items = JSON.parse(saved) as PortfolioItem[]
        setPortfolio(items.map(item => ({ ...item, loading: true })))
      } catch {
        // Invalid data
      }
    }
  }, [])

  useEffect(() => {
    const fetchPrices = async () => {
      if (portfolio.length === 0) return

      const updatedPortfolio = await Promise.all(
        portfolio.map(async (item) => {
          try {
            if (item.type === "crypto") {
              const res = await fetch(`/api/crypto?symbol=${item.symbol}`)
              const data = await res.json()
              return { ...item, currentPrice: data.price, loading: false }
            } else {
              const res = await fetch(`/api/stock?symbol=${item.symbol}`)
              const data = await res.json()
              return { ...item, currentPrice: data.price, loading: false }
            }
          } catch {
            return { ...item, loading: false }
          }
        })
      )
      setPortfolio(updatedPortfolio)
    }

    if (portfolio.some(item => item.loading)) {
      fetchPrices()
    }

    const interval = setInterval(() => {
      setPortfolio(prev => prev.map(item => ({ ...item, loading: true })))
    }, 60000)

    return () => clearInterval(interval)
  }, [portfolio])

  const formatMoney = (value: number, showSign = true) => {
    const formatted = Math.abs(value).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    if (showSign && value !== 0) {
      return value > 0 ? `+${formatted}` : `-${formatted}`
    }
    return formatted
  }

  const summary = portfolio.reduce((acc, item) => {
    const cost = item.quantity * item.avgCost
    const value = item.quantity * (item.currentPrice || item.avgCost)
    const pnl = value - cost
    return {
      totalCost: acc.totalCost + cost,
      totalValue: acc.totalValue + value,
      totalPnL: acc.totalPnL + pnl,
      totalPnLPercent: 0
    }
  }, { totalCost: 0, totalValue: 0, totalPnL: 0, totalPnLPercent: 0 })

  summary.totalPnLPercent = summary.totalCost > 0 ? (summary.totalPnL / summary.totalCost) * 100 : 0

  const savePortfolio = (items: PortfolioItem[]) => {
    localStorage.setItem("portfolio", JSON.stringify(items.map(({ currentPrice, loading, ...rest }) => rest)))
  }

  const addItem = () => {
    if (!newItem.symbol || !newItem.quantity || !newItem.avgCost) return
    
    const item: PortfolioItem = {
      id: Date.now().toString(),
      symbol: newItem.symbol.toUpperCase(),
      name: newItem.symbol.toUpperCase(),
      type: newItem.type,
      quantity: parseFloat(newItem.quantity),
      avgCost: parseFloat(newItem.avgCost),
      loading: true,
    }
    
    const updated = [...portfolio, item]
    setPortfolio(updated)
    savePortfolio(updated)
    setNewItem({ symbol: "", quantity: "", avgCost: "", type: "stock" })
    setShowAdd(false)
  }

  const removeItem = (id: string) => {
    const updated = portfolio.filter(item => item.id !== id)
    setPortfolio(updated)
    savePortfolio(updated)
  }

  const updateItem = (id: string, updates: Partial<PortfolioItem>) => {
    const updated = portfolio.map(item => 
      item.id === id ? { ...item, ...updates } : item
    )
    setPortfolio(updated)
    savePortfolio(updated)
    setEditingId(null)
  }

  const handleRefresh = () => {
    setIsRefreshing(true)
    setPortfolio(prev => prev.map(item => ({ ...item, loading: true })))
    setTimeout(() => setIsRefreshing(false), 1000)
  }

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center gap-2 px-2 py-1.5 border-b border-border/50 bg-card/50">
        <Briefcase className="w-3.5 h-3.5 text-emerald-500" />
        <span className="text-xs font-medium text-foreground">投资组合</span>
        <Button variant="ghost" size="icon" className="h-5 w-5 ml-auto" onClick={handleRefresh}>
          <RefreshCw className={cn("w-3 h-3", isRefreshing && "animate-spin")} />
        </Button>
        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="w-3 h-3" />
        </Button>
      </div>

      {portfolio.length > 0 && (
        <div className="px-2 py-1.5 border-b border-border/30 bg-card/20">
          <div className="flex items-center justify-between text-xs">
            <div>
              <div className="text-muted-foreground text-[10px]">总市值</div>
              <div className="font-mono font-semibold text-xs">{formatMoney(summary.totalValue, false)}</div>
            </div>
            <div>
              <div className="text-muted-foreground text-[10px]">总成本</div>
              <div className="font-mono text-xs">{formatMoney(summary.totalCost, false)}</div>
            </div>
            <div className="text-right">
              <div className="text-muted-foreground text-[10px]">总盈亏</div>
              <div className={cn("font-mono font-semibold text-xs flex items-center gap-0.5", summary.totalPnL >= 0 ? "text-emerald-500" : "text-red-500")}>
                {summary.totalPnL >= 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                {summary.totalPnL >= 0 ? "+" : ""}{formatMoney(summary.totalPnL, false)} ({summary.totalPnLPercent.toFixed(1)}%)
              </div>
            </div>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="px-2 py-1.5 border-b border-border/30 space-y-1.5">
          <div className="flex gap-1">
            <select 
              className="h-6 px-1.5 text-[10px] rounded border border-border bg-background"
              value={newItem.type}
              onChange={(e) => setNewItem({ ...newItem, type: e.target.value as "stock" | "crypto" })}
            >
              <option value="stock">股票</option>
              <option value="crypto">加密货币</option>
            </select>
            <Input
              value={newItem.symbol}
              onChange={(e) => setNewItem({ ...newItem, symbol: e.target.value })}
              placeholder="代码"
              className="h-6 text-[10px] px-1.5 flex-1"
            />
          </div>
          <div className="flex gap-1">
            <Input
              value={newItem.quantity}
              onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
              placeholder="数量"
              type="number"
              className="h-6 text-[10px] px-1.5 flex-1"
            />
            <Input
              value={newItem.avgCost}
              onChange={(e) => setNewItem({ ...newItem, avgCost: e.target.value })}
              placeholder="成本价"
              type="number"
              className="h-6 text-[10px] px-1.5 flex-1"
            />
            <Button size="sm" className="h-6 px-2 text-[10px]" onClick={addItem}>添加</Button>
          </div>
        </div>
      )}

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto scrollbar-thin"
        style={{ scrollbarGutter: "stable" }}
      >
        {portfolio.length === 0 ? (
          <div className="text-center text-muted-foreground py-6 text-xs">
            点击 + 添加持仓
          </div>
        ) : (
          <div className="divide-y divide-border/30">
            {portfolio.map((item) => {
              const pnl = item.currentPrice ? (item.currentPrice - item.avgCost) * item.quantity : 0
              const pnlPercent = item.avgCost > 0 ? ((item.currentPrice || 0) - item.avgCost) / item.avgCost * 100 : 0
              const isEditing = editingId === item.id

              return (
                <div key={item.id} className="px-2 py-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <span className={cn("text-[9px] px-1 py-0.5 rounded", item.type === "crypto" ? "bg-orange-500/20 text-orange-400" : "bg-blue-500/20 text-blue-400")}>
                        {item.type === "crypto" ? "币" : "股"}
                      </span>
                      <span className="font-medium text-[11px]">{item.symbol}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => setEditingId(isEditing ? null : item.id)}>
                        {isEditing ? <Check className="w-2.5 h-2.5" /> : <Edit2 className="w-2.5 h-2.5" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => removeItem(item.id)}>
                        <X className="w-2.5 h-2.5" />
                      </Button>
                    </div>
                  </div>
                  
                  {isEditing ? (
                    <div className="flex gap-1 mt-1">
                      <Input
                        type="number"
                        defaultValue={item.quantity}
                        className="h-5 text-[10px]"
                        placeholder="数量"
                        onBlur={(e) => updateItem(item.id, { quantity: parseFloat(e.target.value) || item.quantity })}
                      />
                      <Input
                        type="number"
                        defaultValue={item.avgCost}
                        className="h-5 text-[10px]"
                        placeholder="成本"
                        onBlur={(e) => updateItem(item.id, { avgCost: parseFloat(e.target.value) || item.avgCost })}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between mt-0.5 text-[10px]">
                      <div className="text-muted-foreground">
                        {item.quantity} x {item.avgCost.toFixed(2)} = {(item.quantity * item.avgCost).toFixed(0)}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.loading ? (
                          <span className="text-muted-foreground">...</span>
                        ) : item.currentPrice ? (
                          <>
                            <span className="font-mono">{item.currentPrice.toFixed(2)}</span>
                            <span className={cn("font-mono", pnl >= 0 ? "text-emerald-500" : "text-red-500")}>
                              {pnl >= 0 ? "+" : ""}{formatMoney(pnl, false)} ({pnlPercent.toFixed(1)}%)
                            </span>
                          </>
                        ) : (
                          <span className="text-muted-foreground">--</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
