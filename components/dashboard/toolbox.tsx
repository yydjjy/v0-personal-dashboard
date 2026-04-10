"use client"

import { useState, useEffect } from "react"
import { 
  Calculator,
  Bell,
  StickyNote,
  Target,
  PiggyBank,
  ArrowRightLeft,
  Youtube,
  X,
  RefreshCw,
  Plus,
  Trash2,
  Clock,
  CheckCircle2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// 科学计算器
function ScientificCalculator({ onClose }: { onClose: () => void }) {
  const [display, setDisplay] = useState("0")
  const [expression, setExpression] = useState("")
  const [isResult, setIsResult] = useState(false)
  const [isDeg, setIsDeg] = useState(true)

  const handleNumber = (num: string) => {
    if (isResult) {
      setDisplay(num)
      setExpression("")
      setIsResult(false)
    } else {
      setDisplay(display === "0" ? num : display + num)
    }
  }

  const handleOperator = (op: string) => {
    setExpression(display + " " + op + " ")
    setDisplay("0")
    setIsResult(false)
  }

  const handleFunction = (fn: string) => {
    const num = parseFloat(display)
    const angle = isDeg ? (num * Math.PI) / 180 : num
    let result: number
    switch (fn) {
      case "sin": result = Math.sin(angle); break
      case "cos": result = Math.cos(angle); break
      case "tan": result = Math.tan(angle); break
      case "ln": result = Math.log(num); break
      case "log": result = Math.log10(num); break
      case "sqrt": result = Math.sqrt(num); break
      case "x2": result = num * num; break
      case "x3": result = num * num * num; break
      case "1/x": result = 1 / num; break
      case "abs": result = Math.abs(num); break
      case "fact": result = num <= 0 ? 1 : Array.from({ length: num }, (_, i) => i + 1).reduce((a, b) => a * b, 1); break
      case "pi": result = Math.PI; break
      case "e": result = Math.E; break
      case "exp": result = Math.exp(num); break
      default: result = num
    }
    setDisplay(isFinite(result) ? String(parseFloat(result.toPrecision(12))) : "Error")
    setIsResult(true)
  }

  const handleEqual = () => {
    try {
      const expr = expression + display
      // Safe evaluate using Function
      const sanitized = expr.replace(/[^0-9+\-*/().% ]/g, "")
      const result = new Function("return " + sanitized)()
      setDisplay(isFinite(result) ? String(parseFloat(Number(result).toPrecision(12))) : "Error")
      setExpression("")
      setIsResult(true)
    } catch {
      setDisplay("Error")
      setIsResult(true)
    }
  }

  const handleClear = () => { setDisplay("0"); setExpression(""); setIsResult(false) }
  const handleDot = () => { if (!display.includes(".")) setDisplay(display + ".") }
  const handleSign = () => { setDisplay(String(-parseFloat(display))) }
  const handlePercent = () => { setDisplay(String(parseFloat(display) / 100)); setIsResult(true) }
  const handleBackspace = () => { setDisplay(display.length > 1 ? display.slice(0, -1) : "0") }

  const btnClass = "h-9 text-sm font-medium rounded-md transition-colors"

  return (
    <div className="space-y-2">
      {/* Display */}
      <div className="bg-muted/50 rounded-lg p-3 text-right">
        <div className="text-xs text-muted-foreground h-4 truncate">{expression}</div>
        <div className="text-2xl font-mono font-bold truncate">{display}</div>
      </div>

      {/* Mode toggle */}
      <div className="flex items-center gap-2 text-xs">
        <button
          onClick={() => setIsDeg(!isDeg)}
          className="px-2 py-1 rounded bg-muted hover:bg-muted/80 text-foreground"
        >
          {isDeg ? "DEG" : "RAD"}
        </button>
      </div>

      {/* Scientific functions */}
      <div className="grid grid-cols-5 gap-1">
        {[
          { label: "sin", fn: () => handleFunction("sin") },
          { label: "cos", fn: () => handleFunction("cos") },
          { label: "tan", fn: () => handleFunction("tan") },
          { label: "ln", fn: () => handleFunction("ln") },
          { label: "log", fn: () => handleFunction("log") },
          { label: "\u221A", fn: () => handleFunction("sqrt") },
          { label: "x\u00B2", fn: () => handleFunction("x2") },
          { label: "x\u00B3", fn: () => handleFunction("x3") },
          { label: "1/x", fn: () => handleFunction("1/x") },
          { label: "n!", fn: () => handleFunction("fact") },
          { label: "\u03C0", fn: () => handleFunction("pi") },
          { label: "e", fn: () => handleFunction("e") },
          { label: "e\u02E3", fn: () => handleFunction("exp") },
          { label: "|x|", fn: () => handleFunction("abs") },
          { label: "%", fn: handlePercent },
        ].map((btn) => (
          <button key={btn.label} onClick={btn.fn} className={`${btnClass} bg-muted/50 hover:bg-muted text-foreground`}>
            {btn.label}
          </button>
        ))}
      </div>

      {/* Standard buttons */}
      <div className="grid grid-cols-4 gap-1">
        {[
          { label: "C", fn: handleClear, cls: "bg-red-500/20 hover:bg-red-500/30 text-red-500" },
          { label: "\u232B", fn: handleBackspace, cls: "bg-muted/50 hover:bg-muted text-foreground" },
          { label: "\u00B1", fn: handleSign, cls: "bg-muted/50 hover:bg-muted text-foreground" },
          { label: "\u00F7", fn: () => handleOperator("/"), cls: "bg-sky-500/20 hover:bg-sky-500/30 text-sky-500" },
          ...["7","8","9"].map(n => ({ label: n, fn: () => handleNumber(n), cls: "bg-card hover:bg-muted text-foreground" })),
          { label: "\u00D7", fn: () => handleOperator("*"), cls: "bg-sky-500/20 hover:bg-sky-500/30 text-sky-500" },
          ...["4","5","6"].map(n => ({ label: n, fn: () => handleNumber(n), cls: "bg-card hover:bg-muted text-foreground" })),
          { label: "\u2212", fn: () => handleOperator("-"), cls: "bg-sky-500/20 hover:bg-sky-500/30 text-sky-500" },
          ...["1","2","3"].map(n => ({ label: n, fn: () => handleNumber(n), cls: "bg-card hover:bg-muted text-foreground" })),
          { label: "+", fn: () => handleOperator("+"), cls: "bg-sky-500/20 hover:bg-sky-500/30 text-sky-500" },
          { label: "0", fn: () => handleNumber("0"), cls: "bg-card hover:bg-muted text-foreground col-span-2" },
          { label: ".", fn: handleDot, cls: "bg-card hover:bg-muted text-foreground" },
          { label: "=", fn: handleEqual, cls: "bg-sky-500 hover:bg-sky-600 text-white" },
        ].map((btn, i) => (
          <button key={i} onClick={btn.fn} className={`${btnClass} ${btn.cls}`}>
            {btn.label}
          </button>
        ))}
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

// 每日提醒接口
interface DailyReminder {
  id: string
  text: string
  time: string // HH:MM format
  enabled: boolean
  acknowledged: boolean // 是否已确认
  lastAckDate: string | null // 上次确认日期
}

// 快速笔记 + 每日提醒
function QuickNote({ onClose }: { onClose: () => void }) {
  const [note, setNote] = useState("")
  const [reminders, setReminders] = useState<DailyReminder[]>([])
  const [newReminderText, setNewReminderText] = useState("")
  const [newReminderTime, setNewReminderTime] = useState("09:00")
  const [activeTab, setActiveTab] = useState<"note" | "reminder">("note")

  // 加载数据
  useEffect(() => {
    const savedNote = localStorage.getItem("quickNote")
    if (savedNote) setNote(savedNote)
    
    const savedReminders = localStorage.getItem("dailyReminders")
    if (savedReminders) {
      try {
        const parsed = JSON.parse(savedReminders)
        // 重置过期的确认状态（新的一天）
        const today = new Date().toDateString()
        const updatedReminders = parsed.map((r: DailyReminder) => ({
          ...r,
          acknowledged: r.lastAckDate === today ? r.acknowledged : false
        }))
        setReminders(updatedReminders)
      } catch { /* ignore */ }
    }
  }, [])

  const saveNote = () => {
    localStorage.setItem("quickNote", note)
  }

  const saveReminders = (newReminders: DailyReminder[]) => {
    localStorage.setItem("dailyReminders", JSON.stringify(newReminders))
    setReminders(newReminders)
  }

  const addReminder = () => {
    if (!newReminderText.trim()) return
    const newReminder: DailyReminder = {
      id: Date.now().toString(),
      text: newReminderText.trim(),
      time: newReminderTime,
      enabled: true,
      acknowledged: false,
      lastAckDate: null,
    }
    saveReminders([...reminders, newReminder])
    setNewReminderText("")
  }

  const deleteReminder = (id: string) => {
    saveReminders(reminders.filter(r => r.id !== id))
  }

  const toggleReminder = (id: string) => {
    saveReminders(reminders.map(r => 
      r.id === id ? { ...r, enabled: !r.enabled } : r
    ))
  }

  const acknowledgeReminder = (id: string) => {
    const today = new Date().toDateString()
    saveReminders(reminders.map(r => 
      r.id === id ? { ...r, acknowledged: true, lastAckDate: today } : r
    ))
  }

  // 检查是否应该显示提醒（当前时间已过提醒时间，且今天未确认）
  const shouldShowAlert = (reminder: DailyReminder) => {
    if (!reminder.enabled || reminder.acknowledged) return false
    const now = new Date()
    const [hours, minutes] = reminder.time.split(":").map(Number)
    const reminderTime = new Date()
    reminderTime.setHours(hours, minutes, 0, 0)
    return now >= reminderTime
  }

  const activeReminders = reminders.filter(shouldShowAlert)

  return (
    <div className="space-y-3">
      {/* 标签页切换 */}
      <div className="flex gap-1 border-b border-border pb-2">
        <button
          onClick={() => setActiveTab("note")}
          className={`px-3 py-1 text-sm rounded-t ${
            activeTab === "note" 
              ? "bg-muted text-foreground font-medium" 
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          笔记
        </button>
        <button
          onClick={() => setActiveTab("reminder")}
          className={`px-3 py-1 text-sm rounded-t flex items-center gap-1 ${
            activeTab === "reminder" 
              ? "bg-muted text-foreground font-medium" 
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          每日提醒
          {activeReminders.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center animate-pulse">
              {activeReminders.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === "note" ? (
        <>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            onBlur={saveNote}
            placeholder="在这里记录你的投资想法..."
            className="w-full h-48 p-3 rounded-lg border border-border bg-background resize-none text-sm"
          />
          <p className="text-xs text-muted-foreground">自动保存到本地</p>
        </>
      ) : (
        <div className="space-y-3">
          {/* 添加新提醒 */}
          <div className="flex gap-2">
            <Input
              value={newReminderText}
              onChange={e => setNewReminderText(e.target.value)}
              placeholder="提醒内容..."
              className="flex-1 h-8"
              onKeyDown={e => e.key === "Enter" && addReminder()}
            />
            <Input
              type="time"
              value={newReminderTime}
              onChange={e => setNewReminderTime(e.target.value)}
              className="w-24 h-8"
            />
            <Button size="sm" className="h-8" onClick={addReminder}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {/* 提醒列表 */}
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {reminders.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm py-4">
                暂无提醒，添加一个每日提醒吧
              </div>
            ) : (
              reminders.map(reminder => {
                const isAlerting = shouldShowAlert(reminder)
                return (
                  <div 
                    key={reminder.id} 
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 transition-all ${
                      isAlerting 
                        ? "bg-red-500/20 border-2 border-red-500 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]" 
                        : reminder.acknowledged
                          ? "bg-emerald-500/10 border border-emerald-500/30"
                          : "bg-muted/50 border border-border"
                    }`}
                  >
                    <Clock className={`w-4 h-4 flex-shrink-0 ${isAlerting ? "text-red-500" : "text-muted-foreground"}`} />
                    <span className="text-xs text-muted-foreground">{reminder.time}</span>
                    <span className={`flex-1 text-sm ${isAlerting ? "text-red-500 font-semibold" : ""}`}>
                      {reminder.text}
                    </span>
                    
                    {isAlerting ? (
                      <Button 
                        size="sm" 
                        className="h-6 px-2 bg-red-500 hover:bg-red-600 text-white text-xs"
                        onClick={() => acknowledgeReminder(reminder.id)}
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        确认
                      </Button>
                    ) : reminder.acknowledged ? (
                      <span className="text-xs text-emerald-500 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        已确认
                      </span>
                    ) : (
                      <button
                        onClick={() => toggleReminder(reminder.id)}
                        className={`text-xs px-2 py-0.5 rounded ${
                          reminder.enabled 
                            ? "bg-emerald-500/20 text-emerald-500" 
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {reminder.enabled ? "开启" : "关闭"}
                      </button>
                    )}
                    
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 text-muted-foreground hover:text-red-500" 
                      onClick={() => deleteReminder(reminder.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                )
              })
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            提醒将在设定时间后显示红色闪烁，手动确认后停止
          </p>
        </div>
      )}
    </div>
  )
}

// 汇率计算器
const currencies = [
  { code: "USD", name: "美元", symbol: "$" },
  { code: "CNY", name: "人民币", symbol: "¥" },
  { code: "HKD", name: "港币", symbol: "HK$" },
  { code: "EUR", name: "欧元", symbol: "€" },
  { code: "JPY", name: "日元", symbol: "¥" },
  { code: "GBP", name: "英镑", symbol: "£" },
]

function CurrencyConverterTool({ onClose }: { onClose: () => void }) {
  const [amount, setAmount] = useState("100")
  const [fromCurrency, setFromCurrency] = useState("USD")
  const [toCurrency, setToCurrency] = useState("CNY")
  const [rates, setRates] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await fetch("https://api.frankfurter.app/latest?from=USD")
        if (res.ok) {
          const data = await res.json()
          setRates({ USD: 1, ...data.rates })
        }
      } catch {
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

  const toCurrencyInfo = currencies.find(c => c.code === toCurrency)

  return (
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
  )
}

interface ToolItem {
  icon: typeof Calculator
  color: string
  hoverColor: string
  label: string
  component: ((props: { onClose: () => void }) => React.ReactNode) | null
}

const tools: ToolItem[] = [
  { icon: Calculator, color: "bg-red-500", hoverColor: "hover:bg-red-600", label: "科学计算器", component: ScientificCalculator },
  { icon: Target, color: "bg-orange-500", hoverColor: "hover:bg-orange-600", label: "仓位计算器", component: PositionCalculator },
  { icon: Bell, color: "bg-yellow-500", hoverColor: "hover:bg-yellow-600", label: "价格提醒", component: PriceAlert },
  { icon: StickyNote, color: "bg-green-500", hoverColor: "hover:bg-green-600", label: "快速笔记", component: QuickNote },
  { icon: PiggyBank, color: "bg-blue-500", hoverColor: "hover:bg-blue-600", label: "定投模拟", component: null },
  { icon: ArrowRightLeft, color: "bg-indigo-500", hoverColor: "hover:bg-indigo-600", label: "汇率计算", component: CurrencyConverterTool },
  { icon: Youtube, color: "bg-red-600", hoverColor: "hover:bg-red-700", label: "YouTube", component: null },
]

export function Toolbox() {
  const [activeTool, setActiveTool] = useState<ToolItem | null>(null)
  const [activeReminderCount, setActiveReminderCount] = useState(0)

  // Check for active reminders periodically
  useEffect(() => {
    const checkReminders = () => {
      try {
        const savedReminders = localStorage.getItem("dailyReminders")
        if (!savedReminders) {
          setActiveReminderCount(0)
          return
        }
        const reminders: DailyReminder[] = JSON.parse(savedReminders)
        const today = new Date().toDateString()
        const now = new Date()
        
        const activeCount = reminders.filter(r => {
          if (!r.enabled) return false
          if (r.lastAckDate === today && r.acknowledged) return false
          const [hours, minutes] = r.time.split(":").map(Number)
          const reminderTime = new Date()
          reminderTime.setHours(hours, minutes, 0, 0)
          return now >= reminderTime
        }).length
        
        setActiveReminderCount(activeCount)
      } catch {
        setActiveReminderCount(0)
      }
    }
    
    checkReminders()
    const interval = setInterval(checkReminders, 30000) // Check every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const handleToolClick = (tool: ToolItem) => {
    if (tool.label === "YouTube") {
      // Open YouTube in a popup window (iframe not allowed by YouTube)
      window.open(
        "https://www.youtube.com",
        "YouTube",
        "width=1200,height=800,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes"
      )
    } else if (tool.component) {
      setActiveTool(tool)
    }
  }

  return (
    <>
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground mr-1">|</span>
        {tools.map((tool, index) => {
          const Icon = tool.icon
          const isEnabled = tool.component || tool.label === "YouTube"
          const hasActiveReminder = tool.label === "快速笔记" && activeReminderCount > 0
          return (
            <button
              key={index}
              onClick={() => handleToolClick(tool)}
              className={`relative w-7 h-7 rounded-md ${tool.color} ${tool.hoverColor} flex items-center justify-center transition-all hover:scale-110 shadow-sm ${!isEnabled ? 'opacity-50 cursor-not-allowed' : ''} ${hasActiveReminder ? 'animate-pulse ring-2 ring-red-500 ring-offset-1 ring-offset-background' : ''}`}
              title={tool.label}
              disabled={!isEnabled}
            >
              <Icon className="w-3.5 h-3.5 text-white" />
              {hasActiveReminder && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold animate-bounce">
                  {activeReminderCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <Dialog open={!!activeTool} onOpenChange={() => setActiveTool(null)}>
        <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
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
