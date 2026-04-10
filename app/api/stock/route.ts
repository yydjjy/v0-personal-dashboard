import { NextResponse } from "next/server"

// Convert common stock codes to Yahoo Finance format
function convertSymbol(symbol: string): { yahooSymbol: string; market: string } {
  const upperSymbol = symbol.toUpperCase().trim()
  
  // A-shares: 6-digit number starting with 6 (Shanghai) or 0/3 (Shenzhen)
  if (/^\d{6}$/.test(upperSymbol)) {
    if (upperSymbol.startsWith("6")) {
      return { yahooSymbol: `${upperSymbol}.SS`, market: "A股(沪)" }
    } else {
      return { yahooSymbol: `${upperSymbol}.SZ`, market: "A股(深)" }
    }
  }
  
  // Hong Kong stocks: number only (e.g. 700, 9988)
  if (/^\d{1,5}$/.test(upperSymbol)) {
    const paddedSymbol = upperSymbol.padStart(4, "0")
    return { yahooSymbol: `${paddedSymbol}.HK`, market: "港股" }
  }
  
  // Already has suffix
  if (upperSymbol.endsWith(".SS") || upperSymbol.endsWith(".SZ")) {
    return { yahooSymbol: upperSymbol, market: "A股" }
  }
  if (upperSymbol.endsWith(".HK")) {
    return { yahooSymbol: upperSymbol, market: "港股" }
  }
  
  // Default: US stock
  return { yahooSymbol: upperSymbol, market: "美股" }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const symbol = searchParams.get("symbol")

  if (!symbol) {
    return NextResponse.json({ error: "Symbol required" }, { status: 400 })
  }

  try {
    const { yahooSymbol, market } = convertSymbol(symbol)
    
    // Use Yahoo Finance chart endpoint with extended hours data
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)
    
    let chartRes
    try {
      chartRes = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1m&range=1d&includePrePost=true`,
        { 
          next: { revalidate: 30 },
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json',
          }
        }
      )
    } catch (fetchError) {
      clearTimeout(timeoutId)
      // Return placeholder data when fetch fails - price will update when API is available
      const currencySymbol = market.includes("A股") ? "¥" : market === "港股" ? "HK$" : "$"
      const currency = market.includes("A股") ? "CNY" : market === "港股" ? "HKD" : "USD"
      
      return NextResponse.json({
        symbol: symbol.toUpperCase(),
        yahooSymbol,
        name: `${symbol.toUpperCase()} [${market}]`,
        price: 0,
        change: 0,
        currency,
        currencySymbol,
        market,
        marketState: 'CLOSED',
        preMarketPrice: null,
        preMarketChange: null,
        postMarketPrice: null,
        postMarketChange: null,
        isFallback: true,
        error: "数据获取中...",
      })
    }
    clearTimeout(timeoutId)

    if (chartRes.ok) {
      const data = await chartRes.json()
      const result = data.chart?.result?.[0]
      
      if (result?.meta) {
        const meta = result.meta
        const price = meta.regularMarketPrice
        const prevClose = meta.chartPreviousClose || meta.previousClose
        const change = prevClose ? ((price - prevClose) / prevClose) * 100 : 0
        let name = meta.shortName || meta.longName || meta.symbol || symbol
        
        // Add market tag to name
        if (market !== "美股") {
          name = `${name} [${market}]`
        }
        
        // Get pre/post market prices from chart data
        let preMarketPrice = null
        let preMarketChange = null
        let postMarketPrice = null
        let postMarketChange = null
        
        // Extract pre/post market data from the chart quotes if available
        if (market === "美股" && result.indicators?.quote?.[0]) {
          const quotes = result.indicators.quote[0]
          const timestamps = result.timestamp || []
          const tradingPeriods = meta.currentTradingPeriod
          
          if (tradingPeriods && timestamps.length > 0) {
            const now = Math.floor(Date.now() / 1000)
            
            // Pre-market: find last valid price before regular market open
            if (tradingPeriods.pre && now < tradingPeriods.regular?.start) {
              for (let i = timestamps.length - 1; i >= 0; i--) {
                if (quotes.close[i] !== null && timestamps[i] >= tradingPeriods.pre.start) {
                  preMarketPrice = quotes.close[i]
                  if (prevClose) {
                    preMarketChange = ((preMarketPrice - prevClose) / prevClose) * 100
                  }
                  break
                }
              }
            }
            
            // Post-market: find last valid price after regular market close
            if (tradingPeriods.post && now > tradingPeriods.regular?.end) {
              for (let i = timestamps.length - 1; i >= 0; i--) {
                if (quotes.close[i] !== null && timestamps[i] >= tradingPeriods.post.start) {
                  postMarketPrice = quotes.close[i]
                  if (price) {
                    postMarketChange = ((postMarketPrice - price) / price) * 100
                  }
                  break
                }
              }
            }
          }
        }

        // Determine currency symbol
        const currency = meta.currency || "USD"
        let currencySymbol = "$"
        if (currency === "CNY" || currency === "CNH") currencySymbol = "¥"
        else if (currency === "HKD") currencySymbol = "HK$"

        return NextResponse.json({
          symbol: symbol.toUpperCase(),
          yahooSymbol,
          name,
          price,
          change,
          currency,
          currencySymbol,
          market,
          marketState: meta.marketState,
          preMarketPrice,
          preMarketChange,
          postMarketPrice,
          postMarketChange,
        })
      }
    }

    // If response not ok or no data, return fallback
    const currencySymbol = market.includes("A股") ? "¥" : market === "港股" ? "HK$" : "$"
    const currency = market.includes("A股") ? "CNY" : market === "港股" ? "HKD" : "USD"
    
    return NextResponse.json({
      symbol: symbol.toUpperCase(),
      yahooSymbol,
      name: `${symbol.toUpperCase()} [${market}]`,
      price: 0,
      change: 0,
      currency,
      currencySymbol,
      market,
      marketState: 'CLOSED',
      preMarketPrice: null,
      preMarketChange: null,
      postMarketPrice: null,
      postMarketChange: null,
      isFallback: true,
    })
  } catch (error) {
    // This should rarely happen now
    const { yahooSymbol, market } = convertSymbol(symbol)
    const currencySymbol = market.includes("A股") ? "¥" : market === "港股" ? "HK$" : "$"
    const currency = market.includes("A股") ? "CNY" : market === "港股" ? "HKD" : "USD"
    
    return NextResponse.json({
      symbol: symbol.toUpperCase(),
      yahooSymbol,
      name: `${symbol.toUpperCase()} [${market}]`,
      price: 0,
      change: 0,
      currency,
      currencySymbol,
      market,
      marketState: 'CLOSED',
      preMarketPrice: null,
      preMarketChange: null,
      postMarketPrice: null,
      postMarketChange: null,
      isFallback: true,
    })
  }
}
