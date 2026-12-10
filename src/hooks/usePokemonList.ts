import { useEffect, useState } from "react"
import { toast } from "sonner"

import { fetchPokemonPage, type PokemonDetails } from "@/api/pokemon"

export function usePokemonList(page: number) {
  const [pokemons, setPokemons] = useState<PokemonDetails[]>([])
  const [hasNext, setHasNext] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [loadedPage, setLoadedPage] = useState(page)

  // Сторінка змінилася: одразу очищуємо стейт під час рендера,
  // щоб старі картки не показувалися ні на мить.
  if (page !== loadedPage) {
    setLoadedPage(page)
    setPokemons([])
    setHasNext(false)
    setLoading(true)
    setError(null)
  }

  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonPage(page, controller.signal)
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
  }, [page])

  return { pokemons, hasNext, loading, error }
}
