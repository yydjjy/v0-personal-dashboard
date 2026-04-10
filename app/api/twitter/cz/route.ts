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

// In-memory cache for CZ's latest tweet
let cachedState = {
  latestTweet: null as Tweet | null,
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
    
    // Only fetch every 30 seconds - since_id optimization makes this efficient
    if (cachedState.latestTweet && (now - cachedState.lastFetch) < 30000) {
      return NextResponse.json({
        tweet: cachedState.latestTweet ? {
          id: cachedState.latestTweet.id,
          text: cachedState.latestTweet.text,
          createdAt: cachedState.latestTweet.created_at,
          likes: cachedState.latestTweet.public_metrics.like_count,
          retweets: cachedState.latestTweet.public_metrics.retweet_count,
          replies: cachedState.latestTweet.public_metrics.reply_count,
        } : null,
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
      next: { revalidate: 30 }, // Cache for 30 seconds
    })
    
    clearTimeout(timeoutId)
    
    if (!res.ok) {
      // Return cached data on API error
      if (cachedState.latestTweet) {
        return NextResponse.json({
          tweet: {
            id: cachedState.latestTweet.id,
            text: cachedState.latestTweet.text,
            createdAt: cachedState.latestTweet.created_at,
            likes: cachedState.latestTweet.public_metrics.like_count,
            retweets: cachedState.latestTweet.public_metrics.retweet_count,
            replies: cachedState.latestTweet.public_metrics.reply_count,
          },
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
      if (cachedState.latestTweet) {
        // Return cached tweet - no new tweets found, no API cost for redundant data!
        cachedState.lastFetch = now
        return NextResponse.json({
          tweet: {
            id: cachedState.latestTweet.id,
            text: cachedState.latestTweet.text,
            createdAt: cachedState.latestTweet.created_at,
            likes: cachedState.latestTweet.public_metrics.like_count,
            retweets: cachedState.latestTweet.public_metrics.retweet_count,
            replies: cachedState.latestTweet.public_metrics.reply_count,
          },
          isNew: false,
          updatedAt: new Date().toISOString(),
        })
      }
      return NextResponse.json({
        tweet: null,
        isNew: false,
        updatedAt: new Date().toISOString(),
      })
    }
    
    // New tweet found!
    const latestTweet = tweets[0]
    const isNew = cachedState.lastKnownTweetId !== null
    
    // Update cache
    cachedState.latestTweet = latestTweet
    cachedState.lastFetch = now
    cachedState.lastKnownTweetId = latestTweet.id

    // Determine tweet type
    let tweetType: "original" | "retweet" | "quote" = "original"
    if (latestTweet.referenced_tweets) {
      const ref = latestTweet.referenced_tweets[0]
      if (ref?.type === "retweeted") tweetType = "retweet"
      else if (ref?.type === "quoted") tweetType = "quote"
    }

    return NextResponse.json({
      tweet: {
        id: latestTweet.id,
        text: latestTweet.text,
        createdAt: latestTweet.created_at,
        likes: latestTweet.public_metrics.like_count,
        retweets: latestTweet.public_metrics.retweet_count,
        replies: latestTweet.public_metrics.reply_count,
        type: tweetType,
      },
      isNew,
      updatedAt: new Date().toISOString(),
    })
  } catch {
    return NextResponse.json({ error: "Failed to fetch tweets" }, { status: 500 })
  }
}
