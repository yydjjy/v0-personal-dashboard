import { MuskTweets } from "@/components/dashboard/musk-tweets"
import { CZTweet } from "@/components/dashboard/cz-tweet"
import { PolymarketEmbed } from "@/components/dashboard/polymarket-embed"
import { TelegramFeed } from "@/components/dashboard/telegram-feed"

export default function DashboardPage() {
const [showFloatingPrices, setShowFloatingPrices] = useState(false)
@@ -86,17 +87,22 @@ export default function DashboardPage() {
</div>
</div>

          {/* Middle Column - Tweets */}
          {/* Middle Column - Tweets & Telegram */}
<div className="lg:col-span-3 space-y-3">
{/* Musk Tweets */}
            <div style={{ height: "calc(50vh - 100px)" }}>
            <div style={{ height: "calc(33vh - 60px)" }}>
<MuskTweets />
</div>

{/* CZ Tweet */}
            <div style={{ height: "calc(50vh - 100px)" }}>
            <div style={{ height: "calc(33vh - 60px)" }}>
<CZTweet />
</div>
            
            {/* Telegram Feed */}
            <div style={{ height: "calc(33vh - 60px)" }}>
              <TelegramFeed />
            </div>
</div>

{/* Right Column - Prices */}
