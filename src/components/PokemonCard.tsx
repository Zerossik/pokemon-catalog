import { type PokemonDetails } from "@/api/pokemon"
import { PokemonArtwork } from "@/components/PokemonArtwork"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface PokemonCardProps {
  pokemon: PokemonDetails
  onSelect: (pokemon: PokemonDetails) => void
}

export function PokemonCard({ pokemon, onSelect }: PokemonCardProps) {
  const types = pokemon.types.map((slot) => slot.type.name).join(" / ")

  return (
    // Картка клікабельна вся: псевдоелемент кнопки з іменем (after:inset-0)
    // накриває всю картку. Так у <button> лише текст, а його доступна
    // назва — ім'я покемона.
    <Card
      className="relative h-full cursor-pointer gap-4 py-4 transition duration-150 hover:scale-[1.03] hover:shadow-lg has-[button:focus-visible]:scale-[1.03] has-[button:focus-visible]:shadow-lg has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-ring/50 motion-reduce:transition-none"
      data-pokemon-card={pokemon.id}
    >
      <PokemonArtwork pokemon={pokemon} className="mx-4" />
      <CardHeader className="px-4">
        <CardTitle>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onSelect(pokemon)}
            className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl"
          >
            {pokemon.name}
          </button>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Типи</dt>
          <dd>{types}</dd>
          <dt className="text-muted-foreground">Зріст</dt>
          <dd>{pokemon.height / 10} м</dd>
          <dt className="text-muted-foreground">Вага</dt>
          <dd>{pokemon.weight / 10} кг</dd>
        </dl>
      </CardContent>
    </Card>
  )
}
