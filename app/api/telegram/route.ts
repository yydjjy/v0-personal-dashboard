import { NextResponse } from "next/server"

interface TelegramMessage {
  id: string
  text: string
  date: string
  reactions?: number
}

// Cache for telegram messages
let cache = {
  messages: [] as TelegramMessage[],
  lastFetch: 0,
}

export async function GET(request: Request) {
  try {
    const now = Date.now()
    const url = new URL(request.url)
    const forceRefresh = url.searchParams.get("refresh") === "1"
    
    // Cache for 2 minutes only (skip if force refresh)
    if (!forceRefresh && cache.messages.length > 0 && (now - cache.lastFetch) < 2 * 60 * 1000) {
      return NextResponse.json({
        messages: cache.messages,
        updatedAt: new Date(cache.lastFetch).toISOString(),
        cached: true,
      })
    }

    // Fetch from Telegram public preview - disable all caching
    const res = await fetch("https://t.me/s/groupdigest", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Cache-Control": "no-cache",
      },
      cache: "no-store",
    })

    if (!res.ok) {
      if (cache.messages.length > 0) {
        return NextResponse.json({
          messages: cache.messages,
          updatedAt: new Date(cache.lastFetch).toISOString(),
          error: "Fetch failed, showing cached data",
        })
      }
      return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })
    }

    const html = await res.text()
    
    // Parse messages from HTML
    const messages: TelegramMessage[] = []
    
    // Extract message blocks using regex
    const messageRegex = /<div class="tgme_widget_message_wrap[^"]*"[^>]*data-post="groupdigest\/(\d+)"[^>]*>[\s\S]*?<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>[\s\S]*?<time[^>]*datetime="([^"]+)"[^>]*>/g
    
    let match
    while ((match = messageRegex.exec(html)) !== null) {
      const [, id, rawText, dateStr] = match
      
      // Clean HTML tags from text
      const text = rawText
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .trim()
      
      if (text.length > 10) {
        messages.push({
          id,
          text: text.slice(0, 1500), // Limit text length
          date: dateStr,
        })
      }
    }

    // If regex didn't work well, try simpler extraction
    if (messages.length === 0) {
      // Look for tgme_widget_message_text divs
      const textRegex = /<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/g
      const dateRegex = /<time[^>]*datetime="([^"]+)"/g
      
      const texts: string[] = []
      const dates: string[] = []
      
      let textMatch
      while ((textMatch = textRegex.exec(html)) !== null) {
        const text = textMatch[1]
          .replace(/<br\s*\/?>/gi, "\n")
          .replace(/<[^>]+>/g, "")
          .replace(/&nbsp;/g, " ")
          .replace(/&amp;/g, "&")
          .trim()
        if (text.length > 20) {
          texts.push(text.slice(0, 1500))
        }
      }
      
      let dateMatch
      while ((dateMatch = dateRegex.exec(html)) !== null) {
        dates.push(dateMatch[1])
      }
      
      // Combine texts with dates
      for (let i = 0; i < Math.min(texts.length, 10); i++) {
        messages.push({
          id: `msg-${i}`,
          text: texts[i],
          date: dates[i] || new Date().toISOString(),
        })
      }
    }

    // Keep only latest 10 messages and reverse for chronological order
    const latestMessages = messages.slice(-10).reverse()
    
    // Update cache
    cache.messages = latestMessages
    cache.lastFetch = now

    return NextResponse.json({
      messages: latestMessages,
      updatedAt: new Date().toISOString(),
      cached: false,
    })
  } catch (error) {
    console.error("Telegram fetch error:", error)
    
    if (cache.messages.length > 0) {
      return NextResponse.json({
        messages: cache.messages,
        updatedAt: new Date(cache.lastFetch).toISOString(),
        error: "Error occurred, showing cached data",
      })
    }
    
    return NextResponse.json({ error: "Failed to fetch telegram messages" }, { status: 500 })
  }
}
