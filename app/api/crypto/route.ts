import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const SYMBOL_ALIASES: Record<string, string> = {
  BITCOIN: "BTC",
  ETHEREUM: "ETH",
  SOLANA: "SOL",
  DOGECOIN: "DOGE",
  CARDANO: "ADA",
  AVALANCHE: "AVAX",
  POLKADOT: "DOT",
  CHAINLINK: "LINK",
  POLYGON: "MATIC",
  RIPPLE: "XRP",
}

const COIN_NAMES: Record<string, string> = {
  BTC: "Bitcoin",
  ETH: "Ethereum",
  SOL: "Solana",
  XRP: "XRP",
  DOGE: "Dogecoin",
  ADA: "Cardano",
  AVAX: "Avalanche",
  DOT: "Polkadot",
  LINK: "Chainlink",
  MATIC: "Polygon",
  BNB: "BNB",
  LTC: "Litecoin",
  BCH: "Bitcoin Cash",
  TRX: "TRON",
  TON: "Toncoin",
  SHIB: "Shiba Inu",
  UNI: "Uniswap",
  APT: "Aptos",
  SUI: "Sui",
  PEPE: "Pepe",
}

type CryptoQuote = {
  id: string
  symbol: string
  name: string
  price: number
  change24h: number
  change7d: number
  high24h?: number
  low24h?: number
  volume24h?: number
  marketCap?: number
  source?: string
  isFallback?: boolean
}

function normalizeSymbol(raw: string) {
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "")
  return SYMBOL_ALIASES[cleaned] || cleaned
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  })
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 6500) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, {
      ...init,
      cache: "no-store",
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 crypto-dashboard/1.0",
        ...(init.headers || {}),
      },
    })
  } finally {
    clearTimeout(timeoutId)
  }
}

async function getGateQuote(symbol: string): Promise<CryptoQuote | null> {
  const pair = `${symbol}_USDT`
  const res = await fetchWithTimeout(`https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${pair}`)
  if (!res.ok) return null

  const data = await res.json()
  const row = Array.isArray(data) ? data[0] : null
  const price = Number(row?.last)
  if (!Number.isFinite(price) || price <= 0) return null

  return {
    id: symbol.toLowerCase(),
    symbol,
    name: COIN_NAMES[symbol] || symbol,
    price,
    change24h: Number(row.change_percentage) || 0,
    change7d: 0,
    high24h: Number(row.high_24h) || 0,
    low24h: Number(row.low_24h) || 0,
    volume24h: Number(row.base_volume) || 0,
    marketCap: 0,
    source: "gateio",
  }
}

async function getBinanceQuote(symbol: string): Promise<CryptoQuote | null> {
  const pair = `${symbol}USDT`
  const res = await fetchWithTimeout(`https://api.binance.com/api/v3/ticker/24hr?symbol=${pair}`)
  if (!res.ok) return null

  const data = await res.json()
  const price = Number(data.lastPrice)
  if (!Number.isFinite(price) || price <= 0) return null

  return {
    id: symbol.toLowerCase(),
    symbol,
    name: COIN_NAMES[symbol] || symbol,
    price,
    change24h: Number(data.priceChangePercent) || 0,
    change7d: 0,
    high24h: Number(data.highPrice) || 0,
    low24h: Number(data.lowPrice) || 0,
    volume24h: Number(data.volume) || 0,
    marketCap: 0,
    source: "binance",
  }
}

async function getCryptoCompareQuote(symbol: string): Promise<CryptoQuote | null> {
  const res = await fetchWithTimeout(
    `https://min-api.cryptocompare.com/data/pricemultifull?fsyms=${encodeURIComponent(symbol)}&tsyms=USD`,
  )
  if (!res.ok) return null

  const data = await res.json()
  const raw = data?.RAW?.[symbol]?.USD
  if (!raw) return null

  const price = Number(raw.PRICE)
  if (!Number.isFinite(price) || price <= 0) return null

  let change7d = 0
  try {
    const histRes = await fetchWithTimeout(
      `https://min-api.cryptocompare.com/data/v2/histoday?fsym=${encodeURIComponent(symbol)}&tsym=USD&limit=7`,
      {},
      6500,
    )
    if (histRes.ok) {
      const histData = await histRes.json()
      const history = histData?.Data?.Data
      const price7dAgo = Number(history?.[0]?.close)
      if (Number.isFinite(price7dAgo) && price7dAgo > 0) {
        change7d = ((price - price7dAgo) / price7dAgo) * 100
      }
    }
  } catch {
    // 7d change is optional.
  }

  return {
    id: symbol.toLowerCase(),
    symbol,
    name: COIN_NAMES[symbol] || symbol,
    price,
    change24h: Number(raw.CHANGEPCT24HOUR) || 0,
    change7d,
    high24h: Number(raw.HIGH24HOUR) || 0,
    low24h: Number(raw.LOW24HOUR) || 0,
    volume24h: Number(raw.VOLUME24HOUR) || 0,
    marketCap: Number(raw.MKTCAP) || 0,
    source: "cryptocompare",
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const ids = searchParams.get("ids") || searchParams.get("symbol")

  if (!ids) {
    return json({ error: "Missing ids or symbol parameter" }, 400)
  }

  const inputSymbols = Array.from(
    new Set(ids.split(",").map(normalizeSymbol).filter(Boolean)),
  )

  const results = await Promise.all(
    inputSymbols.map(async (symbol): Promise<CryptoQuote> => {
      try {
        const gate = await getGateQuote(symbol)
        if (gate) return gate
      } catch {
        // Try backup sources below.
      }

      try {
        const binance = await getBinanceQuote(symbol)
        if (binance) return binance
      } catch {
        // Try backup source below.
      }

      try {
        const cryptoCompare = await getCryptoCompareQuote(symbol)
        if (cryptoCompare) return cryptoCompare
      } catch {
        // Return a visible error object below instead of fake zero price.
      }

      return {
        id: symbol.toLowerCase(),
        symbol,
        name: COIN_NAMES[symbol] || symbol,
        price: 0,
        change24h: 0,
        change7d: 0,
        isFallback: true,
      }
    }),
  )

  return json(results)
}
