const API_BASE_URL = "https://pokeapi.co/api/v2"

export const PAGE_SIZE = 20

export interface PokemonTypeSlot {
  type: { name: string }
}

/**
 * Повний об'єкт відповіді `/pokemon/{id}`.
 * Типізовані лише поля, які використовує картка. Решта полів відповіді
 * теж лежить в об'єкті; їх типізують у задачі про детальну інформацію.
 */
export interface PokemonDetails {
  id: number
  name: string
  height: number
  weight: number
  types: PokemonTypeSlot[]
  sprites: {
    other?: {
      "official-artwork"?: {
        front_default: string | null
      }
    }
  }
}

interface PokemonListItem {
  name: string
  url: string
}

interface PokemonListResponse {
  next: string | null
  results: PokemonListItem[]
}

export interface PokemonPage {
  pokemons: PokemonDetails[]
  hasNext: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isPokemonListResponse(value: unknown): value is PokemonListResponse {
  return (
    isRecord(value) &&
    (value.next === null || typeof value.next === "string") &&
    Array.isArray(value.results) &&
    value.results.every(
      (item) =>
        isRecord(item) &&
        typeof item.name === "string" &&
        typeof item.url === "string"
    )
  )
}

function isPokemonDetails(value: unknown): value is PokemonDetails {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    typeof value.height === "number" &&
    typeof value.weight === "number" &&
    isRecord(value.sprites) &&
    Array.isArray(value.types) &&
    value.types.every(
      (slot) =>
        isRecord(slot) &&
        isRecord(slot.type) &&
        typeof slot.type.name === "string"
    )
  )
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Сервер повернув помилку ${response.status} для ${url}`)
  }
  return response.json()
}

export async function fetchPokemonPage(
  page: number,
  signal: AbortSignal
): Promise<PokemonPage> {
  const offset = (page - 1) * PAGE_SIZE
  const list = await fetchJson(
    `${API_BASE_URL}/pokemon?limit=${PAGE_SIZE}&offset=${offset}`,
    signal
  )
  if (!isPokemonListResponse(list)) {
    throw new Error("Неочікуваний формат списку покемонів")
  }

  const pokemons = await Promise.all(
    list.results.map(async (item) => {
      const details = await fetchJson(item.url, signal)
      if (!isPokemonDetails(details)) {
        throw new Error(`Неочікуваний формат даних покемона ${item.name}`)
      }
      return details
    })
  )

  return { pokemons, hasNext: list.next !== null }
}

export function getArtworkUrl(pokemon: PokemonDetails): string | null {
  return pokemon.sprites.other?.["official-artwork"]?.front_default ?? null
}
