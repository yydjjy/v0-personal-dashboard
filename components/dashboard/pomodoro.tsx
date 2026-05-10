"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Play, Pause, RotateCcw, Coffee, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"

type TimerMode = "work" | "break"

const WORK_TIME = 25 * 60
const BREAK_TIME = 5 * 60

export function Pomodoro() {
  const [mode, setMode] = useState<TimerMode>("work")
  const [timeLeft, setTimeLeft] = useState(WORK_TIME)
  const [isRunning, setIsRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    // 创建音频元素用于提示音
    audioRef.current = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleRMGTNXVtl8PA0nG0blnDw1M5t6xXQoLP9rRrmIPAy/Rz64qFwsu29O3Vw8LN+LYrWEPCDXU0rAQEwo63dKyUw8LPOH/")
  }, [])

  const playSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play().catch(() => {})
    }
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t) => t - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      playSound()
      if (mode === "work") {
        setSessions((s) => s + 1)
        setMode("break")
        setTimeLeft(BREAK_TIME)
      } else {
        setMode("work")
        setTimeLeft(WORK_TIME)
      }
      setIsRunning(false)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft, mode, playSound])

  const toggleTimer = () => setIsRunning(!isRunning)

  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeft(mode === "work" ? WORK_TIME : BREAK_TIME)
  }

  const switchMode = () => {
    setIsRunning(false)
    if (mode === "work") {
      setMode("break")
      setTimeLeft(BREAK_TIME)
    } else {
      setMode("work")
      setTimeLeft(WORK_TIME)
    }
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
  }

  const progress = mode === "work" 
    ? ((WORK_TIME - timeLeft) / WORK_TIME) * 100
    : ((BREAK_TIME - timeLeft) / BREAK_TIME) * 100

  return (
    <div className="p-3 bg-card/30 rounded-lg border border-border/50">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {mode === "work" ? (
            <Zap className="w-4 h-4 text-orange-500" />
          ) : (
            <Coffee className="w-4 h-4 text-green-500" />
          )}
          <span className="text-xs font-medium text-foreground">
            {mode === "work" ? "专注时间" : "休息时间"}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          已完成 {sessions} 个番茄
        </span>
      </div>

      <div className="relative h-1.5 bg-background/50 rounded-full mb-3 overflow-hidden">
        <div
          className={`absolute left-0 top-0 h-full rounded-full transition-all duration-1000 ${
            mode === "work" ? "bg-orange-500" : "bg-green-500"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="text-2xl font-mono font-bold text-foreground">
          {formatTime(timeLeft)}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={switchMode}
          >
            {mode === "work" ? (
              <Coffee className="w-3.5 h-3.5" />
            ) : (
              <Zap className="w-3.5 h-3.5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={resetTimer}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant={isRunning ? "secondary" : "default"}
            size="icon"
            className="h-7 w-7"
            onClick={toggleTimer}
          >
            {isRunning ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
