"use client"

import { useState, useEffect } from "react"
import { ArrowRightLeft, RefreshCw } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const currencies = [
  { code: "USD", name: "美元", symbol: "$" },
  { code: "CNY", name: "人民币", symbol: "¥" },
  { code: "HKD", name: "港币", symbol: "HK$" },
  { code: "EUR", name: "欧元", symbol: "€" },
  { code: "JPY", name: "日元", symbol: "¥" },
  { code: "GBP", name: "英镑", symbol: "£" },
]

export function CurrencyConverter() {
  const [amount, setAmount] = useState("100")
  const [fromCurrency, setFromCurrency] = useState("USD")
  const [toCurrency, setToCurrency] = useState("CNY")
  const [rates, setRates] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRates = async () => {
      try {
        // 使用免费的汇率API
        const res = await fetch("https://api.frankfurter.app/latest?from=USD")
        if (res.ok) {
          const data = await res.json()
          setRates({ USD: 1, ...data.rates })
        }
      } catch {
        // 使用备用汇率
        setRates({
          USD: 1,
          CNY: 7.25,
          HKD: 7.78,
          EUR: 0.92,
          JPY: 148.5,
          GBP: 0.79,
        })
      }
      setLoading(false)
    }
    fetchRates()
  }, [])

  const convert = () => {
    if (!amount || !rates[fromCurrency] || !rates[toCurrency]) return "0.00"
    const inUSD = parseFloat(amount) / rates[fromCurrency]
    const result = inUSD * rates[toCurrency]
    return result.toFixed(2)
  }

  const swap = () => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
  }

  const fromCurrencyInfo = currencies.find(c => c.code === fromCurrency)
  const toCurrencyInfo = currencies.find(c => c.code === toCurrency)

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-3">
        <ArrowRightLeft className="w-4 h-4 text-blue-500" />
        <span className="text-sm font-medium text-foreground">汇率计算器</span>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-9 text-base font-mono"
              placeholder="输入金额"
            />
          </div>
          <select
            value={fromCurrency}
            onChange={(e) => setFromCurrency(e.target.value)}
            className="h-9 px-2 rounded border border-border bg-background text-sm"
          >
            {currencies.map(c => (
              <option key={c.code} value={c.code}>{c.code}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-center">
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={swap}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 bg-muted/50 rounded px-3 py-2">
            <div className="text-xs text-muted-foreground">{toCurrencyInfo?.name}</div>
            <div className="text-lg font-mono font-semibold">
              {loading ? "..." : `${toCurrencyInfo?.symbol}${convert()}`}
            </div>
          </div>
          <select
            value={toCurrency}
            onChange={(e) => setToCurrency(e.target.value)}
            className="h-9 px-2 rounded border border-border bg-background text-sm"
          >
            {currencies.map(c => (
              <option key={c.code} value={c.code}>{c.code}</option>
            ))}
          </select>
        </div>

        {!loading && rates[fromCurrency] && rates[toCurrency] && (
          <div className="text-xs text-muted-foreground text-center">
            1 {fromCurrency} = {(rates[toCurrency] / rates[fromCurrency]).toFixed(4)} {toCurrency}
          </div>
        )}
      </div>
    </div>
  )
}
