import { NextResponse } from "next/server"

const CZ_USER_ID = "902926941413453824" // CZ's Twitter user ID (@cz_binance)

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
    type: "retweeted" | "quoted" | "replied_to"
    id: string
  }>
}

// Helper to determine tweet type
function getTweetType(tweet: Tweet): "original" | "retweet" | "quote" {
  if (tweet.referenced_tweets) {
    const ref = tweet.referenced_tweets[0]
    if (ref?.type === "retweeted") return "retweet"
    if (ref?.type === "quoted") return "quote"
  }
  return "original"
}

// In-memory cache for CZ's tweets
let cachedState = {
  tweets: [] as Tweet[],
  lastFetch: 0,
  lastKnownTweetId: null as string | null,
}

export async function GET() {
  const bearerToken = process.env.TWITTER_BEARER_TOKEN

  if (!bearerToken) {
    return NextResponse.json({ error: "Twitter API not configured" }, { status: 500 })
  }

  try {
    const now = Date.now()
    
    // Only fetch every 60 seconds - since_id optimization makes this efficient
    if (cachedState.tweets.length > 0 && (now - cachedState.lastFetch) < 60000) {
      return NextResponse.json({
        tweets: cachedState.tweets.slice(0, 5).map(t => ({
          id: t.id,
          text: t.text,
          createdAt: t.created_at,
          likes: t.public_metrics.like_count,
          retweets: t.public_metrics.retweet_count,
          replies: t.public_metrics.reply_count,
          type: getTweetType(t),
        })),
        isNew: false,
        updatedAt: new Date().toISOString(),
      })
    }

    // Fetch latest tweet (including retweets and quotes)
    // Use since_id to only get tweets newer than what we already have (saves API quota!)
    const url = new URL(`https://api.twitter.com/2/users/${CZ_USER_ID}/tweets`)
    url.searchParams.set("max_results", "5")
    url.searchParams.set("tweet.fields", "created_at,public_metrics,referenced_tweets")
    url.searchParams.set("exclude", "replies")
    
    // Key optimization: only fetch tweets newer than our last known tweet
    if (cachedState.lastKnownTweetId) {
      url.searchParams.set("since_id", cachedState.lastKnownTweetId)
    }
    
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)
    
    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${bearerToken}`,
      },
      signal: controller.signal,
      next: { revalidate: 60 }, // Cache for 60 seconds
    })
    
    clearTimeout(timeoutId)
    
    if (!res.ok) {
      // Return cached data on API error
      if (cachedState.tweets.length > 0) {
        return NextResponse.json({
          tweets: cachedState.tweets.slice(0, 5).map(t => ({
            id: t.id,
            text: t.text,
            createdAt: t.created_at,
            likes: t.public_metrics.like_count,
            retweets: t.public_metrics.retweet_count,
            replies: t.public_metrics.reply_count,
            type: getTweetType(t),
          })),
          isNew: false,
          updatedAt: new Date().toISOString(),
          error: "API rate limited, showing cached data"
        })
      }
      return NextResponse.json({ error: "Failed to fetch tweets" }, { status: 500 })
    }
    
    const data = await res.json()
    const tweets: Tweet[] = data.data || []
    
    // If no new tweets found (since_id returned empty), return cached data
    if (tweets.length === 0) {
      if (cachedState.tweets.length > 0) {
        // Return cached tweets - no new tweets found
        cachedState.lastFetch = now
        return NextResponse.json({
          tweets: cachedState.tweets.slice(0, 5).map(t => ({
            id: t.id,
            text: t.text,
            createdAt: t.created_at,
            likes: t.public_metrics.like_count,
            retweets: t.public_metrics.retweet_count,
            replies: t.public_metrics.reply_count,
            type: getTweetType(t),
          })),
          isNew: false,
          updatedAt: new Date().toISOString(),
        })
      }
      return NextResponse.json({
        tweets: [],
        isNew: false,
        updatedAt: new Date().toISOString(),
      })
    }
    
    // New tweets found - merge with cache
    const isNew = cachedState.lastKnownTweetId !== null && tweets[0].id !== cachedState.lastKnownTweetId
    
    // Prepend new tweets to cache and keep only latest 10
    cachedState.tweets = [...tweets, ...cachedState.tweets.filter(t => !tweets.find(nt => nt.id === t.id))].slice(0, 10)
    cachedState.lastFetch = now
    cachedState.lastKnownTweetId = tweets[0].id

    return NextResponse.json({
      tweets: cachedState.tweets.slice(0, 5).map(t => ({
        id: t.id,
        text: t.text,
        createdAt: t.created_at,
        likes: t.public_metrics.like_count,
        retweets: t.public_metrics.retweet_count,
        replies: t.public_metrics.reply_count,
        type: getTweetType(t),
      })),
      isNew,
      updatedAt: new Date().toISOString(),
    })
  } catch {
    return NextResponse.json({ error: "Failed to fetch tweets" }, { status: 500 })
  }
}
