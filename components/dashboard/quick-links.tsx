"use client"

import { 
  Mail, 
  Twitter, 
  FileText, 
  TrendingUp, 
  Wallet, 
  Github,
  Youtube,
  MessageCircle
} from "lucide-react"

const links = [
  { name: "Gmail", icon: Mail, href: "https://mail.google.com", color: "hover:bg-red-500/20 hover:text-red-400" },
  { name: "X", icon: Twitter, href: "https://x.com", color: "hover:bg-sky-500/20 hover:text-sky-400" },
  { name: "Notion", icon: FileText, href: "https://notion.so", color: "hover:bg-white/20 hover:text-white" },
  { name: "TradingView", icon: TrendingUp, href: "https://tradingview.com", color: "hover:bg-blue-500/20 hover:text-blue-400" },
  { name: "Binance", icon: Wallet, href: "https://binance.com", color: "hover:bg-yellow-500/20 hover:text-yellow-400" },
  { name: "GitHub", icon: Github, href: "https://github.com", color: "hover:bg-purple-500/20 hover:text-purple-400" },
  { name: "YouTube", icon: Youtube, href: "https://youtube.com", color: "hover:bg-red-500/20 hover:text-red-400" },
  { name: "Discord", icon: MessageCircle, href: "https://discord.com", color: "hover:bg-indigo-500/20 hover:text-indigo-400" },
]

export function QuickLinks() {
  return (
    <div className="flex items-center gap-1">
      {links.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`p-2 rounded-md transition-all duration-200 text-muted-foreground ${link.color}`}
          title={link.name}
        >
          <link.icon className="w-4 h-4" />
        </a>
      ))}
    </div>
  )
}
