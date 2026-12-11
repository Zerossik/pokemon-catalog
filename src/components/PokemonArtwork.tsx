import { useState } from "react"

import { getArtworkUrl, type PokemonDetails } from "@/api/pokemon"
import { cn } from "@/lib/utils"

interface PokemonArtworkProps {
  pokemon: PokemonDetails
  className?: string
  /** Показати в заглушці текст «Фото відсутнє». */
  showPlaceholderText?: boolean
}

/** Фото покемона або сіра заглушка, якщо URL немає чи картинка не завантажилася. */
export function PokemonArtwork({
  pokemon,
  className,
  showPlaceholderText = false,
}: PokemonArtworkProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const imageUrl = getArtworkUrl(pokemon)

  return (
    <div
      className={cn(
        "aspect-square overflow-hidden rounded-lg bg-muted",
        className
      )}
    >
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
          className="flex size-full items-center justify-center text-sm text-muted-foreground"
        >
          {showPlaceholderText && "Фото відсутнє"}
        </div>
      )}
    </div>
  )
}
