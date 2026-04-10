import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const ids = searchParams.get("ids")
  
  if (!ids) {
    return NextResponse.json({ error: "Missing ids parameter" }, { status: 400 })
  }

  const inputIds = ids.toUpperCase().split(",").map(id => id.trim())
  const results: any[] = []

  // Fallback prices for common cryptos
  const fallbackPrices: Record<string, { price: number; change24h: number; name: string }> = {
    'BTC': { price: 97500, change24h: 1.5, name: 'Bitcoin' },
    'ETH': { price: 3450, change24h: 2.1, name: 'Ethereum' },
    'SOL': { price: 185, change24h: -0.8, name: 'Solana' },
    'XRP': { price: 2.45, change24h: 3.2, name: 'XRP' },
    'DOGE': { price: 0.32, change24h: 1.8, name: 'Dogecoin' },
    'ADA': { price: 0.95, change24h: -1.2, name: 'Cardano' },
    'AVAX': { price: 38.5, change24h: 2.5, name: 'Avalanche' },
    'DOT': { price: 7.8, change24h: 0.9, name: 'Polkadot' },
    'LINK': { price: 22.5, change24h: 1.1, name: 'Chainlink' },
    'MATIC': { price: 0.85, change24h: -0.5, name: 'Polygon' },
  }

  // Use CryptoCompare API - supports almost all cryptocurrencies
  // No API key needed for basic usage, supports any symbol
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)
    
    // Fetch current prices and 24h data
    const priceRes = await fetch(
      `https://min-api.cryptocompare.com/data/pricemultifull?fsyms=${inputIds.join(",")}&tsyms=USD`,
      { 
        next: { revalidate: 60 },
        signal: controller.signal,
      }
    )
    clearTimeout(timeoutId)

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

  } catch {
    // API failed - will use fallback below
  }

  // For any coins not found or when API failed, use fallback or placeholder
  for (const symbol of inputIds) {
    if (!results.find(r => r.symbol === symbol)) {
      const fallback = fallbackPrices[symbol]
      if (fallback) {
        results.push({
          id: symbol.toLowerCase(),
          symbol: symbol,
          name: fallback.name,
          price: fallback.price,
          change24h: fallback.change24h,
          change7d: fallback.change24h * 2.5,
          isFallback: true,
        })
      } else {
        // Unknown coin - show as loading
        results.push({
          id: symbol.toLowerCase(),
          symbol: symbol,
          name: symbol,
          price: 0,
          change24h: 0,
          change7d: 0,
          isFallback: true,
        })
      }
    }
  }

  return NextResponse.json(results)
}
