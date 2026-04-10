"use client"

import { useEffect, useState, useCallback } from "react"
import { Quote, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface HitokotoData {
  hitokoto: string
  from: string
  from_who: string | null
}

export function Hitokoto() {
  const [data, setData] = useState<HitokotoData | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchHitokoto = useCallback(async () => {
    setLoading(true)
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)
      
      const res = await fetch("https://v1.hitokoto.cn/?c=a&c=b&c=c&c=d&c=k", {
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
      
      if (res.ok) {
        const text = await res.text()
        if (text.startsWith("{")) {
          const json = JSON.parse(text)
          setData(json)
        }
      }
    } catch {
      // Use fallback quotes if fetch fails
      const fallbackQuotes = [
        { hitokoto: "生活不止眼前的苟且，还有诗和远方。", from: "高晓松", from_who: null },
        { hitokoto: "世界上只有一种真正的英雄主义，那就是认清生活的真相后依然热爱生活。", from: "罗曼·罗兰", from_who: null },
        { hitokoto: "人生没有白走的路，每一步都算数。", from: "李宗盛", from_who: null },
        { hitokoto: "把每一天当作最后一天来过，总有一天你会发现你是对的。", from: "乔布斯", from_who: null },
      ]
      if (!data) {
        setData(fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)])
      }
    }
    setLoading(false)
  }, [data])

  useEffect(() => {
    fetchHitokoto()
  }, [fetchHitokoto])

  if (!data) {
    return (
      <div className="animate-pulse h-16 bg-card/30 rounded-lg" />
    )
  }

  return (
    <div className="p-3 bg-card/30 rounded-lg border border-border/50">
      <div className="flex items-start gap-2">
        <Quote className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-foreground leading-relaxed">
            {data.hitokoto}
          </p>
          <p className="text-xs text-muted-foreground mt-1.5">
            —— {data.from_who ? `${data.from_who}「${data.from}」` : data.from}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 flex-shrink-0"
          onClick={fetchHitokoto}
          disabled={loading}
        >
          <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>
    </div>
  )
}
