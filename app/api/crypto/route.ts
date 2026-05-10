import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const ids = searchParams.get("ids")
  
  if (!ids) {
    return NextResponse.json({ error: "Missing ids parameter" }, { status: 400 })
  }

  const inputIds = ids.toUpperCase().split(",").map(id => id.trim())
  const results: any[] = []

  // Use CryptoCompare API - supports almost all cryptocurrencies
  // No API key needed for basic usage, supports any symbol
  try {
    // Fetch current prices and 24h data
    const priceRes = await fetch(
      `https://min-api.cryptocompare.com/data/pricemultifull?fsyms=${inputIds.join(",")}&tsyms=USD`,
      { next: { revalidate: 60 } }
    )

    if (priceRes.ok) {
      const priceData = await priceRes.json()
      
      if (priceData.RAW) {
        for (const symbol of inputIds) {
          const coinData = priceData.RAW[symbol]?.USD
          const displayData = priceData.DISPLAY?.[symbol]?.USD
          
          if (coinData) {
            results.push({
              id: symbol.toLowerCase(),
              symbol: symbol,
              name: displayData?.FROMSYMBOL || symbol,
              price: coinData.PRICE || 0,
              change24h: coinData.CHANGEPCT24HOUR || 0,
              change7d: 0, // Will be fetched separately
              high24h: coinData.HIGH24HOUR || 0,
              low24h: coinData.LOW24HOUR || 0,
              volume24h: coinData.VOLUME24HOUR || 0,
              marketCap: coinData.MKTCAP || 0,
            })
          }
        }
      }
    }

    // Fetch 7-day historical data for change calculation
    for (const symbol of inputIds) {
      const existing = results.find(r => r.symbol === symbol)
      if (existing) {
        try {
          const histRes = await fetch(
            `https://min-api.cryptocompare.com/data/v2/histoday?fsym=${symbol}&tsym=USD&limit=7`,
            { next: { revalidate: 300 } }
          )
          
          if (histRes.ok) {
            const histData = await histRes.json()
            const history = histData.Data?.Data
            
            if (history && history.length >= 7) {
              const price7dAgo = history[0].close
              const currentPrice = existing.price
              if (price7dAgo > 0) {
                existing.change7d = ((currentPrice - price7dAgo) / price7dAgo) * 100
              }
            }
          }
        } catch (e) {
          // Ignore 7d fetch errors
        }
      }
    }

  } catch (error) {
    console.error("CryptoCompare API error:", error)
  }

  // For any coins not found, mark as error
  for (const symbol of inputIds) {
    if (!results.find(r => r.symbol === symbol)) {
      results.push({
        id: symbol.toLowerCase(),
        symbol: symbol,
        name: symbol,
        price: 0,
        change24h: 0,
        change7d: 0,
        error: true,
      })
    }
  }

  return NextResponse.json(results)
}
