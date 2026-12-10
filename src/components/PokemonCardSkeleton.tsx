import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function PokemonCardSkeleton() {
  return (
    <Card className="h-full gap-4 py-4" data-pokemon-skeleton>
      <Skeleton className="mx-4 aspect-square rounded-lg" />
      <CardHeader className="px-4">
        <Skeleton className="h-4 w-2/3" />
      </CardHeader>
      <CardContent className="space-y-2 px-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/2" />
      </CardContent>
    </Card>
  )
}
