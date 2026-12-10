import { ArrowLeft, ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"

interface PaginationProps {
  page: number
  canGoBack: boolean
  canGoForward: boolean
  onBack: () => void
  onForward: () => void
}

export function Pagination({
  page,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
}: PaginationProps) {
  return (
    <nav
      aria-label="Пагінація"
      className="flex items-center justify-center gap-4"
    >
      <Button
        variant="outline"
        size="icon"
        aria-label="Крок назад"
        disabled={!canGoBack}
        onClick={onBack}
      >
        <ArrowLeft />
      </Button>
      <span aria-current="page" className="min-w-8 text-center font-medium">
        {page}
      </span>
      <Button
        variant="outline"
        size="icon"
        aria-label="Крок вперед"
        disabled={!canGoForward}
        onClick={onForward}
      >
        <ArrowRight />
      </Button>
    </nav>
  )
}
