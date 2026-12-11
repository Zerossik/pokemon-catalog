const API_BASE_URL = "https://pokeapi.co/api/v2"

export const PAGE_SIZE = 20

export interface PokemonTypeSlot {
  type: { name: string }
}

export interface PokemonAbilitySlot {
  ability: { name: string }
  is_hidden: boolean
  slot: number
}

export interface PokemonStat {
  base_stat: number
  stat: { name: string }
}

/**
 * Повний об'єкт відповіді `/pokemon/{id}`.
 * Типізовані лише поля, які використовують картка і модальне вікно.
 * Решта полів відповіді теж лежить в об'єкті без типів.
 */
export interface PokemonDetails {
  id: number
  name: string
  height: number
  weight: number
  base_experience: number | null
  types: PokemonTypeSlot[]
  abilities: PokemonAbilitySlot[]
  stats: PokemonStat[]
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

/** Поля модального вікна, які перевіряються м'яко в `toPokemonDetails`. */
type ModalFields = "base_experience" | "abilities" | "stats"

/** Відповідь `/pokemon/{id}`, у якій перевірені лише поля картки. */
type PokemonDetailsResponse = Omit<PokemonDetails, ModalFields> &
  Record<string, unknown>

/** Перевіряє лише поля картки: без них сторінку показати не можна. */
function isPokemonDetailsResponse(
  value: unknown
): value is PokemonDetailsResponse {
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

function isAbilitySlot(value: unknown): value is PokemonAbilitySlot {
  return (
    isRecord(value) &&
    isRecord(value.ability) &&
    typeof value.ability.name === "string" &&
    typeof value.is_hidden === "boolean" &&
    typeof value.slot === "number"
  )
}

function isStat(value: unknown): value is PokemonStat {
  return (
    isRecord(value) &&
    typeof value.base_stat === "number" &&
    isRecord(value.stat) &&
    typeof value.stat.name === "string"
  )
}

/**
 * Поля модального вікна перевіряються м'яко: неправильні записи
 * відкидаються, а вікно не показує рядки без даних. Через них сторінка
 * не падає.
 */
function toPokemonDetails(response: PokemonDetailsResponse): PokemonDetails {
  return {
    ...response,
    base_experience:
      typeof response.base_experience === "number"
        ? response.base_experience
        : null,
    abilities: Array.isArray(response.abilities)
      ? response.abilities.filter(isAbilitySlot)
      : [],
    stats: Array.isArray(response.stats) ? response.stats.filter(isStat) : [],
  }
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
      if (!isPokemonDetailsResponse(details)) {
        throw new Error(`Неочікуваний формат даних покемона ${item.name}`)
      }
      return toPokemonDetails(details)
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
