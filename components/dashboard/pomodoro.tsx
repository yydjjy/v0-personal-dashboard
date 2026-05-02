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
  const audioContextRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    return () => {
      audioContextRef.current?.close()
    }
  }, [])

  // Play a gentle 3-second chime when timer ends
  const playSound = useCallback(() => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      }
      const ctx = audioContextRef.current
      if (ctx.state === "suspended") ctx.resume()

      const now = ctx.currentTime

      // Gentle ascending chime - 3 notes over 3 seconds
      const notes = [
        { freq: 523, time: 0, dur: 1.0 },    // C5
        { freq: 659, time: 0.8, dur: 1.0 },   // E5
        { freq: 784, time: 1.6, dur: 1.4 },   // G5
      ]

      for (const note of notes) {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = "sine"
        osc.frequency.setValueAtTime(note.freq, now + note.time)
        gain.gain.setValueAtTime(0, now + note.time)
        gain.gain.linearRampToValueAtTime(0.15, now + note.time + 0.08)
        gain.gain.exponentialRampToValueAtTime(0.001, now + note.time + note.dur)
        osc.start(now + note.time)
        osc.stop(now + note.time + note.dur)
      }
    } catch {
      // Audio not supported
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
    <div className="p-4 bg-card/30 rounded-lg border border-border/50">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-500" />
          <span className="text-sm font-medium">交易倒计时</span>
        </div>
        <span className="text-xs text-muted-foreground">
          已完成 {sessions}轮
        </span>
      </div>

      {/* Large Timer Display */}
      <div className="text-center mb-4">
        <div className={`text-5xl font-mono font-bold ${mode === "work" ? "text-emerald-500" : "text-sky-400"}`}>
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-2">
        <Button
          variant={isRunning ? "outline" : "default"}
          className={`gap-2 ${!isRunning ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""}`}
          onClick={toggleTimer}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              暂停
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              开始 (美股精选)
            </>
          )}
        </Button>
        <Button variant="outline" size="icon" onClick={resetTimer}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {/* Hidden mode switch - simplified */}
      <div className="hidden">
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
      </div>
      
      {/* Progress bar (subtle at bottom) */}
      <div className="relative h-1 bg-background/30 rounded-full mt-3 overflow-hidden">
        <div
          className={`absolute left-0 top-0 h-full rounded-full transition-all duration-1000 ${
            mode === "work" ? "bg-emerald-500" : "bg-sky-400"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
