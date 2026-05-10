"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import useSWR from "swr"
import { Twitter, Heart, Repeat2, MessageCircle, ExternalLink, RefreshCw, Maximize2, X, Bell, BellRing, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface Tweet {
  id: string
  text: string
  createdAt: string
  likes: number
  retweets: number
  replies: number
  quotes: number
  isRetweet?: boolean
  isQuote?: boolean
  isSelfReply?: boolean
}

interface TwitterData {
  tweets: Tweet[]
  todayDate: string
  todayCount: number
  thirtyDayTotal?: number
  latestTweetId: string | null
  hasNewTweet?: boolean
  dailyStats?: { date: string; count: number }[]
  updatedAt: string
  error?: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M"
  if (num >= 1000) return (num / 1000).toFixed(1) + "K"
  return num.toString()
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return "刚刚"
  if (diffMins < 60) return `${diffMins}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 7) return `${diffDays}天前`
  return date.toLocaleDateString("zh-CN", { month: "short", day: "numeric" })
}

export function MuskTweets() {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isNewTweet, setIsNewTweet] = useState(false)
  const [notificationEnabled, setNotificationEnabled] = useState(true)
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default")
  const [highlightedTweetId, setHighlightedTweetId] = useState<string | null>(null)
  const [highlightEndTime, setHighlightEndTime] = useState<number | null>(null)
  const [popupTweet, setPopupTweet] = useState<Tweet | null>(null)
  const [showPopup, setShowPopup] = useState(false)
  const [popupColorIndex, setPopupColorIndex] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("musk-popup-color-index")
      return saved ? parseInt(saved, 10) % 7 : 0
    }
    return 0
  })
  const audioContextRef = useRef<AudioContext | null>(null)
  
  // Rainbow colors: red, orange, yellow, green, cyan, blue, purple
  const rainbowColors = [
    { border: "border-red-500", shadow: "shadow-[0_0_30px_rgba(239,68,68,0.5)]", gradient: "from-red-500 to-rose-500", name: "红" },
    { border: "border-orange-500", shadow: "shadow-[0_0_30px_rgba(249,115,22,0.5)]", gradient: "from-orange-500 to-amber-500", name: "橙" },
    { border: "border-yellow-500", shadow: "shadow-[0_0_30px_rgba(234,179,8,0.5)]", gradient: "from-yellow-500 to-amber-400", name: "黄" },
    { border: "border-green-500", shadow: "shadow-[0_0_30px_rgba(34,197,94,0.5)]", gradient: "from-green-500 to-emerald-500", name: "绿" },
    { border: "border-cyan-500", shadow: "shadow-[0_0_30px_rgba(6,182,212,0.5)]", gradient: "from-cyan-500 to-teal-500", name: "青" },
    { border: "border-blue-500", shadow: "shadow-[0_0_30px_rgba(59,130,246,0.5)]", gradient: "from-blue-500 to-indigo-500", name: "蓝" },
    { border: "border-purple-500", shadow: "shadow-[0_0_30px_rgba(168,85,247,0.5)]", gradient: "from-purple-500 to-violet-500", name: "紫" },
  ]
  const highlightTimerRef = useRef<NodeJS.Timeout | null>(null)
  const lastSeenTweetIdRef = useRef<string | null>(null)
  const isFirstLoadRef = useRef(true)
  
  // Request notification permission on mount
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission)
    }
  }, [])
  
  // Frontend polls frequently but server caches - only real Twitter API calls every 30s
  const { data, error, isLoading, isValidating, mutate } = useSWR<TwitterData>("/api/twitter", fetcher, {
    refreshInterval: 15000, // Check every 15 seconds (server caches for 30s)
    revalidateOnFocus: true,
    dedupingInterval: 10000,
  })
  
  const handleRefresh = useCallback(() => {
    mutate(undefined, { revalidate: true })
  }, [mutate])
  
  // Request notification permission
  const requestNotificationPermission = useCallback(async () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      const permission = await Notification.requestPermission()
      setNotificationPermission(permission)
      return permission === "granted"
    }
    return false
  }, [])

  // Cleanup audio context on unmount
  useEffect(() => {
    return () => {
      audioContextRef.current?.close()
    }
  }, [])

  // Send browser notification (works in background)
  const sendBrowserNotification = useCallback((tweetText: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) return
    if (Notification.permission !== "granted") return
    
    try {
      const notification = new Notification("Elon Musk 发布新推文!", {
        body: tweetText.slice(0, 100) + (tweetText.length > 100 ? "..." : ""),
        icon: "https://abs.twimg.com/sticky/default_profile_images/default_profile_400x400.png",
        tag: "musk-tweet",
        requireInteraction: true,
        silent: false,
      })
      
      notification.onclick = () => {
        window.focus()
        notification.close()
      }
      
      // Auto close after 10 seconds
      setTimeout(() => notification.close(), 10000)
    } catch {
      // Notification failed
    }
  }, [])

  // Play water drop sound for 10 seconds using Web Audio API
  const playNotification = useCallback((tweet?: Tweet) => {
    if (!notificationEnabled) return
    
    // Send browser notification for background alerts
    if (tweet?.text && document.hidden) {
      sendBrowserNotification(tweet.text)
    }
    
    // Show popup for new tweet with auto-close after 1 minute
    if (tweet) {
      setPopupTweet(tweet)
      setShowPopup(true)
      // Cycle to next rainbow color and persist
      setPopupColorIndex(prev => {
        const next = (prev + 1) % 7
        localStorage.setItem("musk-popup-color-index", next.toString())
        return next
      })
      
      // Auto-close popup after 60 seconds
      setTimeout(() => {
        setShowPopup(false)
      }, 60000)
    }
    
    try {
      // Create or resume audio context
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      }
      const ctx = audioContextRef.current
      if (ctx.state === 'suspended') {
        ctx.resume()
      }
      
      // Play water drop sound effect
      const playWaterDrop = (time: number) => {
        // Create oscillator for the drop
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        const filter = ctx.createBiquadFilter()
        
        osc.connect(filter)
        filter.connect(gain)
        gain.connect(ctx.destination)
        
        // Water drop starts high and drops in pitch
        osc.type = 'sine'
        const startFreq = 800 + Math.random() * 400
        osc.frequency.setValueAtTime(startFreq, time)
        osc.frequency.exponentialRampToValueAtTime(200 + Math.random() * 100, time + 0.15)
        
        // Low pass filter for softer sound
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(1500, time)
        
        // Quick attack, medium decay
        gain.gain.setValueAtTime(0, time)
        gain.gain.linearRampToValueAtTime(0.3, time + 0.01)
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2)
        
        osc.start(time)
        osc.stop(time + 0.25)
      }
      
      const now = ctx.currentTime
      // Play random water drops over 10 seconds
      for (let i = 0; i < 25; i++) {
        const dropTime = now + (i * 0.4) + (Math.random() * 0.2)
        if (dropTime < now + 10) {
          playWaterDrop(dropTime)
        }
      }
      
      // Vibrate pattern (if supported)
      if (navigator.vibrate) {
        navigator.vibrate([100, 200, 100, 200, 100])
      }
      
      setIsNewTweet(true)
      setTimeout(() => setIsNewTweet(false), 5000)
    } catch {
      // Audio not supported, just show visual notification
      setIsNewTweet(true)
      setTimeout(() => setIsNewTweet(false), 5000)
    }
  }, [notificationEnabled, sendBrowserNotification])

  // Check for new tweets - only trigger on genuine new tweets from API
  useEffect(() => {
    if (!data?.latestTweetId) return
    
    // First load: just record the ID, never notify
    if (isFirstLoadRef.current) {
      lastSeenTweetIdRef.current = data.latestTweetId
      isFirstLoadRef.current = false
      return
    }
    
    // Only notify if:
    // 1. API explicitly says hasNewTweet (server detected new tweet via since_id)
    // 2. AND ID changed from what we last saw
    // This prevents false positives from server restarts or cache refreshes
    const isGenuineNewTweet = 
      data.hasNewTweet === true && 
      lastSeenTweetIdRef.current && 
      data.latestTweetId !== lastSeenTweetIdRef.current
    
    if (isGenuineNewTweet) {
      const latestTweet = data.tweets?.[0]
      playNotification(latestTweet)
      
      // Set highlight for 10 minutes
      setHighlightedTweetId(data.latestTweetId)
      setHighlightEndTime(Date.now() + 10 * 60 * 1000)
      
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
      }
      highlightTimerRef.current = setTimeout(() => {
        setHighlightedTweetId(null)
        setHighlightEndTime(null)
      }, 10 * 60 * 1000)
    }
    
    // Always update the last seen ID
    lastSeenTweetIdRef.current = data.latestTweetId
  }, [data?.latestTweetId, data?.hasNewTweet, data?.tweets, playNotification])


  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  const tweets = data?.tweets || []
  const hasError = error || data?.error

  return (
    <>
      <div className="h-full flex flex-col bg-card/30 rounded-lg border border-border/50 p-2">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium">
            <Twitter className="w-3.5 h-3.5 text-sky-500" />
            <span>Elon Musk</span>
            {data?.todayCount !== undefined && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-500 font-medium">
                今日{data.todayCount}条
              </span>
            )}
            {data?.thirtyDayTotal !== undefined && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 font-medium">
                30天{data.thirtyDayTotal}条
              </span>
            )}
            {data?.dailyStats && data.dailyStats.length > 0 && (
              <div className="flex items-center gap-1 ml-1">
                {/* Show last 7 days inline */}
                <div className="flex items-center gap-0.5">
                  {data.dailyStats.slice(-7).map((stat, idx, arr) => (
                    <div
                      key={stat.date}
                      className="flex flex-col items-center"
                      title={`${stat.date}: ${stat.count}条`}
                    >
                      <span className="text-[8px] text-muted-foreground">
                        {idx === arr.length - 1 ? "今" : stat.date.slice(8)}
                      </span>
                      <span className={cn(
                        "text-[9px] px-1 rounded font-medium min-w-[16px] text-center",
                        stat.count > 0 ? "bg-sky-500/20 text-sky-500" : "bg-muted text-muted-foreground"
                      )}>
                        {stat.count}
                      </span>
                    </div>
                  ))}
                </div>
                {/* 31-day history button */}
                <Dialog>
                  <DialogTrigger asChild>
                    <button
                      className="h-5 w-5 ml-1 flex items-center justify-center rounded hover:bg-muted"
                      title="查看31天历史记录"
                    >
                      <Calendar className="w-3 h-3 text-muted-foreground hover:text-sky-500" />
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogTitle className="flex items-center gap-2 text-base">
                      <Calendar className="w-4 h-4" />
                      马斯克推文 - 31天历史记录
                    </DialogTitle>
                    <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
                      {[0, 1, 2, 3, 4].map(weekIdx => {
                        const weekStart = weekIdx * 7
                        const weekEnd = Math.min(weekStart + 7, data.dailyStats!.length)
                        const weekData = data.dailyStats!.slice(weekStart, weekEnd)
                        if (weekData.length === 0) return null
                        const weekTotal = weekData.reduce((sum, d) => sum + d.count, 0)
                        const startDate = weekData[0]?.date
                        const endDate = weekData[weekData.length - 1]?.date
                        
                        return (
                          <div key={weekIdx} className="border border-border/50 rounded-lg p-2">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs text-muted-foreground">
                                {startDate?.slice(5)} ~ {endDate?.slice(5)}
                              </span>
                              <span className="text-xs font-medium text-sky-500">
                                共{weekTotal}条
                              </span>
                            </div>
                            <div className="flex gap-1">
                              {weekData.map((stat) => (
                                <div
                                  key={stat.date}
                                  className="flex-1 flex flex-col items-center"
                                  title={`${stat.date}: ${stat.count}条`}
                                >
                                  <span className="text-[9px] text-muted-foreground">
                                    {stat.date.slice(8)}
                                  </span>
                                  <span className={cn(
                                    "text-xs px-1.5 py-0.5 rounded font-medium min-w-[20px] text-center",
                                    stat.count > 0 ? "bg-sky-500/20 text-sky-500" : "bg-muted text-muted-foreground"
                                  )}>
                                    {stat.count}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                      <div className="pt-2 border-t border-border/50 flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">31天总计</span>
                        <span className="text-lg font-bold text-sky-500">
                          {data.dailyStats!.reduce((sum, d) => sum + d.count, 0)}条
                        </span>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-5 w-5 relative",
                isNewTweet && "text-amber-500"
              )}
              onClick={async () => {
                if (notificationPermission !== "granted") {
                  await requestNotificationPermission()
                }
                setNotificationEnabled(!notificationEnabled)
              }}
              title={
                notificationPermission !== "granted" 
                  ? "点击开启后台通知权限" 
                  : notificationEnabled 
                    ? "关闭通知" 
                    : "开启通知"
              }
            >
              {isNewTweet ? (
                <BellRing className="w-3 h-3 animate-bell-ring" />
              ) : (
                <Bell className={cn("w-3 h-3", !notificationEnabled && "opacity-50")} />
              )}
              {notificationEnabled && notificationPermission === "granted" && (
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              )}
              {notificationEnabled && notificationPermission !== "granted" && (
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-amber-500 rounded-full" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5"
              onClick={handleRefresh}
              disabled={isLoading || isValidating}
            >
              <RefreshCw className={cn("w-3 h-3", (isLoading || isValidating) && "animate-spin")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5"
              onClick={() => setIsFullscreen(true)}
            >
              <Maximize2 className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5"
              onClick={() => window.open("https://twitter.com/elonmusk", "_blank")}
            >
              <ExternalLink className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Tweets List */}
        <div className={cn(
          "flex-1 overflow-y-auto scrollbar-thin space-y-1",
          isNewTweet && "ring-2 ring-amber-500/50 rounded"
        )}>
          {isLoading && tweets.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
              加载中...
            </div>
          ) : hasError ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-xs gap-2">
              <span>获取推文失败</span>
              <Button variant="outline" size="sm" onClick={() => mutate()}>
                重试
              </Button>
            </div>
          ) : tweets.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-xs gap-1">
              <span>今日暂无推文</span>
              <span className="text-[9px]">北京时间0点重置</span>
            </div>
          ) : (
            tweets.map((tweet, index) => (
              <TweetCard 
                key={tweet.id} 
                tweet={tweet} 
                compact 
                isNew={index === 0 && isNewTweet}
                isHighlighted={tweet.id === highlightedTweetId}
              />
            ))
          )}
        </div>

        <div className="mt-1 pt-1 border-t border-border/30 text-[9px] text-muted-foreground flex justify-between">
          <span className="flex items-center gap-1">
            <span className={cn(
              "w-1.5 h-1.5 rounded-full",
              notificationEnabled ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground"
            )} />
            {notificationEnabled 
              ? notificationPermission === "granted" 
                ? "后台实时监测中" 
                : "实时监测中(点击铃铛开启后台通知)"
              : "监测已暂停"
            }
          </span>
          {data?.updatedAt && (
            <span>更新: {new Date(data.updatedAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          )}
        </div>
      </div>

      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-2xl max-h-[80vh] p-0 overflow-hidden flex flex-col" aria-describedby={undefined}>
          <DialogTitle className="sr-only">Elon Musk Tweets</DialogTitle>
          <div className="flex items-center justify-between p-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Twitter className="w-5 h-5 text-sky-500" />
              <span className="font-medium">Elon Musk</span>
              <span className="text-muted-foreground text-sm">@elonmusk</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open("https://twitter.com/elonmusk", "_blank")}
              >
                <ExternalLink className="w-4 h-4 mr-1" />
                打开Twitter
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setIsFullscreen(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {tweets.map((tweet, index) => (
              <TweetCard key={tweet.id} tweet={tweet} isNew={index === 0 && isNewTweet} isHighlighted={tweet.id === highlightedTweetId} />
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* New Tweet Popup */}
      <Dialog open={showPopup} onOpenChange={setShowPopup}>
        <DialogContent className={cn("max-w-md p-0 overflow-hidden", rainbowColors[popupColorIndex].border, rainbowColors[popupColorIndex].shadow)} aria-describedby={undefined}>
          <DialogTitle className="sr-only">New Tweet from Elon Musk</DialogTitle>
          <div className={cn("bg-gradient-to-r p-3", rainbowColors[popupColorIndex].gradient)}>
            <div className="flex items-center gap-2 text-white">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Twitter className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-lg">Elon Musk 发布新推文!</div>
                <div className="text-white/80 text-sm">@elonmusk · 颜色: {rainbowColors[popupColorIndex].name}</div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto h-8 w-8 text-white hover:bg-white/20"
                onClick={() => setShowPopup(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
          {popupTweet && (
            <div className="p-4">
              <p className="text-foreground text-base leading-relaxed mb-3">
                {popupTweet.text}
              </p>
              <div className="flex items-center gap-4 text-muted-foreground text-sm mb-4">
                <span className="flex items-center gap-1">
                  <Heart className="w-4 h-4" />
                  {formatNumber(popupTweet.likes)}
                </span>
                <span className="flex items-center gap-1">
                  <Repeat2 className="w-4 h-4" />
                  {formatNumber(popupTweet.retweets)}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" />
                  {formatNumber(popupTweet.replies)}
                </span>
                <span className="ml-auto">{formatRelativeTime(popupTweet.createdAt)}</span>
              </div>
              <div className="flex gap-2">
                <Button
                  className="flex-1 bg-sky-500 hover:bg-sky-600"
                  onClick={() => {
                    window.open(`https://twitter.com/elonmusk/status/${popupTweet.id}`, "_blank")
                    setShowPopup(false)
                  }}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  查看原推文
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowPopup(false)}
                >
                  关闭
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        @keyframes bell-ring {
          0%, 100% { transform: rotate(0deg); }
          10%, 30%, 50%, 70%, 90% { transform: rotate(15deg); }
          20%, 40%, 60%, 80% { transform: rotate(-15deg); }
        }
        .animate-bell-ring {
          animation: bell-ring 0.5s ease-in-out infinite;
        }
      `}</style>
    </>
  )
}

function TweetCard({ tweet, compact = false, isNew = false, isHighlighted = false }: { tweet: Tweet; compact?: boolean; isNew?: boolean; isHighlighted?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-md border transition-all cursor-pointer",
        compact ? "p-1.5" : "p-3",
        isHighlighted
          ? "border-orange-500 bg-orange-500/10 shadow-[0_0_12px_rgba(249,115,22,0.4)]" 
          : "bg-card/50 border-border/30 hover:border-sky-500/30",
        isNew && "animate-pulse"
      )}
      onClick={() => window.open(`https://twitter.com/elonmusk/status/${tweet.id}`, "_blank")}
    >
      {(isHighlighted || isNew || tweet.isRetweet || tweet.isQuote) && (
        <div className="flex items-center gap-1.5 mb-1">
          {isHighlighted && (
            <span className="text-[9px] px-1 py-0.5 rounded bg-orange-500/20 text-orange-500 font-bold">
              新推文
            </span>
          )}
          {isNew && (
            <span className="text-[9px] text-amber-500 font-medium flex items-center gap-0.5">
              <BellRing className="w-2.5 h-2.5 animate-bell-ring" />
              新推文
            </span>
          )}
          {tweet.isRetweet && (
            <span className="text-[9px] px-1 py-0.5 rounded bg-emerald-500/10 text-emerald-500 flex items-center gap-0.5">
              <Repeat2 className="w-2.5 h-2.5" />
              转发
            </span>
          )}
          {tweet.isQuote && (
            <span className="text-[9px] px-1 py-0.5 rounded bg-sky-500/10 text-sky-500">
              引用
            </span>
          )}
        </div>
      )}
      <p className={cn(
        "text-foreground leading-relaxed",
        compact ? "text-[10px] line-clamp-2" : "text-sm"
      )}>
        {tweet.text}
      </p>
      <div className={cn(
        "flex items-center gap-3 text-muted-foreground",
        compact ? "mt-1 text-[9px]" : "mt-2 text-xs"
      )}>
        <span className="flex items-center gap-0.5">
          <Heart className={cn(compact ? "w-2.5 h-2.5" : "w-3.5 h-3.5")} />
          {formatNumber(tweet.likes)}
        </span>
        <span className="flex items-center gap-0.5">
          <Repeat2 className={cn(compact ? "w-2.5 h-2.5" : "w-3.5 h-3.5")} />
          {formatNumber(tweet.retweets)}
        </span>
        <span className="flex items-center gap-0.5">
          <MessageCircle className={cn(compact ? "w-2.5 h-2.5" : "w-3.5 h-3.5")} />
          {formatNumber(tweet.replies)}
        </span>
        <span className="ml-auto">{formatRelativeTime(tweet.createdAt)}</span>
      </div>
    </div>
  )
}
