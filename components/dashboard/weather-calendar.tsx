"use client"

import { useEffect, useState } from "react"
import useSWR from "swr"
import { Calendar } from "@/components/ui/calendar"
import { Cloud, Sun, CloudRain, CloudSnow, Droplets, Wind, CalendarDays } from "lucide-react"

interface WeatherData {
  temp: number
  condition: string
  humidity: number
  wind: number
  city: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.text())

const getWeatherIcon = (condition: string, size = "w-4 h-4") => {
  const c = condition.toLowerCase()
  if (c.includes("rain") || c.includes("雨")) return <CloudRain className={`${size} text-blue-400`} />
  if (c.includes("snow") || c.includes("雪")) return <CloudSnow className={`${size} text-white`} />
  if (c.includes("cloud") || c.includes("cloudy") || c.includes("阴") || c.includes("多云")) return <Cloud className={`${size} text-gray-400`} />
  return <Sun className={`${size} text-yellow-400`} />
}

export function WeatherCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [weather, setWeather] = useState<WeatherData | null>(null)

  const { data } = useSWR(
    "https://wttr.in/Huoqiu,Anhui,China?format=j1&lang=zh",
    fetcher,
    { refreshInterval: 600000 }
  )

  useEffect(() => {
    if (data) {
      try {
        const json = JSON.parse(data)
        const current = json.current_condition[0]
        setWeather({
          temp: Number(current.temp_C),
          condition: current.lang_zh?.[0]?.value || current.weatherDesc[0].value,
          humidity: Number(current.humidity),
          wind: Number(current.windspeedKmph),
          city: "霍邱",
        })
      } catch (e) {
        console.error("Weather parse error:", e)
      }
    }
  }, [data])

  return (
    <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden">
      {/* Weather Header - Compact */}
      <div className="flex items-center justify-between px-2 py-1.5 border-b border-border/50 bg-card/50">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-3 h-3 text-sky-500" />
          <span className="text-xs font-medium text-foreground">日历</span>
        </div>
        {weather && (
          <div className="flex items-center gap-2 text-xs">
            {getWeatherIcon(weather.condition, "w-3.5 h-3.5")}
            <span className="font-semibold text-foreground">{weather.temp}°C</span>
            <span className="text-muted-foreground">{weather.city}</span>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Droplets className="w-2.5 h-2.5" />
              <span>{weather.humidity}%</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Wind className="w-2.5 h-2.5" />
              <span>{weather.wind}km/h</span>
            </div>
          </div>
        )}
      </div>
      {/* Calendar - Compact */}
      <div className="p-0.5 flex justify-center">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          className="rounded-md scale-[0.8] origin-top"
        />
      </div>
    </div>
  )
}
