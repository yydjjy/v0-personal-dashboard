import { NextResponse } from "next/server"

const ELON_USER_ID = "44196397" // Elon Musk's Twitter user ID

interface Tweet {
  id: string
  text: string
  created_at: string
  public_metrics: {
    like_count: number
    retweet_count: number
    reply_count: number
    quote_count: number
  }
  referenced_tweets?: Array<{
    type: string
    id: string
  }>
}

// Stable in-memory cache
let cache = {
  tweets: [] as Tweet[],           // All tweets from past 7 days
  lastFetchTime: 0,                // Last successful fetch timestamp
  lastTweetId: null as string | null,
  isFirstFetch: true,              // Track if this is the first fetch after server restart
}

// Get China timezone date string (UTC+8)
function getChinaDateString(date: Date): string {
  const chinaTime = new Date(date.getTime() + 8 * 60 * 60 * 1000)
  return chinaTime.toISOString().split("T")[0]
}

// Get start of day in China time as UTC
function getChinaDayStartUTC(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number)
  const chinaDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0))
  return new Date(chinaDate.getTime() - 8 * 60 * 60 * 1000)
}

// Fetch tweets from Twitter API
async function fetchTweets(
  bearerToken: string,
  startTime: Date,
  sinceId?: string | null
): Promise<Tweet[]> {
  const url = new URL(`https://api.twitter.com/2/users/${ELON_USER_ID}/tweets`)
  url.searchParams.set("max_results", "100")
  url.searchParams.set("tweet.fields", "created_at,public_metrics,referenced_tweets")
  url.searchParams.set("exclude", "replies")
  
  if (sinceId) {
    url.searchParams.set("since_id", sinceId)
  } else {
    url.searchParams.set("start_time", startTime.toISOString())
  }
  
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 10000)
  
  try {
    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${bearerToken}` },
      signal: controller.signal,
      next: { revalidate: 60 },
    })
    
    clearTimeout(timeoutId)
    if (!res.ok) return []
    
    const data = await res.json()
    return data.data || []
  } catch {
    clearTimeout(timeoutId)
    return []
  }
}

export async function GET() {
  const bearerToken = process.env.TWITTER_BEARER_TOKEN

  if (!bearerToken) {
    return NextResponse.json({ error: "Twitter API not configured" }, { status: 500 })
  }

  try {
    const now = new Date()
    const todayChina = getChinaDateString(now)
    
    // Calculate 7 days ago start time
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const weekStartUTC = getChinaDayStartUTC(getChinaDateString(weekAgo))
    
    // Decide fetch strategy based on cache state
    const cacheAge = now.getTime() - cache.lastFetchTime
    const needsFullRefresh = cache.tweets.length === 0 || cacheAge > 10 * 60 * 1000 // 10 minutes
    const needsIncrementalCheck = !needsFullRefresh && cacheAge > 15 * 1000 // 15 seconds
    
    let hasNewTweet = false
    
    console.log("[v0] Cache state:", { 
      isFirstFetch: cache.isFirstFetch, 
      lastTweetId: cache.lastTweetId,
      tweetsCount: cache.tweets.length,
      cacheAge: Math.round(cacheAge / 1000) + "s",
      needsFullRefresh,
      needsIncrementalCheck
    })
    
    if (needsFullRefresh) {
      // Full fetch: get all tweets from past 7 days
      const tweets = await fetchTweets(bearerToken, weekStartUTC)
      console.log("[v0] Full fetch got", tweets.length, "tweets, latest:", tweets[0]?.id)
      if (tweets.length > 0) {
        // Only mark as new if NOT first fetch AND tweet ID changed
        // This prevents false alerts on server restart
        if (!cache.isFirstFetch && cache.lastTweetId && tweets[0].id !== cache.lastTweetId) {
          hasNewTweet = true
          console.log("[v0] New tweet detected in full fetch!")
        }
        cache.tweets = tweets
        cache.lastTweetId = tweets[0].id
        cache.isFirstFetch = false
      }
      cache.lastFetchTime = now.getTime()
    } else if (needsIncrementalCheck && cache.lastTweetId) {
      // Incremental fetch: only get tweets newer than last known
      const newTweets = await fetchTweets(bearerToken, weekStartUTC, cache.lastTweetId)
      console.log("[v0] Incremental fetch got", newTweets.length, "new tweets")
      if (newTweets.length > 0) {
        // Real new tweets found - this is a genuine alert
        hasNewTweet = true
        console.log("[v0] New tweet detected in incremental fetch!")
        // Prepend new tweets to cache
        cache.tweets = [...newTweets, ...cache.tweets]
        cache.lastTweetId = newTweets[0].id
      }
      cache.lastFetchTime = now.getTime()
    }
    
    console.log("[v0] Returning hasNewTweet:", hasNewTweet)
    
    // Filter out tweets older than 7 days from cache
    const sevenDaysAgoStr = getChinaDateString(weekAgo)
    cache.tweets = cache.tweets.filter(t => {
      const tweetDate = getChinaDateString(new Date(t.created_at))
      return tweetDate >= sevenDaysAgoStr
    })
    
    // Calculate daily stats from cached tweets
    const dailyCounts: Record<string, number> = {}
    for (const tweet of cache.tweets) {
      const date = getChinaDateString(new Date(tweet.created_at))
      dailyCounts[date] = (dailyCounts[date] || 0) + 1
    }
    
    // Build daily stats array for past 7 days
    const dailyStats: { date: string; count: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      const dateStr = getChinaDateString(d)
      dailyStats.push({
        date: dateStr,
        count: dailyCounts[dateStr] || 0
      })
    }
    
    // Get today's tweets for display
    const todayTweets = cache.tweets.filter(t => 
      getChinaDateString(new Date(t.created_at)) === todayChina
    )
    
    console.log("[v0] todayChina:", todayChina, "todayTweets:", todayTweets.length, "total cache:", cache.tweets.length)

    return NextResponse.json({
      tweets: todayTweets.slice(0, 50).map((tweet) => ({
        id: tweet.id,
        text: tweet.text,
        createdAt: tweet.created_at,
        likes: tweet.public_metrics.like_count,
        retweets: tweet.public_metrics.retweet_count,
        replies: tweet.public_metrics.reply_count,
        quotes: tweet.public_metrics.quote_count,
        isRetweet: tweet.referenced_tweets?.some(ref => ref.type === "retweeted") || false,
        isQuote: tweet.referenced_tweets?.some(ref => ref.type === "quoted") || false,
      })),
      todayDate: todayChina,
      todayCount: todayTweets.length,
      latestTweetId: cache.lastTweetId,
      hasNewTweet,
      dailyStats,
      updatedAt: new Date().toISOString(),
    })
  } catch {
    return NextResponse.json({ error: "Failed to fetch tweets" }, { status: 500 })
  }
}
