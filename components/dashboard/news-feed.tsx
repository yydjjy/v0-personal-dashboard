"use client"

import { ScrollArea } from "@/components/ui/scroll-area"

import { useState, useEffect } from "react"
import useSWR from "swr"
import { Newspaper, Bitcoin, ExternalLink, RefreshCw, Cpu, Zap, Car, Brain } from "lucide-react"

import { Button } from "@/components/ui/button"

type NewsCategory = "crypto" | "economic" | "ai" | "chip" | "energy" | "ev" | "all"

interface NewsItem {
  title: string
  link: string
  pubDate: string
  category: string
  source: string
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

const categoryConfig: Record<string, { icon: typeof Newspaper; color: string; label: string }> = {
  crypto: { icon: Bitcoin, color: "text-orange-500 bg-orange-500/10", label: "区块链" },
  economic: { icon: Newspaper, color: "text-blue-500 bg-blue-500/10", label: "财经" },
  ai: { icon: Brain, color: "text-purple-500 bg-purple-500/10", label: "AI" },
  chip: { icon: Cpu, color: "text-cyan-500 bg-cyan-500/10", label: "芯片" },
  energy: { icon: Zap, color: "text-yellow-500 bg-yellow-500/10", label: "电力" },
  ev: { icon: Car, color: "text-green-500 bg-green-500/10", label: "新能源" },
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 0 || diffInSeconds < 60) return "刚刚"
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}分钟前`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}小时前`
  return `${Math.floor(diffInSeconds / 86400)}天前`
}

export function NewsFeed() {
  const { data, mutate, isValidating } = useSWR<{ news: NewsItem[] }>("/api/news", fetcher, {
    refreshInterval: 60000, // 1分钟自动刷新
    revalidateOnFocus: true,
    dedupingInterval: 30000,
  })
  
  const [filter, setFilter] = useState<NewsCategory>("all")
  const [updateTime, setUpdateTime] = useState("")

  useEffect(() => {
    if (data?.news) {
      setUpdateTime(new Date().toLocaleString("zh-CN", { 
        month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" 
      }))
    }
  }, [data])

  const handleRefresh = () => {
    mutate()
  }

  const news = data?.news || []
  const filteredNews = filter === "all" ? news : news.filter(n => n.category === filter)

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center gap-2 px-3 py-1.5 border-b border-border/50 bg-card/50">
        <Newspaper className="w-3.5 h-3.5 text-amber-500" />
        <span className="text-xs font-medium text-foreground">实时资讯</span>
        <span className="text-xs text-muted-foreground ml-auto">{updateTime}</span>
        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={handleRefresh} disabled={isValidating}>
          <RefreshCw className={`w-3 h-3 ${isValidating ? "animate-spin" : ""}`} />
        </Button>
      </div>
      
      {/* Filter tabs */}
      <div className="flex items-center gap-1 px-2 py-1 border-b border-border/30 overflow-x-auto">
        <Button
          variant={filter === "all" ? "secondary" : "ghost"}
          size="sm"
          className="h-5 px-2 text-xs"
          onClick={() => setFilter("all")}
        >
          全部
        </Button>
        {Object.entries(categoryConfig).map(([key, config]) => (
          <Button
            key={key}
            variant={filter === key ? "secondary" : "ghost"}
            size="sm"
            className="h-5 px-2 text-xs"
            onClick={() => setFilter(key as NewsCategory)}
          >
            {config.label}
          </Button>
        ))}
      </div>
      
      <ScrollArea className="flex-1 overflow-y-auto scrollbar-thin" style={{ scrollbarGutter: "stable" }}>
        <div className="divide-y divide-border/30 pr-1">
          {filteredNews.length === 0 ? (
            <div className="text-center text-muted-foreground py-8 text-sm">
              {isValidating ? "加载中..." : "暂无资讯"}
            </div>
          ) : (
            filteredNews.map((item, index) => {
              const config = categoryConfig[item.category] || categoryConfig.economic
              const Icon = config.icon
              return (
                <a
                  key={index}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 px-2 py-1.5 hover:bg-card/50 transition-colors group"
                >
                  <div className="flex-shrink-0 mt-0.5">
                    <Icon className={`w-3 h-3 ${config.color.split(" ")[0]}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs text-foreground group-hover:text-amber-500 transition-colors line-clamp-2 leading-relaxed">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-xs px-1 py-0.5 rounded ${config.color}`}>
                        {config.label}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {item.source} · {formatTimeAgo(item.pubDate)}
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" />
                </a>
              )
            })
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
