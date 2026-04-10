"use client"

import { useEffect, useState, useCallback } from "react"
import useSWR from "swr"
import { Bitcoin, Gem, BarChart3, RefreshCw, ArrowRightLeft, Plus, Star, X, Loader2, Coins } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface PriceData {
  btc: { price: number; change: number }
  eth: { price: number; change: number }
  gold: { price: number; change: number }
  silver: { price: number; change: number }
  oil: { price: number; change: number }
  sp500: { price: number; change: number }
  nasdaq: { price: number; change: number }
  hsi: { price: number; change: number }
  shci: { price: number; change: number }
  nikkei: { price: number; change: number }
  kospi: { price: number; change: number }
  rates: { usdCny: number; usdHkd: number; cnyHkd: number }
}

interface WatchlistStock {
  symbol: string
  name?: string
  price?: number
  change?: number
  preMarketPrice?: number
  preMarketChange?: number
  postMarketPrice?: number
  postMarketChange?: number
  marketState?: string
  market?: string
  currencySymbol?: string
  loading?: boolean
  error?: boolean
}

interface WatchlistCrypto {
  symbol: string
  name?: string
  price?: number
  change24h?: number
  change7d?: number
  loading?: boolean
  error?: boolean
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function PriceRow({ name, price, change, prefix = "$" }: { name: string; price: number; change: number; prefix?: string }) {
  const isPositive = change >= 0
  const formatPrice = (value: number) => {
    if (value >= 10000) return value.toLocaleString("en-US", { maximumFractionDigits: 0 })
    if (value >= 100) return value.toLocaleString("en-US", { maximumFractionDigits: 1 })
    return value.toLocaleString("en-US", { maximumFractionDigits: 2 })
  }

  return (
    <div className="flex items-center justify-between text-xs gap-1">
      <span className="text-muted-foreground flex-shrink-0">{name}</span>
      <span className="font-mono text-foreground flex-1 text-right">{prefix}{formatPrice(price)}</span>
      <span className={cn("font-mono w-14 text-right flex-shrink-0", isPositive ? "text-emerald-500" : "text-red-500")}>
        {isPositive ? "+" : ""}{change.toFixed(2)}%
      </span>
    </div>
  )
}

export function PricesPanel() {
  const { data: prices, mutate, isValidating } = useSWR<PriceData>(
    "/api/prices",
    fetcher,
    {
      refreshInterval: 60000,
      fallbackData: {
        btc: { price: 97845.32, change: 2.35 },
        eth: { price: 3456.78, change: -1.2 },
        gold: { price: 2654.5, change: 0.35 },
        silver: { price: 31.25, change: -0.42 },
        oil: { price: 78.50, change: 0.65 },
        sp500: { price: 5987.45, change: 0.28 },
        nasdaq: { price: 19856.32, change: 0.45 },
        hsi: { price: 19865.5, change: 0.82 },
        shci: { price: 3256.78, change: -0.35 },
        nikkei: { price: 38456.78, change: 0.65 },
        kospi: { price: 2654.32, change: 0.42 },
        rates: { usdCny: 7.25, usdHkd: 7.78, cnyHkd: 1.07 },
      },
    }
  )

  // Stock watchlist
  const [watchlist, setWatchlist] = useState<WatchlistStock[]>([])
  const [showAddStock, setShowAddStock] = useState(false)
  const [newStock, setNewStock] = useState("")

  // Crypto watchlist
  const [cryptoWatchlist, setCryptoWatchlist] = useState<WatchlistCrypto[]>([])
  const [showAddCrypto, setShowAddCrypto] = useState(false)
  const [newCrypto, setNewCrypto] = useState("")

  // Load watchlists from localStorage
  useEffect(() => {
    const savedStocks = localStorage.getItem("watchlist")
    if (savedStocks) {
      const symbols = JSON.parse(savedStocks) as string[]
      setWatchlist(symbols.map(symbol => ({ symbol, loading: true })))
    }
    
    const savedCrypto = localStorage.getItem("cryptoWatchlist")
    if (savedCrypto) {
      const symbols = JSON.parse(savedCrypto) as string[]
      setCryptoWatchlist(symbols.map(symbol => ({ symbol, loading: true })))
    }
  }, [])

  // Fetch stock prices
  useEffect(() => {
    const fetchStockPrices = async () => {
      const stocksToFetch = watchlist.filter(s => s.loading)
      if (stocksToFetch.length === 0) return
      
      const results = await Promise.all(
        stocksToFetch.map(async (stock) => {
          try {
            const res = await fetch(`/api/stock?symbol=${stock.symbol}`)
            if (res.ok) {
              const data = await res.json()
              return {
                symbol: stock.symbol,
                name: data.name,
                price: data.price,
                change: data.change,
                preMarketPrice: data.preMarketPrice,
                preMarketChange: data.preMarketChange,
                postMarketPrice: data.postMarketPrice,
                postMarketChange: data.postMarketChange,
                marketState: data.marketState,
                market: data.market,
                currencySymbol: data.currencySymbol || "$",
                loading: false,
                error: false,
              }
            }
            return { ...stock, loading: false, error: true }
          } catch {
            return { ...stock, loading: false, error: true }
          }
        })
      )
      
      setWatchlist(prev => prev.map(stock => {
        const updated = results.find(r => r.symbol === stock.symbol)
        return updated || stock
      }))
    }

    fetchStockPrices()
  }, [watchlist.filter(s => s.loading).map(s => s.symbol).join(",")])

  // Fetch crypto prices
  useEffect(() => {
    const fetchCryptoPrices = async () => {
      const cryptoToFetch = cryptoWatchlist.filter(c => c.loading)
      if (cryptoToFetch.length === 0) return
      
      // Fetch each crypto individually to avoid issues
      const results = await Promise.all(
        cryptoToFetch.map(async (crypto) => {
          try {
            const res = await fetch(`/api/crypto?ids=${crypto.symbol.toLowerCase()}`)
            if (res.ok) {
              const data = await res.json()
              if (Array.isArray(data) && data.length > 0) {
                const found = data[0]
                return {
                  symbol: crypto.symbol.toUpperCase(),
                  name: found.name,
                  price: found.price,
                  change24h: found.change24h,
                  change7d: found.change7d,
                  loading: false,
                  error: false,
                }
              }
            }
            return { ...crypto, loading: false, error: true }
          } catch {
            return { ...crypto, loading: false, error: true }
          }
        })
      )
      
      setCryptoWatchlist(prev => prev.map(crypto => {
        const updated = results.find(r => r.symbol === crypto.symbol.toUpperCase())
        return updated || crypto
      }))
    }

    fetchCryptoPrices()
  }, [cryptoWatchlist.filter(c => c.loading).map(c => c.symbol).join(",")])

  // Refresh all prices periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setWatchlist(prev => prev.map(s => ({ ...s, loading: true })))
      setCryptoWatchlist(prev => prev.map(c => ({ ...c, loading: true })))
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  const addStock = async () => {
    const symbol = newStock.trim().toUpperCase()
    if (!symbol || watchlist.some(s => s.symbol === symbol)) return

    const newWatchlist = [...watchlist, { symbol, loading: true }]
    setWatchlist(newWatchlist)
    localStorage.setItem("watchlist", JSON.stringify(newWatchlist.map(s => s.symbol)))
    setNewStock("")
    setShowAddStock(false)
  }

  const removeStock = (symbol: string) => {
    const updated = watchlist.filter((s) => s.symbol !== symbol)
    setWatchlist(updated)
    localStorage.setItem("watchlist", JSON.stringify(updated.map(s => s.symbol)))
  }

  const addCrypto = async () => {
    const symbol = newCrypto.trim().toUpperCase()
    if (!symbol || cryptoWatchlist.some(c => c.symbol === symbol)) return

    const newList = [...cryptoWatchlist, { symbol, loading: true }]
    setCryptoWatchlist(newList)
    localStorage.setItem("cryptoWatchlist", JSON.stringify(newList.map(c => c.symbol)))
    setNewCrypto("")
    setShowAddCrypto(false)
  }

  const removeCrypto = (symbol: string) => {
    const updated = cryptoWatchlist.filter((c) => c.symbol !== symbol)
    setCryptoWatchlist(updated)
    localStorage.setItem("cryptoWatchlist", JSON.stringify(updated.map(c => c.symbol)))
  }

  const handleRefresh = useCallback(() => {
    mutate()
    setWatchlist(prev => prev.map(s => ({ ...s, loading: true })))
    setCryptoWatchlist(prev => prev.map(c => ({ ...c, loading: true })))
  }, [mutate])

  const formatCryptoPrice = (price: number) => {
    if (price >= 1000) return `$${price.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
    if (price >= 1) return `$${price.toFixed(2)}`
    if (price >= 0.01) return `$${price.toFixed(4)}`
    return `$${price.toFixed(6)}`
  }

  return (
    <div className="space-y-1.5 text-xs">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="font-medium text-foreground">实时行情</span>
        <Button variant="ghost" size="icon" className="h-4 w-4" onClick={handleRefresh} disabled={isValidating}>
          <RefreshCw className={cn("w-3 h-3", isValidating && "animate-spin")} />
        </Button>
      </div>

      {/* Crypto & Commodities in one row */}
      <div className="grid grid-cols-2 gap-1.5">
        <div className="bg-card/40 rounded p-1.5 space-y-0.5">
          <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
            <Bitcoin className="w-3 h-3 text-orange-500" />
            <span>加密货币</span>
          </div>
          <PriceRow name="BTC" price={prices?.btc?.price || 0} change={prices?.btc?.change || 0} />
          <PriceRow name="ETH" price={prices?.eth?.price || 0} change={prices?.eth?.change || 0} />
        </div>
        <div className="bg-card/40 rounded p-1.5 space-y-0.5">
          <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
            <Gem className="w-3 h-3 text-yellow-500" />
            <span>大宗商品</span>
          </div>
          <PriceRow name="黄金" price={prices?.gold?.price || 0} change={prices?.gold?.change || 0} />
          <PriceRow name="白银" price={prices?.silver?.price || 0} change={prices?.silver?.change || 0} />
          <PriceRow name="原油" price={prices?.oil?.price || 0} change={prices?.oil?.change || 0} />
        </div>
      </div>

      {/* Stocks */}
      <div className="bg-card/40 rounded p-1.5">
        <div className="flex items-center gap-1 text-muted-foreground mb-1">
          <BarChart3 className="w-3 h-3 text-green-500" />
          <span>股市指数</span>
        </div>
        <div className="space-y-0.5">
          <PriceRow name="标普500 (S&P 500)" price={prices?.sp500?.price || 0} change={prices?.sp500?.change || 0} />
          <PriceRow name="纳斯达克 (NASDAQ)" price={prices?.nasdaq?.price || 0} change={prices?.nasdaq?.change || 0} />
          <PriceRow name="恒生指数 (HSI)" price={prices?.hsi?.price || 0} change={prices?.hsi?.change || 0} />
          <PriceRow name="上证指数 (SHCI)" price={prices?.shci?.price || 0} change={prices?.shci?.change || 0} prefix="" />
          <PriceRow name="日经225 (N225)" price={prices?.nikkei?.price || 0} change={prices?.nikkei?.change || 0} prefix="¥" />
          <PriceRow name="韩国KOSPI" price={prices?.kospi?.price || 0} change={prices?.kospi?.change || 0} prefix="₩" />
        </div>
      </div>

      {/* Exchange Rates */}
      <div className="bg-card/40 rounded p-1.5">
        <div className="flex items-center gap-1 text-muted-foreground mb-1">
          <ArrowRightLeft className="w-3 h-3" />
          <span>汇率</span>
        </div>
        <div className="grid grid-cols-3 gap-1 text-center text-xs">
          <div>
            <div className="text-muted-foreground text-xs">USD/CNY</div>
            <div className="font-mono text-amber-400">{prices?.rates.usdCny.toFixed(4)}</div>
          </div>
          <div>
            <div className="text-muted-foreground text-xs">USD/HKD</div>
            <div className="font-mono text-blue-400">{prices?.rates.usdHkd.toFixed(4)}</div>
          </div>
          <div>
            <div className="text-muted-foreground text-xs">CNY/HKD</div>
            <div className="font-mono text-green-400">{prices?.rates.cnyHkd.toFixed(4)}</div>
          </div>
        </div>
      </div>

      {/* Stock Watchlist */}
      <div className="bg-card/40 rounded p-1.5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Star className="w-3 h-3 text-amber-500" />
            <span>自选股票</span>
          </div>
          <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => setShowAddStock(!showAddStock)}>
            <Plus className="w-3 h-3" />
          </Button>
        </div>
        {showAddStock && (
          <div className="flex gap-1 mb-1">
            <Input
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              placeholder="美股:TSLA 港股:700 A股:600519"
              className="h-5 text-xs px-1"
              onKeyDown={(e) => e.key === "Enter" && addStock()}
            />
            <Button size="sm" className="h-5 px-2 text-xs" onClick={addStock}>添加</Button>
          </div>
        )}
        {watchlist.length === 0 ? (
          <div className="text-center text-muted-foreground py-1">输入股票代码添加自选</div>
        ) : (
          <div className="space-y-0.5">
            {watchlist.map((stock) => (
              <div key={stock.symbol} className="flex items-center justify-between text-xs py-0.5 border-b border-border/30 last:border-0">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="text-muted-foreground font-medium">{stock.symbol}</span>
                  {stock.name && (
                    <span className="text-muted-foreground/60 truncate text-xs">{stock.name.slice(0, 6)}</span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 flex-1 justify-end">
                  {stock.loading ? (
                    <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
                  ) : stock.error ? (
                    <span className="text-red-500 text-xs">错误</span>
                  ) : stock.price === 0 ? (
                    <span className="text-muted-foreground text-xs">加载中...</span>
                  ) : (
                    <>
                      <span className="font-mono text-foreground">{stock.currencySymbol || "$"}{stock.price?.toFixed(2)}</span>
                      <span className={cn(
                        "font-mono text-right",
                        (stock.change || 0) >= 0 ? "text-emerald-500" : "text-red-500"
                      )}>
                        {(stock.change || 0) >= 0 ? "+" : ""}{stock.change?.toFixed(2)}%
                      </span>
                      {stock.preMarketPrice && (
                        <span className="text-blue-400 font-mono text-xs">
                          盘前{stock.currencySymbol || "$"}{stock.preMarketPrice.toFixed(2)}
                        </span>
                      )}
                      {stock.postMarketPrice && (
                        <span className="text-purple-400 font-mono text-xs">
                          盘后{stock.currencySymbol || "$"}{stock.postMarketPrice.toFixed(2)}
                        </span>
                      )}
                    </>
                  )}
                  <Button variant="ghost" size="icon" className="h-4 w-4 flex-shrink-0" onClick={() => removeStock(stock.symbol)}>
                    <X className="w-2.5 h-2.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Crypto Watchlist */}
      <div className="bg-card/40 rounded p-1.5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Coins className="w-3 h-3 text-orange-500" />
            <span>自选加密货币</span>
          </div>
          <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => setShowAddCrypto(!showAddCrypto)}>
            <Plus className="w-3 h-3" />
          </Button>
        </div>
        {showAddCrypto && (
          <div className="flex gap-1 mb-1">
            <Input
              value={newCrypto}
              onChange={(e) => setNewCrypto(e.target.value)}
              placeholder="如: SOL, DOGE, XRP"
              className="h-5 text-xs px-1"
              onKeyDown={(e) => e.key === "Enter" && addCrypto()}
            />
            <Button size="sm" className="h-5 px-2 text-xs" onClick={addCrypto}>添加</Button>
          </div>
        )}
        {cryptoWatchlist.length === 0 ? (
          <div className="text-center text-muted-foreground py-1">输入币种代码添加自选(如SOL, DOGE)</div>
        ) : (
          <div className="space-y-0.5">
            {cryptoWatchlist.map((crypto) => (
              <div key={crypto.symbol} className="flex items-center justify-between text-xs py-0.5 border-b border-border/30 last:border-0">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="text-orange-400 font-medium">{crypto.symbol}</span>
                  {crypto.name && (
                    <span className="text-muted-foreground/60 truncate text-xs">{crypto.name.slice(0, 8)}</span>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-1 justify-end">
                  {crypto.loading ? (
                    <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
                  ) : crypto.error ? (
                    <span className="text-red-500 text-xs">错误</span>
                  ) : (
                    <>
                      <span className="font-mono text-foreground">{formatCryptoPrice(crypto.price || 0)}</span>
                      <span className={cn(
                        "font-mono",
                        (crypto.change24h || 0) >= 0 ? "text-emerald-500" : "text-red-500"
                      )}>
                        24h:{(crypto.change24h || 0) >= 0 ? "+" : ""}{crypto.change24h?.toFixed(2)}%
                      </span>
                      {crypto.change7d !== null && crypto.change7d !== undefined && (
                        <span className={cn(
                          "font-mono",
                          (crypto.change7d || 0) >= 0 ? "text-cyan-400" : "text-pink-400"
                        )}>
                          7d:{(crypto.change7d || 0) >= 0 ? "+" : ""}{crypto.change7d?.toFixed(2)}%
                        </span>
                      )}
                    </>
                  )}
                  <Button variant="ghost" size="icon" className="h-4 w-4 flex-shrink-0" onClick={() => removeCrypto(crypto.symbol)}>
                    <X className="w-2.5 h-2.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
