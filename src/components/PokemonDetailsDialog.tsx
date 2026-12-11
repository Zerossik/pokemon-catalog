import { X } from "lucide-react"

import { type PokemonDetails } from "@/api/pokemon"
import { PokemonArtwork } from "@/components/PokemonArtwork"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

/** Максимальне базове значення характеристики в іграх; 100 % смуги. */
const MAX_STAT_VALUE = 255

const STAT_LABELS = [
  ["hp", "Здоров'я"],
  ["attack", "Атака"],
  ["defense", "Захист"],
  ["special-attack", "Спец. атака"],
  ["special-defense", "Спец. захист"],
  ["speed", "Швидкість"],
] as const

interface PokemonDetailsDialogProps {
  /** Покемон зі стейту сторінки; `null` — вікно закрите. */
  pokemon: PokemonDetails | null
  onClose: () => void
}

export function PokemonDetailsDialog({
  pokemon,
  onClose,
}: PokemonDetailsDialogProps) {
  return (
    <Dialog
      open={pokemon !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      {pokemon && (
        <DialogContent
          showCloseButton={false}
          className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl"
        >
          <DialogHeader className="px-10 sm:pl-0">
            <DialogTitle className="text-2xl">{pokemon.name}</DialogTitle>
            <DialogDescription className="sr-only">
              Детальна інформація про покемона
            </DialogDescription>
          </DialogHeader>
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Закрити"
              className="absolute top-3 right-3"
            >
              <X />
            </Button>
          </DialogClose>
          <PokemonDetailsBody pokemon={pokemon} />
        </DialogContent>
      )}
    </Dialog>
  )
}

function PokemonDetailsBody({ pokemon }: { pokemon: PokemonDetails }) {
  const types = pokemon.types.map((slot) => slot.type.name).join(" / ")
  const abilities = [...pokemon.abilities]
    .sort((a, b) => a.slot - b.slot)
    .map((slot) =>
      slot.is_hidden ? `${slot.ability.name} (прихована)` : slot.ability.name
    )
    .join(", ")

  // Показуємо лише характеристики, які є у відповіді.
  const stats = STAT_LABELS.flatMap(([name, label]) => {
    const stat = pokemon.stats.find((item) => item.stat.name === name)
    return stat ? [{ name, label, value: stat.base_stat }] : []
  })
  const statsTotal = stats.reduce((sum, stat) => sum + stat.value, 0)

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <PokemonArtwork
          key={pokemon.id}
          pokemon={pokemon}
          showPlaceholderText
        />
        <dl className="grid h-fit grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {types !== "" && (
            <>
              <dt className="text-muted-foreground">Типи</dt>
              <dd>{types}</dd>
            </>
          )}
          <dt className="text-muted-foreground">Зріст</dt>
          <dd>{pokemon.height / 10} м</dd>
          <dt className="text-muted-foreground">Вага</dt>
          <dd>{pokemon.weight / 10} кг</dd>
          {pokemon.base_experience !== null && (
            <>
              <dt className="text-muted-foreground">Базовий досвід</dt>
              <dd>{pokemon.base_experience}</dd>
            </>
          )}
          {abilities !== "" && (
            <>
              <dt className="text-muted-foreground">Здібності</dt>
              <dd>{abilities}</dd>
            </>
          )}
        </dl>
      </div>

      {stats.length > 0 && (
        <section className="grid gap-3">
          <h3 className="font-semibold">Характеристики</h3>
          <dl className="grid gap-2 text-sm">
            {stats.map((stat) => (
              <div
                key={stat.name}
                data-stat={stat.name}
                className="flex items-center gap-3"
              >
                <dt className="w-40 shrink-0 text-muted-foreground">
                  {stat.label}
                </dt>
                <dd className="flex flex-1 items-center gap-3">
                  <span className="w-8 text-right tabular-nums">
                    {stat.value}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
                  >
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{
                        width: `${Math.min(stat.value / MAX_STAT_VALUE, 1) * 100}%`,
                      }}
                    />
                  </span>
                </dd>
              </div>
            ))}
            <div className="flex items-center gap-3 border-t pt-2 font-semibold">
              <dt className="w-40 shrink-0">Сума характеристик</dt>
              <dd className="w-8 text-right tabular-nums">{statsTotal}</dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  )
}
