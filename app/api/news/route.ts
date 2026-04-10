import { NextResponse } from "next/server"

interface NewsItem {
  title: string
  link: string
  pubDate: string
  category: string
  source: string
}

async function safeFetch(url: string, options?: RequestInit, timeout = 5000): Promise<Response | null> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)
  
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0',
        ...options?.headers,
      },
    })
    clearTimeout(timeoutId)
    if (!res.ok) return null
    return res
  } catch {
    clearTimeout(timeoutId)
    return null
  }
}

// 从金十数据获取实时快讯
async function fetchJin10News(): Promise<NewsItem[]> {
  try {
    const res = await safeFetch(
      "https://flash-api.jin10.com/get_flash_list?max_time=&channel=-8200",
      {
        headers: {
          "x-app-id": "bVBF4FyRTn5NJF5n",
          "x-version": "1.0.0",
        },
        next: { revalidate: 60 },
      } as any
    )
    if (!res) return []
    const data = await res.json()

    return (data.data || []).slice(0, 25).map((item: any) => ({
      title: item.data?.content || item.content || "",
      link: `https://www.jin10.com/flash_detail/${item.id}.html`,
      pubDate: item.time ? new Date(item.time).toISOString() : new Date().toISOString(),
      category: categorizeByContent(item.data?.content || item.content || ""),
      source: "金十数据",
    })).filter((n: NewsItem) => n.title.length > 5)
  } catch {
    return []
  }
}



// 从Finnhub获取市场新闻
async function fetchMarketNews(): Promise<NewsItem[]> {
  try {
    const res = await safeFetch(
      "https://finnhub.io/api/v1/news?category=general&token=d5mujohr01qj2afi7itgd5mujohr01qj2afi7iu0",
      { next: { revalidate: 300 } } as any
    )
    if (!res) return []
    const data = await res.json()

    return (data || []).slice(0, 10).map((item: any) => ({
      title: item.headline,
      link: item.url,
      pubDate: new Date(item.datetime * 1000).toISOString(),
      category: "economic",
      source: item.source || "Finance",
    }))
  } catch {
    return []
  }
}

// 从新浪财经获取快讯
async function fetchSinaNews(): Promise<NewsItem[]> {
  try {
    const res = await safeFetch(
      "https://feed.mix.sina.com.cn/api/roll/get?pageid=153&lid=2516&k=&num=30&page=1",
      { next: { revalidate: 120 } } as any
    )
    if (!res) return []
    const data = await res.json()

    return (data.result?.data || []).slice(0, 15).map((item: any) => ({
      title: item.title,
      link: item.url,
      pubDate: item.ctime ? new Date(parseInt(item.ctime) * 1000).toISOString() : new Date().toISOString(),
      category: categorizeByContent(item.title),
      source: "新浪财经",
    }))
  } catch {
    return []
  }
}

// 从东方财富获取快讯
async function fetchEastMoneyNews(): Promise<NewsItem[]> {
  try {
    const res = await safeFetch(
      "https://np-listapi.eastmoney.com/comm/web/getFastNewsList?client=web&biz=web_news_col&req_trace=1&page_index=1&page_size=20&type=0",
      { next: { revalidate: 120 } } as any
    )
    if (!res) return []
    const data = await res.json()

    return (data.data?.fastNewsList || []).slice(0, 15).map((item: any) => ({
      title: item.title || item.digest,
      link: item.url || `https://finance.eastmoney.com/a/${item.code}.html`,
      pubDate: item.showTime ? new Date(item.showTime).toISOString() : new Date().toISOString(),
      category: categorizeByContent(item.title || item.digest),
      source: "东方财富",
    }))
  } catch {
    return []
  }
}

// 基于内容自动分类
function categorizeByContent(content: string): string {
  const text = content.toLowerCase()
  
  if (/比特币|以太坊|btc|eth|加密|币|crypto|defi|nft|区块链|web3|token|交易所/.test(text)) {
    return "crypto"
  }
  if (/芯片|半导体|台积电|英伟达|amd|intel|光刻|晶圆|存储|gpu|cpu|制程/.test(text)) {
    return "chip"
  }
  if (/ai|人工智能|大模型|gpt|openai|chatgpt|机器学习|智能|算法|deepseek/.test(text)) {
    return "ai"
  }
  if (/特斯拉|新能源|电动车|比亚迪|锂电|电池|充电|汽车|理想|蔚来|小鹏/.test(text)) {
    return "ev"
  }
  if (/光伏|风电|储能|电力|能源|碳中和|绿电|发电|电网/.test(text)) {
    return "energy"
  }
  return "economic"
}

// 清理HTML标签
function cleanHtml(text: string): string {
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .trim()
}

export async function GET() {
  try {
    // 并行获取多个新闻源
    const [jin10News, marketNews, sinaNews, eastMoneyNews] = await Promise.all([
      fetchJin10News(),
      fetchMarketNews(),
      fetchSinaNews(),
      fetchEastMoneyNews(),
    ])

    // 合并所有新闻
    let allNews = [
      ...jin10News,
      ...marketNews,
      ...sinaNews,
      ...eastMoneyNews,
    ].map(item => ({
      ...item,
      title: cleanHtml(item.title),
    })).filter(item => item.title.length > 5)

    // 按时间排序
    allNews.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime())

    // 去重
    const seen = new Set<string>()
    const uniqueNews = allNews.filter(item => {
      const key = item.title.slice(0, 30)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })

    return NextResponse.json({ news: uniqueNews.slice(0, 50) })
  } catch (error) {
    console.error("News API error:", error)
    // 返回备用数据
    return NextResponse.json({
      news: [
        { title: "正在获取最新资讯...", link: "#", pubDate: new Date().toISOString(), category: "economic", source: "系统" }
      ]
    })
  }
}
