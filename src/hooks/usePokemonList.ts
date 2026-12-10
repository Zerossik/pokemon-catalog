import { useEffect, useState } from "react"
import { toast } from "sonner"

import {
  fetchPokemonPage,
  PAGE_SIZE,
  searchPokemonPage,
  type PokemonDetails,
} from "@/api/pokemon"

/**
 * `query` — активний пошуковий запит: порожній рядок означає звичайний
 * каталог, інакше йде пошук серед усіх покемонів.
 */
export function usePokemonList(page: number, query: string) {
  const [pokemons, setPokemons] = useState<PokemonDetails[]>([])
  const [hasNext, setHasNext] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  // Скільки карток буде на сторінці пошуку; null — ще невідомо.
  const [expectedCount, setExpectedCount] = useState<number | null>(null)
  // Збільшується кнопкою «Повторити», щоб запустити запит ще раз.
  const [attempt, setAttempt] = useState(0)
  const [loadedPage, setLoadedPage] = useState(page)
  const [loadedQuery, setLoadedQuery] = useState(query)

  const resetState = () => {
    setPokemons([])
    setHasNext(false)
    setLoading(true)
    setError(null)
    setExpectedCount(null)
  }

  // Сторінка або запит змінилися: одразу очищуємо стейт під час рендера,
  // щоб старі картки не показувалися ні на мить.
  if (page !== loadedPage || query !== loadedQuery) {
    setLoadedPage(page)
    setLoadedQuery(query)
    resetState()
  }

  const retry = () => {
    resetState()
    setAttempt((value) => value + 1)
  }

  useEffect(() => {
    const controller = new AbortController()

    const request =
      query === ""
        ? fetchPokemonPage(page, controller.signal)
        : searchPokemonPage(query, page, controller.signal, (count) => {
            if (!controller.signal.aborted) setExpectedCount(count)
          })

    request
      .then((result) => {
        if (controller.signal.aborted) return
        setPokemons(result.pokemons)
        setHasNext(result.hasNext)
        setLoading(false)
      })
      .catch((reason: unknown) => {
        // Скасування через AbortController — не помилка.
        if (controller.signal.aborted) return
        const err = reason instanceof Error ? reason : new Error(String(reason))
        setError(err)
        setLoading(false)
        toast.error("Не вдалося завантажити покемонів", {
          description: err.message,
        })
      })

    return () => controller.abort()
  }, [page, query, attempt])

  // Поки кількість невідома (каталог або ще йде запит списку), заглушок 20.
  const skeletonCount = expectedCount ?? PAGE_SIZE

  return { pokemons, hasNext, loading, error, skeletonCount, retry }
}
