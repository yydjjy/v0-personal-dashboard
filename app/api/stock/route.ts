import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const symbol = searchParams.get("symbol")

  if (!symbol) {
    return NextResponse.json({ error: "Symbol required" }, { status: 400 })
  }

  try {
    // Use Yahoo Finance chart endpoint with extended hours data
    const chartRes = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1m&range=1d&includePrePost=true`,
      { 
        next: { revalidate: 30 },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    )

    if (chartRes.ok) {
      const data = await chartRes.json()
      const result = data.chart?.result?.[0]
      
      if (result?.meta) {
        const meta = result.meta
        const price = meta.regularMarketPrice
        const prevClose = meta.chartPreviousClose || meta.previousClose
        const change = prevClose ? ((price - prevClose) / prevClose) * 100 : 0
        const name = meta.shortName || meta.longName || meta.symbol || symbol
        
        // Try to get pre/post market prices from indicators
        let preMarketPrice = null
        let preMarketChange = null
        let postMarketPrice = null
        let postMarketChange = null
        
        // Check if there's pre-market or post-market data in the response
        const quotes = result.indicators?.quote?.[0]
        const timestamps = result.timestamp
        
        if (quotes && timestamps && prevClose) {
          // Get current time info
          const tradingPeriods = meta.tradingPeriods
          const currentTradingPeriod = meta.currentTradingPeriod
          
          // Pre-market: if market hasn't opened yet and there's recent data
          if (currentTradingPeriod?.pre) {
            const preStart = currentTradingPeriod.pre.start
            const preEnd = currentTradingPeriod.pre.end
            const now = Math.floor(Date.now() / 1000)
            
            if (now >= preStart && now <= preEnd) {
              // We're in pre-market, get the latest price
              const lastIdx = quotes.close.length - 1
              for (let i = lastIdx; i >= 0; i--) {
                if (quotes.close[i] !== null) {
                  preMarketPrice = quotes.close[i]
                  preMarketChange = ((preMarketPrice - prevClose) / prevClose) * 100
                  break
                }
              }
            }
          }
          
          // Post-market: if market has closed and there's after-hours data
          if (currentTradingPeriod?.post) {
            const postStart = currentTradingPeriod.post.start
            const postEnd = currentTradingPeriod.post.end
            const now = Math.floor(Date.now() / 1000)
            
            if (now >= postStart && now <= postEnd) {
              // We're in post-market, get the latest price
              const lastIdx = quotes.close.length - 1
              for (let i = lastIdx; i >= 0; i--) {
                if (quotes.close[i] !== null) {
                  postMarketPrice = quotes.close[i]
                  postMarketChange = ((postMarketPrice - price) / price) * 100
                  break
                }
              }
            }
          }
        }

        const response = {
          symbol: symbol.toUpperCase(),
          name,
          price,
          change,
          currency: meta.currency || "USD",
          marketState: meta.marketState, // PRE, REGULAR, POST, CLOSED
          preMarketPrice,
          preMarketChange,
          postMarketPrice,
          postMarketChange,
        }
        
        console.log("[v0] Stock data for", symbol, ":", JSON.stringify(response))
        
        return NextResponse.json(response)
      }
    }

    return NextResponse.json({ error: "Stock not found" }, { status: 404 })
  } catch (error) {
    console.error("Stock fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch stock" }, { status: 500 })
  }
}
