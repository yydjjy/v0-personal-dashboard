"use client"

import { useEffect, useState } from "react"
import { Cloud, Sun, CloudRain, CloudSnow, Droplets, Wind, CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"

interface WeatherData {
  temp: number
  condition: string
  humidity: number
  wind: number
  city: string
}

interface DailyForecast {
  date: string
  weekday: string
  tempMax: number
  tempMin: number
  condition: string
}

const weatherCodes: Record<number, string> = {
  0: "晴", 1: "晴", 2: "多云", 3: "阴",
  45: "雾", 48: "雾", 51: "小雨", 53: "小雨", 55: "小雨",
  61: "雨", 63: "中雨", 65: "大雨", 71: "小雪", 73: "雪", 75: "大雪",
  80: "阵雨", 81: "阵雨", 82: "暴雨", 95: "雷雨"
}

const getWeatherIcon = (condition: string, size = "w-4 h-4") => {
  const c = condition.toLowerCase()
  if (c.includes("rain") || c.includes("雨")) return <CloudRain className={`${size} text-blue-400`} />
  if (c.includes("snow") || c.includes("雪")) return <CloudSnow className={`${size} text-slate-300`} />
  if (c.includes("cloud") || c.includes("cloudy") || c.includes("阴") || c.includes("多云")) return <Cloud className={`${size} text-gray-400`} />
  return <Sun className={`${size} text-yellow-400`} />
}

export function HeaderWeatherDate() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [date, setDate] = useState<Date>(new Date())
  const [weather, setWeather] = useState<WeatherData>({
    temp: 18,
    condition: "多云",
    humidity: 65,
    wind: 12,
    city: "霍邱",
  })
  const [weeklyForecast, setWeeklyForecast] = useState<DailyForecast[]>([])

  // Update time every second
  useEffect(() => {
    setCurrentTime(new Date())
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Fetch weather with 7-day forecast
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 5000)
        
        // Fetch current weather and 7-day forecast
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=32.23&longitude=116.22&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia/Shanghai",
          { signal: controller.signal }
        )
        clearTimeout(timeoutId)
        
        if (res.ok) {
          const data = await res.json()
          if (data.current) {
            setWeather({
              temp: Math.round(data.current.temperature_2m) || 18,
              condition: weatherCodes[data.current.weather_code] || "多云",
              humidity: data.current.relative_humidity_2m || 65,
              wind: Math.round(data.current.wind_speed_10m) || 12,
              city: "霍邱",
            })
          }
          if (data.daily) {
            const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"]
            const forecasts: DailyForecast[] = data.daily.time.slice(0, 7).map((dateStr: string, i: number) => {
              const d = new Date(dateStr)
              return {
                date: `${d.getMonth() + 1}/${d.getDate()}`,
                weekday: i === 0 ? "今天" : weekdays[d.getDay()],
                tempMax: Math.round(data.daily.temperature_2m_max[i]),
                tempMin: Math.round(data.daily.temperature_2m_min[i]),
                condition: weatherCodes[data.daily.weather_code[i]] || "多云",
              }
            })
            setWeeklyForecast(forecasts)
          }
        }
      } catch {
        // Keep default weather on any error
      }
    }
    
    fetchWeather()
    const interval = setInterval(fetchWeather, 600000) // Refresh every 10 minutes
    return () => clearInterval(interval)
  }, [])

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  const formatDate = (d: Date) => {
    return d.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    })
  }

  return (
    <div className="flex items-center gap-3 bg-card/30 border border-border/50 rounded-lg px-3 py-1.5">
      {/* Time & Date - merged display */}
      <div className="flex items-center gap-2 border-r border-border/50 pr-3">
        <div className="text-lg font-mono font-semibold text-foreground">
          {currentTime ? formatTime(currentTime) : "--:--:--"}
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="h-7 px-2 text-xs gap-1.5 hover:bg-card/50">
              <CalendarDays className="w-3.5 h-3.5 text-sky-500" />
              <span className="font-medium text-muted-foreground">
                {currentTime ? formatDate(currentTime) : "加载中..."}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => d && setDate(d)}
              className="rounded-md"
            />
          </PopoverContent>
        </Popover>
      </div>
      
      {/* Weather with 7-day forecast popover */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" className="h-7 px-2 text-xs gap-1.5 hover:bg-card/50">
            {getWeatherIcon(weather.condition, "w-4 h-4")}
            <span className="font-semibold text-foreground">{weather.temp}°C</span>
            <span className="text-muted-foreground hidden lg:inline">{weather.condition}</span>
            <span className="text-muted-foreground">{weather.city}</span>
            <div className="hidden xl:flex items-center gap-1 text-muted-foreground">
              <Droplets className="w-3 h-3" />
              <span>{weather.humidity}%</span>
            </div>
            <div className="hidden xl:flex items-center gap-1 text-muted-foreground">
              <Wind className="w-3 h-3" />
              <span>{weather.wind}km/h</span>
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3" align="start">
          <div className="text-sm font-medium mb-2">{weather.city} 一周天气</div>
          <div className="grid grid-cols-7 gap-2">
            {weeklyForecast.map((day, i) => (
              <div key={i} className="flex flex-col items-center gap-1 text-xs min-w-[48px]">
                <span className={`font-medium ${i === 0 ? 'text-sky-500' : 'text-muted-foreground'}`}>
                  {day.weekday}
                </span>
                <span className="text-muted-foreground">{day.date}</span>
                {getWeatherIcon(day.condition, "w-5 h-5")}
                <span className="text-muted-foreground">{day.condition}</span>
                <div className="flex items-center gap-1">
                  <span className="text-foreground font-medium">{day.tempMax}°</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="text-muted-foreground">{day.tempMin}°</span>
                </div>
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
