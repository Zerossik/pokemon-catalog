import { RotateCw } from "lucide-react"
import { useState } from "react"

import {
  MIN_SEARCH_LENGTH,
  normalizeSearchQuery,
  type PokemonDetails,
} from "@/api/pokemon"
import { Pagination } from "@/components/Pagination"
import { PokemonCard } from "@/components/PokemonCard"
import { PokemonCardSkeleton } from "@/components/PokemonCardSkeleton"
import { PokemonDetailsDialog } from "@/components/PokemonDetailsDialog"
import { ThemeToggle } from "@/components/ThemeToggle"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Toaster } from "@/components/ui/sonner"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { usePokemonList } from "@/hooks/usePokemonList"

const SEARCH_DELAY_MS = 300

function App() {
  const [page, setPage] = useState(1)
  const [searchText, setSearchText] = useState("")
  const debouncedSearchText = useDebouncedValue(searchText, SEARCH_DELAY_MS)
  // Покемон, відкритий у модальному вікні; дані беруться зі стейту сторінки.
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonDetails | null>(
    null
  )

  // Запит коротший за MIN_SEARCH_LENGTH вважається порожнім: показуємо каталог.
  const normalizedQuery = normalizeSearchQuery(debouncedSearchText)
  const activeQuery =
    normalizedQuery.length >= MIN_SEARCH_LENGTH ? normalizedQuery : ""

  // Активний запит змінився: результати показуємо з першої сторінки.
  const [prevQuery, setPrevQuery] = useState(activeQuery)
  if (activeQuery !== prevQuery) {
    setPrevQuery(activeQuery)
    setPage(1)
  }

  const { pokemons, hasNext, loading, error, skeletonCount, retry } =
    usePokemonList(page, activeQuery)

  const goToPage = (nextPage: number) => {
    setPage(nextPage)
    window.scrollTo({ top: 0 })
  }

  const nothingFound =
    activeQuery !== "" && !loading && error === null && pokemons.length === 0

  return (
    <>
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h1 className="text-3xl font-bold">Каталог покемонів</h1>
          <div className="flex items-center gap-2">
            <Input
              type="search"
              placeholder="Пошук за назвою"
              aria-label="Пошук покемона за назвою"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              className="flex-1 md:w-80 md:flex-none"
            />
            <ThemeToggle />
          </div>
        </header>

        {error !== null ? (
          <div className="flex flex-col items-center gap-4 py-12 text-center">
            <p className="text-muted-foreground">
              Не вдалося завантажити покемонів.
            </p>
            <Button variant="outline" onClick={retry}>
              <RotateCw />
              Повторити
            </Button>
          </div>
        ) : nothingFound ? (
          <p role="status" className="py-12 text-center text-muted-foreground">
            За запитом «{debouncedSearchText.trim()}» покемонів не знайдено.
          </p>
        ) : (
          <ul
            aria-busy={loading}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          >
            {loading
              ? Array.from({ length: skeletonCount }, (_, index) => (
                  <li key={index}>
                    <PokemonCardSkeleton />
                  </li>
                ))
              : pokemons.map((pokemon) => (
                  <li key={pokemon.id}>
                    <PokemonCard
                      pokemon={pokemon}
                      onSelect={setSelectedPokemon}
                    />
                  </li>
                ))}
          </ul>
        )}

        {/* Після помилки пагінація лишається, щоб можна було повернутися назад. */}
        {(pokemons.length > 0 || error !== null) && (
          <Pagination
            page={page}
            canGoBack={page > 1}
            canGoForward={hasNext}
            onBack={() => goToPage(page - 1)}
            onForward={() => goToPage(page + 1)}
          />
        )}
      </main>
      <PokemonDetailsDialog
        pokemon={selectedPokemon}
        onClose={() => setSelectedPokemon(null)}
      />
      <Toaster />
    </>
  )
}

export default App
