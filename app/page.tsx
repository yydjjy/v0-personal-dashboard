"use client"

import { useState, useEffect } from "react"
import { Fish } from "lucide-react"
import { TodoList } from "@/components/dashboard/todo-list"
import { NewsFeed } from "@/components/dashboard/news-feed"
import { PricesPanel } from "@/components/dashboard/prices-panel"
import { WeatherCalendar } from "@/components/dashboard/weather-calendar"
import { Hitokoto } from "@/components/dashboard/hitokoto"
import { QuickLinks } from "@/components/dashboard/quick-links"
import { WorldClock } from "@/components/dashboard/world-clock"
import { Pomodoro } from "@/components/dashboard/pomodoro"
import { EarthquakeWidget } from "@/components/dashboard/earthquake-widget"
import { Toolbox } from "@/components/dashboard/toolbox"
import { InvestmentCalendar } from "@/components/dashboard/investment-calendar"
import { PortfolioTracker } from "@/components/dashboard/portfolio-tracker"
import { MarketSentiment } from "@/components/dashboard/market-sentiment"
import { CurrencyConverter } from "@/components/dashboard/currency-converter"
import { ThemeToggle } from "@/components/dashboard/theme-toggle"

export default function DashboardPage() {
  const [currentTime, setCurrentTime] = useState<Date>(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    })
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="w-full px-3 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                <Fish className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <h1 className="text-base font-bold text-orange-500">天才小鱼</h1>
                <p className="text-xs text-muted-foreground hidden sm:block">个人仪表盘</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <WorldClock />
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <div className="text-right">
                <div className="text-xl font-mono font-semibold text-foreground">
                  {formatTime(currentTime)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatDate(currentTime)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Quick Links Bar */}
      <div className="border-b border-border/50 bg-card/20">
        <div className="w-full px-3 py-1.5">
          <QuickLinks />
        </div>
      </div>

      {/* Main Content */}
      <main className="w-full px-3 py-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column - Pomodoro & Todo & Portfolio */}
          <div className="lg:col-span-2 space-y-3">
            <Pomodoro />
            <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden flex flex-col" style={{ height: "200px" }}>
              <div className="flex items-center gap-2 px-3 py-2 border-b border-border/50 bg-card/50">
                <span className="text-sm font-medium text-foreground">备忘录</span>
              </div>
              <div className="flex-1 p-2 overflow-hidden">
                <TodoList />
              </div>
            </div>
            <div style={{ height: "calc(100vh - 520px)" }}>
              <PortfolioTracker />
            </div>
          </div>

          {/* Middle Left - News Feed */}
          <div className="lg:col-span-4 space-y-3">
            <div style={{ height: "calc(100vh - 300px)" }}>
              <NewsFeed />
            </div>
            <Hitokoto />
          </div>

          {/* Middle Right - Investment Calendar & Sentiment */}
          <div className="lg:col-span-3 space-y-3">
            <div style={{ height: "calc(100vh - 420px)" }}>
              <InvestmentCalendar />
            </div>
            <MarketSentiment />
            <div style={{ height: "100px" }}>
              <EarthquakeWidget />
            </div>
          </div>

          {/* Right Column - Calendar+Weather, Toolbox, Prices & Currency */}
          <div className="lg:col-span-3 space-y-3">
            {/* Top: Calendar with Weather + Toolbox */}
            <div className="flex gap-3">
              <div className="flex-1">
                <WeatherCalendar />
              </div>
              <div className="flex-shrink-0">
                <Toolbox />
              </div>
            </div>
            
            {/* Prices */}
            <div className="bg-card/30 border border-border/50 rounded-lg p-3">
              <PricesPanel />
            </div>

            {/* Currency Converter */}
            <CurrencyConverter />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/20 py-2">
        <div className="w-full px-3">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>数据每分钟自动刷新</span>
            <span>2026 天才小鱼</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
