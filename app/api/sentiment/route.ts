import { NextResponse } from "next/server"

interface SentimentData {
  fearGreed: {
    value: number
    classification: string
    timestamp: string
  }
  vix: {
    value: number
    change: number
  }
}

export async function GET() {
  try {
    let fearGreedValue = 50
    let fearGreedClass = "中性"
    
    // 获取加密货币恐惧贪婪指数
    try {
      const fgRes = await fetch("https://api.alternative.me/fng/", {
        next: { revalidate: 3600 },
      })
      if (fgRes.ok) {
        const fgData = await fgRes.json()
        if (fgData.data && fgData.data[0]) {
          fearGreedValue = parseInt(fgData.data[0].value)
          fearGreedClass = fgData.data[0].value_classification
          
          // 翻译分类
          const translations: Record<string, string> = {
            "Extreme Fear": "极度恐惧",
            "Fear": "恐惧",
            "Neutral": "中性",
            "Greed": "贪婪",
            "Extreme Greed": "极度贪婪",
          }
          fearGreedClass = translations[fearGreedClass] || fearGreedClass
        }
      }
    } catch (e) {
      console.error("Fear & Greed fetch error:", e)
    }

    // 获取VIX指数（使用Yahoo Finance）
    let vixValue = 18.5
    let vixChange = 0
    
    try {
      const vixRes = await fetch(
        "https://query1.finance.yahoo.com/v8/finance/chart/%5EVIX?interval=1d&range=1d",
        { next: { revalidate: 300 } }
      )
      if (vixRes.ok) {
        const vixData = await vixRes.json()
        const result = vixData.chart?.result?.[0]
        if (result?.meta) {
          vixValue = result.meta.regularMarketPrice || vixValue
          const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
          if (prevClose) {
            vixChange = ((vixValue - prevClose) / prevClose) * 100
          }
        }
      }
    } catch (e) {
      console.error("VIX fetch error:", e)
    }

    const response: SentimentData = {
      fearGreed: {
        value: fearGreedValue,
        classification: fearGreedClass,
        timestamp: new Date().toISOString(),
      },
      vix: {
        value: vixValue,
        change: vixChange,
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Sentiment API error:", error)
    return NextResponse.json({
      fearGreed: { value: 50, classification: "中性", timestamp: new Date().toISOString() },
      vix: { value: 18.5, change: 0 },
    })
  }
}
