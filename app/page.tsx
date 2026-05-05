"use client"

import { useState } from "react"
import { Fish, BarChart2, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FloatingPrices } from "@/components/dashboard/floating-prices"
import { NewsFeed } from "@/components/dashboard/news-feed"
import { PricesPanel } from "@/components/dashboard/prices-panel"
import { HeaderWeatherDate } from "@/components/dashboard/header-weather-date"
import { QuickLinks } from "@/components/dashboard/quick-links"
import { Pomodoro } from "@/components/dashboard/pomodoro"
import { Toolbox } from "@/components/dashboard/toolbox"
import { PortfolioTracker } from "@/components/dashboard/portfolio-tracker"
import { ThemeToggle } from "@/components/dashboard/theme-toggle"
import { MuskTweets } from "@/components/dashboard/musk-tweets"
import { CZTweet } from "@/components/dashboard/cz-tweet"
import { PolymarketEmbed } from "@/components/dashboard/polymarket-embed"
import { TelegramFeed } from "@/components/dashboard/telegram-feed"

export default function DashboardPage() {
  const [showFloatingPrices, setShowFloatingPrices] = useState(false)

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/95 backdrop-blur-xl">
        <div className="w-full px-4 py-2">
          <div className="flex items-center justify-between">
            {/* Left - Logo */}
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                <Fish className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-orange-500">天才小鱼</h1>
                <p className="text-[10px] text-muted-foreground">行情监测版 v2.0</p>
              </div>
            </div>

            {/* Center - Time & Weather */}
            <div className="hidden md:flex">
              <HeaderWeatherDate />
            </div>

            {/* Right - Actions */}
            <div className="flex items-center gap-2">
              <Button
                variant={showFloatingPrices ? "default" : "outline"}
                size="sm"
                onClick={() => setShowFloatingPrices(!showFloatingPrices)}
                className="gap-2 h-8"
              >
                <BarChart2 className="w-4 h-4" />
                <span className="hidden sm:inline">行情</span>
              </Button>
              <ThemeToggle />
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Quick Links & Tools Bar */}
      <div className="border-b border-border/50 bg-card/30 overflow-hidden">
        <div className="w-full px-4 py-1.5 flex items-center gap-4">
          <QuickLinks />
          <Toolbox />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full px-4 py-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 h-full">
          {/* Left Column - News & Tweets */}
          <div className="lg:col-span-6 space-y-3">
            {/* News Feed */}
            <div className="bg-card/30 border border-border/50 rounded-lg" style={{ height: "calc(100vh - 300px)" }}>
              <NewsFeed />
            </div>
            
            {/* Pomodoro & Portfolio */}
            <div className="grid grid-cols-2 gap-3">
              <Pomodoro />
              <PortfolioTracker />
            </div>
          </div>

          {/* Middle Column - Tweets & Telegram */}
          <div className="lg:col-span-3 space-y-3">
            {/* Musk Tweets */}
            <div style={{ height: "calc(33vh - 60px)" }}>
              <MuskTweets />
            </div>
            
            {/* CZ Tweet */}
            <div style={{ height: "calc(33vh - 60px)" }}>
              <CZTweet />
            </div>
            
            {/* Telegram Feed */}
            <div style={{ height: "calc(33vh - 60px)" }}>
              <TelegramFeed />
            </div>
          </div>

          {/* Right Column - Prices */}
          <div className="lg:col-span-3 space-y-3">
            {/* Prices Panel */}
            <div className="bg-card/30 border border-border/50 rounded-lg p-3" style={{ height: "calc(100vh - 380px)" }}>
              <PricesPanel />
            </div>
            {/* Polystrike Tracker */}
            <div style={{ height: "160px" }}>
              <PolymarketEmbed />
            </div>
          </div>
        </div>
      </main>

      {/* Floating Prices Widget */}
      {showFloatingPrices && (
        <FloatingPrices onClose={() => setShowFloatingPrices(false)} />
      )}
    </div>
  )
}
