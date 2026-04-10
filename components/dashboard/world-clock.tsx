"use client"

import { useEffect, useState } from "react"
import { Globe } from "lucide-react"

const cities = [
  { name: "伦敦", timezone: "Europe/London", flag: "GB" },
  { name: "迪拜", timezone: "Asia/Dubai", flag: "AE" },
  { name: "纽约", timezone: "America/New_York", flag: "US" },
]

export function WorldClock() {
  const [times, setTimes] = useState<Record<string, string>>({})

  useEffect(() => {
    const updateTimes = () => {
      const newTimes: Record<string, string> = {}
      cities.forEach((city) => {
        newTimes[city.timezone] = new Date().toLocaleTimeString("zh-CN", {
          timeZone: city.timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      })
      setTimes(newTimes)
    }

    updateTimes()
    const timer = setInterval(updateTimes, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex items-center gap-4">
      {cities.map((city) => (
        <div key={city.timezone} className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">{city.name}</span>
          <span className="text-xs font-mono font-medium text-foreground">
            {times[city.timezone] || "--:--:--"}
          </span>
        </div>
      ))}
    </div>
  )
}
