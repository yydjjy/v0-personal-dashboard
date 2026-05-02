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
import { MarketStatus } from "@/components/dashboard/market-status"
import { AISummary } from "@/components/dashboard/ai-summary"
import { PolymarketTracker } from "@/components/dashboard/polymarket-tracker"

export default function DashboardPage() {
  const [showFloatingPrices, setShowFloatingPrices] = useState(false)

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/95 backdrop-blur-xl">
        <div className="w-full px-4 py-2">
          <div className="flex items-center justify-between">
            {/* Left - Logo & Time */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                  <Fish className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h1 className="text-sm font-bold text-orange-500">天才小鱼</h1>
                  <p className="text-[10px] text-muted-foreground">Polymarket 监测版 v2.0</p>
                </div>
              </div>
              <HeaderWeatherDate />
            </div>

            {/* Center - Market Status */}
            <div className="hidden lg:flex">
              <MarketStatus />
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

      {/* Scrolling Ticker */}
      <div className="border-b border-border/50 bg-card/30 overflow-hidden">
        <div className="w-full px-4 py-1.5 flex items-center gap-4">
          <QuickLinks />
          <Toolbox />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full px-4 py-3">
        <div className="flex gap-4 h-full">
          {/* Left Main Area - 75% */}
          <div className="flex-1 flex flex-col gap-3" style={{ width: "75%" }}>
            {/* Polymarket Tracker - Top Section */}
            <div style={{ height: "320px" }}>
              <PolymarketTracker />
            </div>

            {/* Musk & CZ Tweets - Side by Side */}
            <div className="grid grid-cols-2 gap-3" style={{ height: "280px" }}>
              <MuskTweets />
              <CZTweet />
            </div>

            {/* News Feed - Bottom */}
            <div className="flex-1" style={{ minHeight: "200px" }}>
              <NewsFeed />
            </div>
          </div>

          {/* Right Sidebar - 25% */}
          <div className="flex flex-col gap-3" style={{ width: "280px" }}>
            {/* Pomodoro Timer */}
            <Pomodoro />

            {/* Portfolio Tracker */}
            <div style={{ height: "180px" }}>
              <PortfolioTracker />
            </div>

            {/* Watchlist - Stocks & Crypto */}
            <div className="flex-1 bg-card/30 border border-border/50 rounded-lg p-3 overflow-hidden">
              <PricesPanel />
            </div>

            {/* AI Summary */}
            <div style={{ height: "180px" }}>
              <AISummary />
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
