"use client"

import { useState } from "react"
import { Fish, BarChart2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FloatingPrices } from "@/components/dashboard/floating-prices"
import { TodoList } from "@/components/dashboard/todo-list"
import { NewsFeed } from "@/components/dashboard/news-feed"
import { PricesPanel } from "@/components/dashboard/prices-panel"
import { HeaderWeatherDate } from "@/components/dashboard/header-weather-date"
import { Hitokoto } from "@/components/dashboard/hitokoto"
import { QuickLinks } from "@/components/dashboard/quick-links"
import { WorldClock } from "@/components/dashboard/world-clock"
import { Pomodoro } from "@/components/dashboard/pomodoro"
import { EarthquakeWidget } from "@/components/dashboard/earthquake-widget"
import { Toolbox } from "@/components/dashboard/toolbox"

import { PortfolioTracker } from "@/components/dashboard/portfolio-tracker"
import { ThemeToggle } from "@/components/dashboard/theme-toggle"
import { MuskTweets } from "@/components/dashboard/musk-tweets"
import { CZTweet } from "@/components/dashboard/cz-tweet"
import { PolymarketEmbed } from "@/components/dashboard/polymarket-embed"

export default function DashboardPage() {
  const [showFloatingPrices, setShowFloatingPrices] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="w-full px-3 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Logo */}
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                  <Fish className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h1 className="text-base font-bold text-orange-500">天才小鱼</h1>
                  <p className="text-xs text-muted-foreground hidden sm:block">个人仪表盘</p>
                </div>
              </div>
              {/* Time, Date, Weather - merged */}
              <div className="hidden md:block">
                <HeaderWeatherDate />
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-4">
              <WorldClock />
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant={showFloatingPrices ? "default" : "outline"}
                size="sm"
                onClick={() => setShowFloatingPrices(!showFloatingPrices)}
                className="gap-2"
                title="实时行情悬浮窗"
              >
                <BarChart2 className="w-4 h-4" />
                <span className="hidden sm:inline">行情</span>
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Quick Links Bar */}
      <div className="border-b border-border/50 bg-card/20">
        <div className="w-full px-3 py-1.5 flex items-center">
          <QuickLinks />
          <Toolbox />
        </div>
      </div>

      {/* Main Content */}
      <main className="w-full px-3 py-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column - Pomodoro & Todo & Portfolio */}
          <div className="lg:col-span-2 space-y-3">
            <Pomodoro />
            <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden flex flex-col" style={{ height: "320px" }}>
              <div className="flex items-center justify-between px-3 py-2 border-b border-border/50 bg-card/50">
                <span className="text-sm font-medium text-foreground">备忘录</span>
                <span className="text-xs text-muted-foreground">!紧急 !!高 !中</span>
              </div>
              <div className="flex-1 p-3 overflow-hidden">
                <TodoList />
              </div>
            </div>
            <div style={{ height: "calc(100vh - 640px)" }}>
              <PortfolioTracker />
            </div>
          </div>

          {/* Middle Left - News Feed */}
          <div className="lg:col-span-4 space-y-3">
            <div style={{ height: "calc(100vh - 340px)" }}>
              <NewsFeed />
            </div>
            <Hitokoto />
          </div>

          {/* Middle Right - Musk Tweets & CZ Tweet & Earthquake */}
          <div className="lg:col-span-3 space-y-3">
            <div style={{ height: "calc(100vh - 540px)" }}>
              <MuskTweets />
            </div>
            <div style={{ height: "140px" }}>
              <CZTweet />
            </div>
            <div style={{ height: "180px" }}>
              <EarthquakeWidget />
            </div>
          </div>

          {/* Right Column - Prices & Polystrike */}
          <div className="lg:col-span-3 space-y-3">
            {/* Prices Panel */}
            <div className="bg-card/30 border border-border/50 rounded-lg p-3" style={{ height: "calc(100vh - 420px)" }}>
              <PricesPanel />
            </div>
            {/* Polystrike Tracker */}
            <div style={{ height: "200px" }}>
              <PolymarketEmbed />
            </div>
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

      {/* Floating Prices Widget */}
      {showFloatingPrices && (
        <FloatingPrices onClose={() => setShowFloatingPrices(false)} />
      )}
    </div>
  )
}
