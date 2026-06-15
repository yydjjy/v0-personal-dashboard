"use client"

import useSWR from "swr"
import { Calendar, ExternalLink, RefreshCw, Landmark } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface DailyStat {
  date: string
  count: number
}

interface WhiteHouseTwitterData {
  username: string
  marketTitle?: string
  windowStart?: string
  windowEnd?: string
  marketTotal?: number
  todayDate: string
  todayCount: number
  dailyStats: DailyStat[]
  source?: string
  lastSync?: string
  updatedAt: string
  cached?: boolean
  stale?: boolean
  error?: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatUpdateTime(dateStr?: string): string {
  if (!dateStr) return "--:--"
  return new Date(dateStr).toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatWindowDate(dateStr?: string): string {
  if (!dateStr) return ""
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(dateStr))
}

export function WhiteHouseTweetStats() {
  const { data, error, isLoading, isValidating, mutate } = useSWR<WhiteHouseTwitterData>(
    "/api/twitter/whitehouse",
    fetcher,
    {
      refreshInterval: 10 * 60 * 1000,
      revalidateOnFocus: true,
      dedupingInterval: 60 * 1000,
    },
  )

  const hasError = error || data?.error
  const dailyStats = data?.dailyStats || []
  const last7Days = dailyStats.slice(-7)
  const maxCount = Math.max(1, ...last7Days.map((stat) => stat.count))
  const monthTotal = dailyStats.reduce((sum, stat) => sum + stat.count, 0)
  const weekTotal = last7Days.reduce((sum, stat) => sum + stat.count, 0)

  return (
    <div className="h-full flex flex-col bg-card/30 rounded-lg border border-border/50 p-2">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium min-w-0">
          <Landmark className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <span className="truncate">White House</span>
          {data?.todayCount !== undefined && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 font-medium shrink-0">
              当前{data.todayCount}条
            </span>
          )}
          {data?.stale && (
            <span className="text-[9px] px-1 py-0.5 rounded bg-amber-500/10 text-amber-500 shrink-0">
              缓存
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-5 w-5" title="查看31天历史记录">
                <Calendar className="w-3 h-3" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogTitle className="flex items-center gap-2 text-base">
                <Calendar className="w-4 h-4" />
                白宫推文 - XTracker 市场统计
              </DialogTitle>
              <div className="text-[11px] text-muted-foreground -mt-1 space-y-0.5">
                <div>口径：XTracker / Polymarket，main feed posts + quote posts + reposts，排除回复</div>
                <div>
                  区间：{formatWindowDate(data?.windowStart)} ET → {formatWindowDate(data?.windowEnd)} ET
                </div>
              </div>
              <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
                {[0, 1, 2, 3, 4].map((weekIdx) => {
                  const weekStart = weekIdx * 7
                  const weekData = dailyStats.slice(weekStart, weekStart + 7)
                  if (weekData.length === 0) return null
                  const total = weekData.reduce((sum, stat) => sum + stat.count, 0)
                  return (
                    <div key={weekIdx} className="border border-border/50 rounded-lg p-2">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-muted-foreground">
                          {weekData[0]?.date.slice(5)} ~ {weekData[weekData.length - 1]?.date.slice(5)}
                        </span>
                        <span className="text-xs font-medium text-blue-500">共{total}条</span>
                      </div>
                      <div className="flex gap-1">
                        {weekData.map((stat) => (
                          <div key={stat.date} className="flex-1 flex flex-col items-center" title={`${stat.date}: ${stat.count}条`}>
                            <span className="text-[9px] text-muted-foreground">{stat.date.slice(8)}</span>
                            <span
                              className={cn(
                                "text-xs px-1.5 py-0.5 rounded font-medium min-w-[20px] text-center",
                                stat.count > 0 ? "bg-blue-500/20 text-blue-500" : "bg-muted text-muted-foreground",
                              )}
                            >
                              {stat.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
                <div className="pt-2 border-t border-border/50 flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">区间总计</span>
                  <span className="text-lg font-bold text-blue-500">{data?.marketTotal ?? monthTotal}条</span>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5"
            onClick={() => mutate(undefined, { revalidate: true })}
            disabled={isLoading || isValidating}
            title="刷新"
          >
            <RefreshCw className={cn("w-3 h-3", (isLoading || isValidating) && "animate-spin")} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5"
            onClick={() => window.open("https://x.com/WhiteHouse", "_blank")}
            title="打开 X 账号"
          >
            <ExternalLink className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        {isLoading && !data ? (
          <div className="h-full flex items-center justify-center text-xs text-muted-foreground">加载中...</div>
        ) : hasError ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
            <span>获取白宫推文统计失败</span>
            <Button variant="outline" size="sm" onClick={() => mutate()}>重试</Button>
          </div>
        ) : (
          <div className="h-full flex flex-col justify-between gap-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-md bg-blue-500/10 border border-blue-500/20 p-2">
                <div className="text-[10px] text-muted-foreground">区间当前总数</div>
                <div className="text-2xl font-bold text-blue-500 leading-none mt-1">{data?.marketTotal ?? data?.todayCount ?? 0}</div>
              </div>
              <div className="rounded-md bg-card/40 border border-border/50 p-2">
                <div className="text-[10px] text-muted-foreground">XTracker同步</div>
                <div className="text-sm font-bold text-foreground leading-none mt-2">{formatUpdateTime(data?.lastSync || data?.updatedAt)}</div>
              </div>
            </div>

            <div className="flex items-end gap-1 h-16 border border-border/40 rounded-md p-2 bg-background/20">
              {last7Days.map((stat, idx) => {
                const height = Math.max(8, Math.round((stat.count / maxCount) * 38))
                return (
                  <div key={stat.date} className="flex-1 h-full flex flex-col items-center justify-end gap-1" title={`${stat.date}: ${stat.count}条`}>
                    <div className="w-full rounded-sm bg-blue-500/70" style={{ height: `${height}px` }} />
                    <div className="text-[8px] leading-none text-muted-foreground">{idx === last7Days.length - 1 ? "今" : stat.date.slice(8)}</div>
                    <div className="text-[9px] leading-none font-medium text-blue-500">{stat.count}</div>
                  </div>
                )
              })}
            </div>

            <div className="text-[9px] text-muted-foreground flex justify-between border-t border-border/30 pt-1">
              <span>Jun 2 12PM ET → Jun 9 12PM ET</span>
              <span>{data?.source === "xtracker" ? "XTracker" : "更新"} {formatUpdateTime(data?.updatedAt)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
