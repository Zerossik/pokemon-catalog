import { useState } from "react"

import { PAGE_SIZE } from "@/api/pokemon"
import { Pagination } from "@/components/Pagination"
import { PokemonCard } from "@/components/PokemonCard"
import { PokemonCardSkeleton } from "@/components/PokemonCardSkeleton"
import { Toaster } from "@/components/ui/sonner"
import { usePokemonList } from "@/hooks/usePokemonList"

function App() {
  const [page, setPage] = useState(1)
  const { pokemons, hasNext, loading, error } = usePokemonList(page)

  const goToPage = (nextPage: number) => {
    setPage(nextPage)
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <h1 className="text-3xl font-bold">Каталог покемонів</h1>

        <ul
          aria-busy={loading}
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
        >
          {loading
            ? Array.from({ length: PAGE_SIZE }, (_, index) => (
                <li key={index}>
                  <PokemonCardSkeleton />
                </li>
              ))
            : pokemons.map((pokemon) => (
                <li key={pokemon.id}>
                  <PokemonCard pokemon={pokemon} />
                </li>
              ))}
        </ul>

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
      <Toaster />
    </>
  )
}

export default App
