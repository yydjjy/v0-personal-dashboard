"use client"

import { useState } from "react"
import { 
  Calculator,
  Bell,
  StickyNote,
  Calendar,
  Target,
  PiggyBank,
  TrendingUp,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// 复利计算器
function CompoundCalculator({ onClose }: { onClose: () => void }) {
  const [principal, setPrincipal] = useState("10000")
  const [rate, setRate] = useState("8")
  const [years, setYears] = useState("10")
  const [monthly, setMonthly] = useState("0")

  const calculate = () => {
    const p = parseFloat(principal) || 0
    const r = (parseFloat(rate) || 0) / 100
    const t = parseFloat(years) || 0
    const m = parseFloat(monthly) || 0
    
    // 复利公式: A = P(1 + r)^t + PMT * (((1 + r)^t - 1) / r)
    const compound = p * Math.pow(1 + r, t)
    const futureValueOfSeries = m > 0 && r > 0 ? m * 12 * ((Math.pow(1 + r, t) - 1) / r) : m * 12 * t
    return compound + futureValueOfSeries
  }

  const result = calculate()
  const totalInvested = parseFloat(principal) + parseFloat(monthly) * 12 * parseFloat(years)
  const profit = result - totalInvested

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground">初始本金</label>
          <Input type="number" value={principal} onChange={e => setPrincipal(e.target.value)} className="h-8" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground">年化收益率 (%)</label>
          <Input type="number" value={rate} onChange={e => setRate(e.target.value)} className="h-8" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground">投资年限</label>
          <Input type="number" value={years} onChange={e => setYears(e.target.value)} className="h-8" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground">每月定投</label>
          <Input type="number" value={monthly} onChange={e => setMonthly(e.target.value)} className="h-8" />
        </div>
      </div>
      
      <div className="bg-muted/50 rounded-lg p-3 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">总投入</span>
          <span className="font-mono">${totalInvested.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">预计收益</span>
          <span className="font-mono text-emerald-500">+${profit.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
        </div>
        <div className="flex justify-between text-base font-semibold border-t border-border pt-2">
          <span>最终金额</span>
          <span className="font-mono text-emerald-500">${result.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
        </div>
      </div>
    </div>
  )
}

// 仓位计算器
function PositionCalculator({ onClose }: { onClose: () => void }) {
  const [totalCapital, setTotalCapital] = useState("100000")
  const [riskPercent, setRiskPercent] = useState("2")
  const [entryPrice, setEntryPrice] = useState("100")
  const [stopLoss, setStopLoss] = useState("95")

  const maxRisk = (parseFloat(totalCapital) || 0) * ((parseFloat(riskPercent) || 0) / 100)
  const riskPerShare = Math.abs((parseFloat(entryPrice) || 0) - (parseFloat(stopLoss) || 0))
  const shares = riskPerShare > 0 ? Math.floor(maxRisk / riskPerShare) : 0
  const positionSize = shares * (parseFloat(entryPrice) || 0)
  const positionPercent = (positionSize / (parseFloat(totalCapital) || 1)) * 100

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground">总资金</label>
          <Input type="number" value={totalCapital} onChange={e => setTotalCapital(e.target.value)} className="h-8" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground">风险比例 (%)</label>
          <Input type="number" value={riskPercent} onChange={e => setRiskPercent(e.target.value)} className="h-8" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground">入场价格</label>
          <Input type="number" value={entryPrice} onChange={e => setEntryPrice(e.target.value)} className="h-8" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground">止损价格</label>
          <Input type="number" value={stopLoss} onChange={e => setStopLoss(e.target.value)} className="h-8" />
        </div>
      </div>
      
      <div className="bg-muted/50 rounded-lg p-3 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">最大风险金额</span>
          <span className="font-mono text-red-500">${maxRisk.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">建议买入数量</span>
          <span className="font-mono font-semibold">{shares} 股</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">仓位金额</span>
          <span className="font-mono">${positionSize.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm border-t border-border pt-2">
          <span className="text-muted-foreground">仓位占比</span>
          <span className="font-mono">{positionPercent.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  )
}

// 价格提醒
function PriceAlert({ onClose }: { onClose: () => void }) {
  const [alerts, setAlerts] = useState<Array<{ id: string; symbol: string; price: number; type: "above" | "below" }>>([])
  const [symbol, setSymbol] = useState("")
  const [price, setPrice] = useState("")
  const [type, setType] = useState<"above" | "below">("above")

  const addAlert = () => {
    if (!symbol || !price) return
    const newAlert = {
      id: Date.now().toString(),
      symbol: symbol.toUpperCase(),
      price: parseFloat(price),
      type,
    }
    setAlerts([...alerts, newAlert])
    setSymbol("")
    setPrice("")
  }

  const removeAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          value={symbol}
          onChange={e => setSymbol(e.target.value)}
          placeholder="代码 (如 BTC)"
          className="h-8 flex-1"
        />
        <select
          value={type}
          onChange={e => setType(e.target.value as "above" | "below")}
          className="h-8 px-2 rounded border border-border bg-background text-sm"
        >
          <option value="above">高于</option>
          <option value="below">低于</option>
        </select>
        <Input
          type="number"
          value={price}
          onChange={e => setPrice(e.target.value)}
          placeholder="价格"
          className="h-8 w-24"
        />
        <Button size="sm" className="h-8" onClick={addAlert}>添加</Button>
      </div>

      {alerts.length === 0 ? (
        <div className="text-center text-muted-foreground text-sm py-4">暂无提醒</div>
      ) : (
        <div className="space-y-2">
          {alerts.map(alert => (
            <div key={alert.id} className="flex items-center justify-between bg-muted/50 rounded px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="font-medium">{alert.symbol}</span>
                <span className={alert.type === "above" ? "text-emerald-500" : "text-red-500"}>
                  {alert.type === "above" ? ">" : "<"} ${alert.price}
                </span>
              </div>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeAlert(alert.id)}>
                <X className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-muted-foreground">提示: 价格提醒功能需要保持页面打开</p>
    </div>
  )
}

// 快速笔记
function QuickNote({ onClose }: { onClose: () => void }) {
  const [note, setNote] = useState("")

  useState(() => {
    const saved = localStorage.getItem("quickNote")
    if (saved) setNote(saved)
  })

  const save = () => {
    localStorage.setItem("quickNote", note)
  }

  return (
    <div className="space-y-3">
      <textarea
        value={note}
        onChange={e => setNote(e.target.value)}
        onBlur={save}
        placeholder="在这里记录你的投资想法..."
        className="w-full h-48 p-3 rounded-lg border border-border bg-background resize-none text-sm"
      />
      <p className="text-xs text-muted-foreground">自动保存到本地</p>
    </div>
  )
}

const tools = [
  { icon: Calculator, color: "bg-red-500", hoverColor: "hover:bg-red-600", label: "复利计算器", component: CompoundCalculator },
  { icon: Target, color: "bg-orange-500", hoverColor: "hover:bg-orange-600", label: "仓位计算器", component: PositionCalculator },
  { icon: Bell, color: "bg-yellow-500", hoverColor: "hover:bg-yellow-600", label: "价格提醒", component: PriceAlert },
  { icon: StickyNote, color: "bg-green-500", hoverColor: "hover:bg-green-600", label: "快速笔记", component: QuickNote },
  { icon: PiggyBank, color: "bg-blue-500", hoverColor: "hover:bg-blue-600", label: "定投模拟", component: CompoundCalculator },
  { icon: TrendingUp, color: "bg-indigo-500", hoverColor: "hover:bg-indigo-600", label: "收益分析", component: null },
  { icon: Calendar, color: "bg-violet-500", hoverColor: "hover:bg-violet-600", label: "倒计时", component: null },
]

export function Toolbox() {
  const [activeTool, setActiveTool] = useState<typeof tools[0] | null>(null)

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <div className="text-xs text-muted-foreground text-center mb-1">工具箱</div>
        {tools.map((tool, index) => {
          const Icon = tool.icon
          return (
            <button
              key={index}
              onClick={() => tool.component && setActiveTool(tool)}
              className={`w-8 h-8 rounded-lg ${tool.color} ${tool.hoverColor} flex items-center justify-center transition-all hover:scale-110 shadow-md ${!tool.component ? 'opacity-50 cursor-not-allowed' : ''}`}
              title={tool.label}
              disabled={!tool.component}
            >
              <Icon className="w-4 h-4 text-white" />
            </button>
          )
        })}
      </div>

      <Dialog open={!!activeTool} onOpenChange={() => setActiveTool(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {activeTool && <activeTool.icon className="w-5 h-5" />}
              {activeTool?.label}
            </DialogTitle>
          </DialogHeader>
          {activeTool?.component && <activeTool.component onClose={() => setActiveTool(null)} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
