import { useState } from "react"

import { getArtworkUrl, type PokemonDetails } from "@/api/pokemon"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface PokemonCardProps {
  pokemon: PokemonDetails
}

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const imageUrl = getArtworkUrl(pokemon)
  const types = pokemon.types.map((slot) => slot.type.name).join(" / ")

  return (
    <Card className="h-full gap-4 py-4" data-pokemon-card={pokemon.id}>
      <div className="mx-4 aspect-square overflow-hidden rounded-lg bg-muted">
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={pokemon.name}
            loading="lazy"
            className="size-full object-contain"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div
            role="img"
            aria-label={`${pokemon.name}: фото відсутнє`}
            className="size-full"
          />
        )}
      </div>
      <CardHeader className="px-4">
        <CardTitle>{pokemon.name}</CardTitle>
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
