"use client"

import { useState, useEffect } from "react"
import { Calendar, Bell, Plus, X, AlertTriangle, DollarSign, BarChart3, Fuel, Bitcoin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"

interface CalendarEvent {
  id: string
  date: string
  title: string
  category: "fed" | "earnings" | "data" | "crypto" | "commodity" | "custom"
  importance: "high" | "medium" | "low"
}

interface Reminder {
  id: string
  title: string
  condition: string
  active: boolean
}

// 2026年重要财经事件
const importantEvents: CalendarEvent[] = [
  { id: "1", date: "2026-01-29", title: "美联储FOMC利率决议", category: "fed", importance: "high" },
  { id: "2", date: "2026-01-31", title: "美国核心PCE物价指数公布", category: "data", importance: "high" },
  { id: "3", date: "2026-02-07", title: "美国1月非农就业数据", category: "data", importance: "high" },
  { id: "4", date: "2026-02-12", title: "美国1月CPI数据公布", category: "data", importance: "high" },
  { id: "5", date: "2026-02-13", title: "美国1月PPI数据公布", category: "data", importance: "medium" },
  { id: "6", date: "2026-03-19", title: "美联储FOMC利率决议", category: "fed", importance: "high" },
  { id: "7", date: "2026-04-15", title: "苹果Q1财报发布", category: "earnings", importance: "medium" },
  { id: "8", date: "2026-04-22", title: "特斯拉Q1财报发布", category: "earnings", importance: "medium" },
  { id: "9", date: "2026-05-01", title: "OPEC+产量会议", category: "commodity", importance: "medium" },
  { id: "10", date: "2026-05-06", title: "美联储FOMC利率决议", category: "fed", importance: "high" },
  { id: "11", date: "2026-06-01", title: "OPEC+产量会议", category: "commodity", importance: "medium" },
  { id: "12", date: "2026-06-17", title: "美联储FOMC利率决议", category: "fed", importance: "high" },
]

const categoryIcons = {
  fed: DollarSign,
  earnings: BarChart3,
  data: Calendar,
  crypto: Bitcoin,
  commodity: Fuel,
  custom: Bell,
}

const categoryColors = {
  fed: "text-amber-500 bg-amber-500/10",
  earnings: "text-blue-500 bg-blue-500/10",
  data: "text-green-500 bg-green-500/10",
  crypto: "text-orange-500 bg-orange-500/10",
  commodity: "text-purple-500 bg-purple-500/10",
  custom: "text-pink-500 bg-pink-500/10",
}

export function InvestmentCalendar() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [showAddReminder, setShowAddReminder] = useState(false)
  const [newReminder, setNewReminder] = useState({ title: "", condition: "" })
  const [activeTab, setActiveTab] = useState<"events" | "reminders">("events")

  useEffect(() => {
    const saved = localStorage.getItem("investmentReminders")
    if (saved) setReminders(JSON.parse(saved))
  }, [])

  const addReminder = () => {
    if (!newReminder.title.trim() || !newReminder.condition.trim()) return
    const reminder: Reminder = {
      id: Date.now().toString(),
      title: newReminder.title,
      condition: newReminder.condition,
      active: true,
    }
    const updated = [...reminders, reminder]
    setReminders(updated)
    localStorage.setItem("investmentReminders", JSON.stringify(updated))
    setNewReminder({ title: "", condition: "" })
    setShowAddReminder(false)
  }

  const removeReminder = (id: string) => {
    const updated = reminders.filter(r => r.id !== id)
    setReminders(updated)
    localStorage.setItem("investmentReminders", JSON.stringify(updated))
  }

  const toggleReminder = (id: string) => {
    const updated = reminders.map(r => r.id === id ? { ...r, active: !r.active } : r)
    setReminders(updated)
    localStorage.setItem("investmentReminders", JSON.stringify(updated))
  }

  // Filter upcoming events (next 60 days)
  const today = new Date()
  const upcomingEvents = importantEvents
    .filter(e => {
      const eventDate = new Date(e.date)
      const diffDays = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      return diffDays >= 0 && diffDays <= 60
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const diffDays = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    const dateFormatted = date.toLocaleDateString("zh-CN", { month: "short", day: "numeric" })
    if (diffDays === 0) return `今天`
    if (diffDays === 1) return `明天`
    if (diffDays <= 7) return `${diffDays}天后`
    return dateFormatted
  }

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center gap-1 px-2 py-1.5 border-b border-border/50 bg-card/50">
        <Calendar className="w-3.5 h-3.5 text-amber-500" />
        <span className="text-xs font-medium text-foreground">投资日历</span>
        <div className="ml-auto flex gap-1">
          <Button
            variant={activeTab === "events" ? "secondary" : "ghost"}
            size="sm"
            className="h-5 px-2 text-xs"
            onClick={() => setActiveTab("events")}
          >
            事件
          </Button>
          <Button
            variant={activeTab === "reminders" ? "secondary" : "ghost"}
            size="sm"
            className="h-5 px-2 text-xs"
            onClick={() => setActiveTab("reminders")}
          >
            提醒
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        {activeTab === "events" ? (
          <div className="p-2 space-y-1">
            {upcomingEvents.length === 0 ? (
              <div className="text-center text-muted-foreground text-xs py-4">暂无近期事件</div>
            ) : (
              upcomingEvents.map(event => {
                const Icon = categoryIcons[event.category]
                return (
                  <div key={event.id} className="flex items-center gap-2 p-1.5 rounded hover:bg-card/50">
                    <div className={`p-1 rounded ${categoryColors[event.category]}`}>
                      <Icon className="w-3 h-3" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-foreground truncate">{event.title}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(event.date)}</div>
                    </div>
                    {event.importance === "high" && (
                      <AlertTriangle className="w-3 h-3 text-red-500 flex-shrink-0" />
                    )}
                  </div>
                )
              })
            )}
          </div>
        ) : (
          <div className="p-2 space-y-1">
            <Button
              variant="outline"
              size="sm"
              className="w-full h-6 text-xs mb-2 bg-transparent"
              onClick={() => setShowAddReminder(!showAddReminder)}
            >
              <Plus className="w-3 h-3 mr-1" />
              添加提醒
            </Button>

            {showAddReminder && (
              <div className="space-y-1.5 p-2 bg-card/50 rounded mb-2">
                <Input
                  value={newReminder.title}
                  onChange={e => setNewReminder({ ...newReminder, title: e.target.value })}
                  placeholder="提醒名称 (如: 定投沪深300)"
                  className="h-6 text-xs"
                />
                <Input
                  value={newReminder.condition}
                  onChange={e => setNewReminder({ ...newReminder, condition: e.target.value })}
                  placeholder="触发条件 (如: 每月10号)"
                  className="h-6 text-xs"
                />
                <div className="flex gap-1">
                  <Button size="sm" className="h-5 text-xs flex-1" onClick={addReminder}>保存</Button>
                  <Button size="sm" variant="ghost" className="h-5 text-xs" onClick={() => setShowAddReminder(false)}>取消</Button>
                </div>
              </div>
            )}

            {reminders.length === 0 ? (
              <div className="text-center text-muted-foreground text-xs py-4">
                暂无提醒，点击上方按钮添加
              </div>
            ) : (
              reminders.map(reminder => (
                <div key={reminder.id} className="flex items-center gap-2 p-1.5 rounded hover:bg-card/50">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4"
                    onClick={() => toggleReminder(reminder.id)}
                  >
                    <Bell className={`w-3 h-3 ${reminder.active ? "text-amber-500" : "text-muted-foreground"}`} />
                  </Button>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs ${reminder.active ? "text-foreground" : "text-muted-foreground line-through"}`}>
                      {reminder.title}
                    </div>
                    <div className="text-xs text-muted-foreground">{reminder.condition}</div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => removeReminder(reminder.id)}>
                    <X className="w-2.5 h-2.5" />
                  </Button>
                </div>
              ))
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
