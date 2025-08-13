"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { WordListCard } from "@/components/word-list"
import { WORD_LIST } from "@/lib/words"

export default function WordleHelper() {
  const [invalidLetters, setInvalidLetters] = useState("")
  const [correctLetters, setCorrectLetters] = useState(["", "", "", "", ""]) // 5 slots
  const [wrongPositionLetters, setWrongPositionLetters] = useState(["", "", "", "", ""]) // 5 slots

  const filteredWords = useMemo(() => {
    return WORD_LIST.filter((word) => {
      const W = word.toUpperCase()

      // 1) Exclude words that contain any invalid letters
      const invalidSet = new Set(
        invalidLetters
          .toUpperCase()
          .split("")
          .filter((l) => /[A-Z]/.test(l))
      )
      if ([...invalidSet].some((letter) => W.includes(letter))) return false

      // 2) Letters in the correct position (green)
      for (let i = 0; i < 5; i++) {
        const correctLetter = (correctLetters[i] || "").toUpperCase()
        if (correctLetter && W[i] !== correctLetter) return false
      }

      // 3) Letters in the word but wrong position (yellow)
      for (let i = 0; i < 5; i++) {
        const wrongLetter = (wrongPositionLetters[i] || "").toUpperCase()
        if (wrongLetter) {
          if (!W.includes(wrongLetter)) return false
          if (W[i] === wrongLetter) return false
        }
      }

      return true
    })
  }, [invalidLetters, correctLetters, wrongPositionLetters])

  // Determine if the user has provided any clues yet.
  const hasInput = useMemo(() => {
    if (invalidLetters.trim().length > 0) return true
    if (correctLetters.some((c) => c && c.trim().length > 0)) return true
    if (wrongPositionLetters.some((c) => c && c.trim().length > 0)) return true
    return false
  }, [invalidLetters, correctLetters, wrongPositionLetters])

  // Compute naive probabilities only when there is input.
  const probabilities = useMemo<Record<string, number> | undefined>(() => {
    if (!hasInput) return undefined
    const counts: Array<Record<string, number>> = Array.from({ length: 5 }, () => ({}))
    const total = filteredWords.length || 1
    for (const w of filteredWords) {
      const W = w.toUpperCase()
      for (let i = 0; i < 5; i++) {
        const ch = W[i]
        counts[i][ch] = (counts[i][ch] || 0) + 1
      }
    }
    const raw: Record<string, number> = {}
    for (const w of filteredWords) {
      const W = w.toUpperCase()
      let score = 1
      for (let i = 0; i < 5; i++) {
        const ch = W[i]
        const freq = (counts[i][ch] || 0) / total
        score *= freq || 1e-9
      }
      raw[w] = score
    }
    // Normalize
    const sum = Object.values(raw).reduce((a, b) => a + b, 0) || 1
    const probs: Record<string, number> = {}
    for (const [k, v] of Object.entries(raw)) probs[k] = v / sum
    return probs
  }, [filteredWords, hasInput])

  // Sort words by highest probability
  const sortedWords = useMemo(() => {
    if (!hasInput || !probabilities) return filteredWords
    const arr = [...filteredWords]
    arr.sort((a, b) => {
      const pb = probabilities[b] ?? 0
      const pa = probabilities[a] ?? 0
      const byProb = pb - pa // descending
      if (byProb !== 0) return byProb
      return a.localeCompare(b)
    })
    return arr
  }, [filteredWords, probabilities, hasInput])

  const handleCorrectLetterChange = (index: number, value: string) => {
    const next = [...correctLetters]
    next[index] = value.slice(-1).toUpperCase()
    setCorrectLetters(next)
  }

  const handleWrongPositionChange = (index: number, value: string) => {
    const next = [...wrongPositionLetters]
    next[index] = value.slice(-1).toUpperCase()
    setWrongPositionLetters(next)
  }

  const clearAll = () => {
    setInvalidLetters("")
    setCorrectLetters(["", "", "", "", ""]) 
    setWrongPositionLetters(["", "", "", "", ""]) 
  }

  // CSS-only sizing: the right column uses size containment to avoid
  // influencing the grid row height; it stretches and scrolls internally.

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Wordle Helper</h1>
          <p className="text-muted-foreground">Enter your clues to find possible words</p>
        </div>

  <div className="grid gap-6 md:grid-cols-2 md:auto-rows-auto items-stretch min-h-0">
          <div className="space-y-6 self-stretch">
            {/* Invalid Letters (Gray) */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-500 rounded" />
                  Invalid Letters (Gray)
                </CardTitle>
                <CardDescription>Letters that are not in the word</CardDescription>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="Enter invalid letters (e.g., QWERT)"
                  value={invalidLetters}
                  onChange={(e) => setInvalidLetters(e.target.value.toUpperCase())}
                  className="text-center text-lg font-mono"
                />
              </CardContent>
            </Card>

            {/* Correct Letters (Green) */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-500 rounded" />
                  Correct Letters (Green)
                </CardTitle>
                <CardDescription>Letters in the correct position</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {correctLetters.map((letter, index) => (
                    <div key={index} className="space-y-1">
                      <Label className="text-xs text-center block">{index + 1}</Label>
                      <Input
                        value={letter}
                        onChange={(e) => handleCorrectLetterChange(index, e.target.value)}
                        className="text-center text-lg font-mono h-12 bg-green-50 border-green-200 focus:border-green-400"
                        maxLength={1}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Wrong Position Letters (Yellow) */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-500 rounded" />
                  Wrong Position (Yellow)
                </CardTitle>
                <CardDescription>Letters in the word but wrong position</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {wrongPositionLetters.map((letter, index) => (
                    <div key={index} className="space-y-1">
                      <Label className="text-xs text-center block">{index + 1}</Label>
                      <Input
                        value={letter}
                        onChange={(e) => handleWrongPositionChange(index, e.target.value)}
                        className="text-center text-lg font-mono h-12 bg-yellow-50 border-yellow-200 focus:border-yellow-400"
                        maxLength={1}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Button onClick={clearAll} variant="outline" className="w-full bg-transparent">
              Clear All
            </Button>
          </div>

          {/* Results */}
          <div className="min-h-0 overflow-hidden self-stretch flex [contain:size]">
            <WordListCard words={sortedWords} probabilities={hasInput ? probabilities : undefined} className="h-full w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
