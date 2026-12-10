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

function fetchPokemonDetailsList(
  items: PokemonListItem[],
  signal: AbortSignal
): Promise<PokemonDetails[]> {
  return Promise.all(
    items.map(async (item) => {
      const details = await fetchJson(item.url, signal)
      if (!isPokemonDetails(details)) {
        throw new Error(`Неочікуваний формат даних покемона ${item.name}`)
      }
      return details
    })
  )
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

  const pokemons = await fetchPokemonDetailsList(list.results, signal)

  return { pokemons, hasNext: list.next !== null }
}

/** Пошук починається лише з такої довжини запиту (без пробілів на краях). */
export const MIN_SEARCH_LENGTH = 2

/** Запит для пошуку: без пробілів на краях, у нижньому регістрі. */
export function normalizeSearchQuery(query: string): string {
  return query.trim().toLowerCase()
}

/**
 * Пошук серед усіх покемонів: PokeAPI не шукає за частиною назви,
 * тому завантажуємо список усіх імен і фільтруємо його в браузері.
 * Деталі завантажуються лише для збігів поточної сторінки.
 * `onPageCount` отримує кількість карток цієї сторінки ще до завантаження
 * деталей, щоб показати стільки ж заглушок.
 */
export async function searchPokemonPage(
  query: string,
  page: number,
  signal: AbortSignal,
  onPageCount?: (count: number) => void
): Promise<PokemonPage> {
  const normalized = normalizeSearchQuery(query)
  const list = await fetchJson(`${API_BASE_URL}/pokemon?limit=100000`, signal)
  if (!isPokemonListResponse(list)) {
    throw new Error("Неочікуваний формат списку покемонів")
  }

  const matches = list.results.filter((item) => item.name.includes(normalized))
  const offset = (page - 1) * PAGE_SIZE
  const pageItems = matches.slice(offset, offset + PAGE_SIZE)
  onPageCount?.(pageItems.length)
  const pokemons = await fetchPokemonDetailsList(pageItems, signal)

  return { pokemons, hasNext: matches.length > offset + PAGE_SIZE }
}

export function getArtworkUrl(pokemon: PokemonDetails): string | null {
  return pokemon.sprites.other?.["official-artwork"]?.front_default ?? null
}
