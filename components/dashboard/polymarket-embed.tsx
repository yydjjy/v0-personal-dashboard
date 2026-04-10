"use client"

import { useState } from "react"
import { ExternalLink, Maximize2, Minimize2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const POLYMARKET_URL = "https://polystrike.xyz/counters"

export function PolymarketEmbed() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [iframeError, setIframeError] = useState(false)

  return (
    <>
      <div className="bg-card/30 border border-border/50 rounded-lg overflow-hidden h-full flex flex-col">
        <div className="flex items-center justify-between px-3 py-2 border-b border-border/50 bg-card/50">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">Polymarket Tracker</span>
            <span className="text-xs text-muted-foreground">Polystrike</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setIsExpanded(true)}
              title="全屏查看"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => window.open(POLYMARKET_URL, "_blank")}
              title="在新窗口打开"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 relative overflow-hidden">
          {iframeError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
              <p className="text-sm text-muted-foreground mb-3">
                该网站不允许嵌入显示
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(POLYMARKET_URL, "_blank")}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                在新窗口打开
              </Button>
            </div>
          ) : (
            <div 
              className="absolute inset-0"
              style={{
                width: "200%",
                height: "200%",
                transform: "scale(0.5)",
                transformOrigin: "top left",
              }}
            >
              <iframe
                src={POLYMARKET_URL}
                className="w-full h-full border-0 bg-white"
                title="Polymarket Tracker - Polystrike"
                sandbox="allow-scripts allow-same-origin allow-popups"
                onError={() => setIframeError(true)}
                loading="lazy"
              />
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Dialog */}
      <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
        <DialogContent className="max-w-[95vw] w-[95vw] h-[90vh] p-0">
          <DialogHeader className="px-4 py-3 border-b">
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                Polymarket Tracker
                <span className="text-sm text-muted-foreground font-normal">Polystrike</span>
              </DialogTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(POLYMARKET_URL, "_blank")}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  新窗口打开
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsExpanded(false)}
                >
                  <Minimize2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 h-[calc(90vh-60px)]">
            <iframe
              src={POLYMARKET_URL}
              className="w-full h-full border-0"
              title="Polymarket Tracker - Polystrike (Fullscreen)"
              sandbox="allow-scripts allow-same-origin allow-popups"
              loading="lazy"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
