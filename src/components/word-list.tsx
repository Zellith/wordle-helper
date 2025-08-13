"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type WordListCardProps = {
  words: string[]
  title?: string
  description?: string
  className?: string
  probabilities?: Record<string, number> // 0..1 normalized probabilities per word
}

export function WordListCard({
  words,
  title = "Possible Words",
  description = "Words that match your clues",
  className,
  probabilities,
}: WordListCardProps) {
  return (
  <Card className={cn("h-full flex flex-col min-h-0 overflow-hidden", className)}>
      <CardHeader className="shrink-0">
        <CardTitle>
          {title} ({words.length})
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto">
        {words.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No words match your criteria. Try adjusting your clues.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {words.map((word) => (
              <Badge key={word} variant="secondary" className="justify-center py-2 text-sm font-mono">
                <span className="flex items-baseline gap-1">
                  <span>{word}</span>
                  {probabilities && probabilities[word] !== undefined ? (
                    <span className="text-[10px] text-muted-foreground">({(probabilities[word] * 100).toFixed(1)}%)</span>
                  ) : null}
                </span>
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
