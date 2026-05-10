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
        const cryptoData = await cryptoRes.json()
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
    } catch (e) {
      console.error("Crypto fetch error:", e)
    }

    // Default precious metal values
    let goldPrice = 2654.5
    let goldChange = 0.35
    let silverPrice = 31.25
    let silverChange = -0.42

    // Fetch Gold and Silver prices from Yahoo Finance (free, no key needed)
    try {
      const [goldRes, silverRes] = await Promise.all([
        fetch("https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1d&range=1d", { next: { revalidate: 3600 } }),
        fetch("https://query1.finance.yahoo.com/v8/finance/chart/SI=F?interval=1d&range=1d", { next: { revalidate: 3600 } }),
      ])
      
      if (goldRes.ok) {
        const goldData = await goldRes.json()
        const result = goldData.chart?.result?.[0]
        if (result?.meta) {
          goldPrice = result.meta.regularMarketPrice || goldPrice
          const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
          if (prevClose) {
            goldChange = ((goldPrice - prevClose) / prevClose) * 100
          }
        }
      }
      
      if (silverRes.ok) {
        const silverData = await silverRes.json()
        const result = silverData.chart?.result?.[0]
        if (result?.meta) {
          silverPrice = result.meta.regularMarketPrice || silverPrice
          const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
          if (prevClose) {
            silverChange = ((silverPrice - prevClose) / prevClose) * 100
          }
        }
      }
    } catch (e) {
      console.error("Precious metals fetch error:", e)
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

    // Fetch US stock prices from Yahoo Finance (more reliable than Finnhub)
    try {
      const [sp500Res, nasdaqRes] = await Promise.all([
        fetch("https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?interval=1d&range=1d", { next: { revalidate: 120 } }),
        fetch("https://query1.finance.yahoo.com/v8/finance/chart/%5EIXIC?interval=1d&range=1d", { next: { revalidate: 120 } }),
      ])
      
      if (sp500Res.ok) {
        const sp500Data = await sp500Res.json()
        const result = sp500Data.chart?.result?.[0]
        if (result?.meta) {
          sp500Price = result.meta.regularMarketPrice || sp500Price
          const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
          if (prevClose) {
            sp500Change = ((sp500Price - prevClose) / prevClose) * 100
          }
        }
      }
      
      if (nasdaqRes.ok) {
        const nasdaqData = await nasdaqRes.json()
        const result = nasdaqData.chart?.result?.[0]
        if (result?.meta) {
          nasdaqPrice = result.meta.regularMarketPrice || nasdaqPrice
          const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
          if (prevClose) {
            nasdaqChange = ((nasdaqPrice - prevClose) / prevClose) * 100
          }
        }
      }
    } catch (e) {
      console.error("US stock price fetch error:", e)
    }

    // Fetch HSI and SHCI from alternative free source
    try {
      // Try Yahoo Finance API via RapidAPI alternative or use market data
      const hsiRes = await fetch(
        "https://query1.finance.yahoo.com/v8/finance/chart/%5EHSI?interval=1d&range=1d",
        { next: { revalidate: 120 } }
      )
      if (hsiRes.ok) {
        const hsiData = await hsiRes.json()
        const result = hsiData.chart?.result?.[0]
        if (result?.meta) {
          hsiPrice = result.meta.regularMarketPrice || hsiPrice
          const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
          if (prevClose) {
            hsiChange = ((hsiPrice - prevClose) / prevClose) * 100
          }
        }
      }
    } catch (e) {
      console.error("HSI fetch error:", e)
    }

    try {
      const shciRes = await fetch(
        "https://query1.finance.yahoo.com/v8/finance/chart/000001.SS?interval=1d&range=1d",
        { next: { revalidate: 120 } }
      )
      if (shciRes.ok) {
        const shciData = await shciRes.json()
        const result = shciData.chart?.result?.[0]
        if (result?.meta) {
          shciPrice = result.meta.regularMarketPrice || shciPrice
          const prevClose = result.meta.chartPreviousClose || result.meta.previousClose
          if (prevClose) {
            shciChange = ((shciPrice - prevClose) / prevClose) * 100
          }
        }
      }
    } catch (e) {
      console.error("SHCI fetch error:", e)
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
        const ratesData = await ratesRes.json()
        if (ratesData.rates) {
          usdCny = ratesData.rates.CNY || 7.25
          usdHkd = ratesData.rates.HKD || 7.78
          cnyHkd = usdHkd / usdCny
        }
      }
    } catch (e) {
      console.error("Exchange rate fetch error:", e)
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
      sp500: { price: sp500Price, change: sp500Change },
      nasdaq: { price: nasdaqPrice, change: nasdaqChange },
      hsi: { price: hsiPrice, change: hsiChange },
      shci: { price: shciPrice, change: shciChange },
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
