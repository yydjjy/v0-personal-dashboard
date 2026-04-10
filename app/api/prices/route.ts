import { NextResponse } from "next/server"

const FINNHUB_KEY = "d5mujohr01qj2afi7itgd5mujohr01qj2afi7iu0"

export async function GET() {
  try {
    // Default crypto values
    let btcPrice = 97845.32
    let btcChange = 1.25
    let ethPrice = 3456.78
    let ethChange = 0.85

    // Fetch BTC/ETH from Kraken API (stable, no region restriction)
    try {
      const cryptoRes = await fetch(
        "https://api.kraken.com/0/public/Ticker?pair=XBTUSD,ETHUSD",
        { next: { revalidate: 60 } }
      )
      
      if (cryptoRes.ok) {
        const text = await cryptoRes.text()
        if (text.startsWith("{")) {
          const cryptoData = JSON.parse(text)
          if (cryptoData.result) {
            // BTC (XBT in Kraken)
            const btcTicker = cryptoData.result.XXBTZUSD || cryptoData.result.XBTUSD
            if (btcTicker) {
              btcPrice = parseFloat(btcTicker.c?.[0]) || btcPrice
              const btcOpen = parseFloat(btcTicker.o) || btcPrice
              btcChange = ((btcPrice - btcOpen) / btcOpen) * 100
            }
            // ETH
            const ethTicker = cryptoData.result.XETHZUSD || cryptoData.result.ETHUSD
            if (ethTicker) {
              ethPrice = parseFloat(ethTicker.c?.[0]) || ethPrice
              const ethOpen = parseFloat(ethTicker.o) || ethPrice
              ethChange = ((ethPrice - ethOpen) / ethOpen) * 100
            }
          }
        }
      }
    } catch {
      // Use default values
    }

    // Default precious metal and oil values
    let goldPrice = 2654.5
    let goldChange = 0.35
    let silverPrice = 31.25
    let silverChange = -0.42
    let oilPrice = 78.50
    let oilChange = 0.65

    // Fetch Gold, Silver and Crude Oil prices from Yahoo Finance (free, no key needed)
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)
      
      const [goldRes, silverRes, oilRes] = await Promise.all([
        fetch("https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1d&range=1d", { 
          next: { revalidate: 120 },
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        }),
        fetch("https://query1.finance.yahoo.com/v8/finance/chart/SI=F?interval=1d&range=1d", { 
          next: { revalidate: 120 },
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        }),
        fetch("https://query1.finance.yahoo.com/v8/finance/chart/CL=F?interval=1d&range=1d", { 
          next: { revalidate: 120 },
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        }),
      ])
      clearTimeout(timeoutId)
      
      if (goldRes.ok) {
        const text = await goldRes.text()
        if (text.startsWith("{")) {
          const goldData = JSON.parse(text)
          const result = goldData.chart?.result?.[0]
          if (result?.meta) {
            goldPrice = result.meta.regularMarketPrice || goldPrice
            const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
            if (prevClose) {
              goldChange = ((goldPrice - prevClose) / prevClose) * 100
            }
          }
        }
      }
      
      if (silverRes.ok) {
        const text = await silverRes.text()
        if (text.startsWith("{")) {
          const silverData = JSON.parse(text)
          const result = silverData.chart?.result?.[0]
          if (result?.meta) {
            silverPrice = result.meta.regularMarketPrice || silverPrice
            const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
            if (prevClose) {
              silverChange = ((silverPrice - prevClose) / prevClose) * 100
            }
          }
        }
      }
      
      if (oilRes.ok) {
        const text = await oilRes.text()
        if (text.startsWith("{")) {
          const oilData = JSON.parse(text)
          const result = oilData.chart?.result?.[0]
          if (result?.meta) {
            oilPrice = result.meta.regularMarketPrice || oilPrice
            const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
            if (prevClose) {
              oilChange = ((oilPrice - prevClose) / prevClose) * 100
            }
          }
        }
      }
    } catch {
      // Use default values if fetch fails
    }

    // Default stock values
    let sp500Price = 5987.45
    let sp500Change = 0.28
    let nasdaqPrice = 19856.32
    let nasdaqChange = 0.45
    let hsiPrice = 19865.50
    let hsiChange = 0.82
    let shciPrice = 3256.78
    let shciChange = -0.35
    let nikkeiPrice = 38456.78
    let nikkeiChange = 0.65
    let kospiPrice = 2654.32
    let kospiChange = 0.42

    // Fetch US stock prices from Yahoo Finance (more reliable than Finnhub)
    try {
      const stockController = new AbortController()
      const stockTimeoutId = setTimeout(() => stockController.abort(), 5000)
      
      const [sp500Res, nasdaqRes] = await Promise.all([
        fetch("https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?interval=1d&range=1d", { 
          next: { revalidate: 60 },
          signal: stockController.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        }),
        fetch("https://query1.finance.yahoo.com/v8/finance/chart/%5EIXIC?interval=1d&range=1d", { 
          next: { revalidate: 60 },
          signal: stockController.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        }),
      ])
      clearTimeout(stockTimeoutId)
      
      if (sp500Res.ok) {
        const text = await sp500Res.text()
        if (text.startsWith("{")) {
          const sp500Data = JSON.parse(text)
          const result = sp500Data.chart?.result?.[0]
          if (result?.meta) {
            sp500Price = result.meta.regularMarketPrice || sp500Price
            const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
            if (prevClose) {
              sp500Change = ((sp500Price - prevClose) / prevClose) * 100
            }
          }
        }
      }
      
      if (nasdaqRes.ok) {
        const text = await nasdaqRes.text()
        if (text.startsWith("{")) {
          const nasdaqData = JSON.parse(text)
          const result = nasdaqData.chart?.result?.[0]
          if (result?.meta) {
            nasdaqPrice = result.meta.regularMarketPrice || nasdaqPrice
            const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
            if (prevClose) {
              nasdaqChange = ((nasdaqPrice - prevClose) / prevClose) * 100
            }
          }
        }
      }
    } catch {
      // Use default values
    }

    // Fetch HSI and SHCI from alternative free source
    try {
      const hsiController = new AbortController()
      const hsiTimeoutId = setTimeout(() => hsiController.abort(), 5000)
      
      // Try Yahoo Finance API via RapidAPI alternative or use market data
      const hsiRes = await fetch(
        "https://query1.finance.yahoo.com/v8/finance/chart/%5EHSI?interval=1d&range=1d",
        { 
          next: { revalidate: 60 },
          signal: hsiController.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        }
      )
      clearTimeout(hsiTimeoutId)
      if (hsiRes.ok) {
        const text = await hsiRes.text()
        if (text.startsWith("{")) {
          const hsiData = JSON.parse(text)
          const result = hsiData.chart?.result?.[0]
          if (result?.meta) {
            hsiPrice = result.meta.regularMarketPrice || hsiPrice
            const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
            if (prevClose) {
              hsiChange = ((hsiPrice - prevClose) / prevClose) * 100
            }
          }
        }
      }
    } catch {
      // Use default values
    }

    try {
      const shciController = new AbortController()
      const shciTimeoutId = setTimeout(() => shciController.abort(), 5000)
      
      const shciRes = await fetch(
        "https://query1.finance.yahoo.com/v8/finance/chart/000001.SS?interval=1d&range=1d",
        { 
          next: { revalidate: 60 },
          signal: shciController.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        }
      )
      clearTimeout(shciTimeoutId)
      if (shciRes.ok) {
        const text = await shciRes.text()
        if (text.startsWith("{")) {
          const shciData = JSON.parse(text)
          const result = shciData.chart?.result?.[0]
          if (result?.meta) {
            shciPrice = result.meta.regularMarketPrice || shciPrice
            const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
            if (prevClose) {
              shciChange = ((shciPrice - prevClose) / prevClose) * 100
            }
          }
        }
      }
    } catch {
      // Use default values
    }

    // Fetch Nikkei 225 (Japan)
    try {
      const nikkeiController = new AbortController()
      const nikkeiTimeoutId = setTimeout(() => nikkeiController.abort(), 5000)
      
      const nikkeiRes = await fetch(
        "https://query1.finance.yahoo.com/v8/finance/chart/%5EN225?interval=1d&range=1d",
        { 
          next: { revalidate: 60 },
          signal: nikkeiController.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        }
      )
      clearTimeout(nikkeiTimeoutId)
      if (nikkeiRes.ok) {
        const text = await nikkeiRes.text()
        if (text.startsWith("{")) {
          const nikkeiData = JSON.parse(text)
          const result = nikkeiData.chart?.result?.[0]
          if (result?.meta) {
            nikkeiPrice = result.meta.regularMarketPrice || nikkeiPrice
            const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
            if (prevClose) {
              nikkeiChange = ((nikkeiPrice - prevClose) / prevClose) * 100
            }
          }
        }
      }
    } catch {
      // Use default values
    }

    // Fetch KOSPI (Korea)
    try {
      const kospiController = new AbortController()
      const kospiTimeoutId = setTimeout(() => kospiController.abort(), 5000)
      
      const kospiRes = await fetch(
        "https://query1.finance.yahoo.com/v8/finance/chart/%5EKS11?interval=1d&range=1d",
        { 
          next: { revalidate: 60 },
          signal: kospiController.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        }
      )
      clearTimeout(kospiTimeoutId)
      if (kospiRes.ok) {
        const text = await kospiRes.text()
        if (text.startsWith("{")) {
          const kospiData = JSON.parse(text)
          const result = kospiData.chart?.result?.[0]
          if (result?.meta) {
            kospiPrice = result.meta.regularMarketPrice || kospiPrice
            const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
            if (prevClose) {
              kospiChange = ((kospiPrice - prevClose) / prevClose) * 100
            }
          }
        }
      }
    } catch {
      // Use default values
    }

    // Fetch exchange rates from multiple sources with fallback
    let usdCny = 7.25
    let usdHkd = 7.78
    let cnyHkd = 1.07

    try {
      // Try frankfurter.app (free, no key needed)
      const ratesRes = await fetch(
        "https://api.frankfurter.app/latest?from=USD&to=CNY,HKD",
        { next: { revalidate: 300 } }
      )
      if (ratesRes.ok) {
        const text = await ratesRes.text()
        if (text.startsWith("{")) {
          const ratesData = JSON.parse(text)
          if (ratesData.rates) {
            usdCny = ratesData.rates.CNY || 7.25
            usdHkd = ratesData.rates.HKD || 7.78
            cnyHkd = usdHkd / usdCny
          }
        }
      }
    } catch {
      // Use default values
    }

    return NextResponse.json({
      btc: {
        price: btcPrice,
        change: btcChange,
      },
      eth: {
        price: ethPrice,
        change: ethChange,
      },
      gold: { price: goldPrice, change: goldChange },
      silver: { price: silverPrice, change: silverChange },
      oil: { price: oilPrice, change: oilChange },
      sp500: { price: sp500Price, change: sp500Change },
      nasdaq: { price: nasdaqPrice, change: nasdaqChange },
      hsi: { price: hsiPrice, change: hsiChange },
      shci: { price: shciPrice, change: shciChange },
      nikkei: { price: nikkeiPrice, change: nikkeiChange },
      kospi: { price: kospiPrice, change: kospiChange },
      rates: { usdCny, usdHkd, cnyHkd },
    })
  } catch (error) {
    console.error("Price fetch error:", error)
    return NextResponse.json(
      { error: "Failed to fetch prices" },
      { status: 500 }
    )
  }
}
