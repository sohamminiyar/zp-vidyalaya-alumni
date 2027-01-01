import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function AlumniCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="h-1 w-full bg-line/60" />
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start gap-3.5">
          <Skeleton className="h-14 w-14 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-1/2" />
          </div>
        </div>
        <div className="space-y-2 border-t border-line/80 pt-3.5">
          <Skeleton className="h-3.5 w-2/3" />
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>
        <div className="flex justify-end border-t border-line/60 pt-3">
          <Skeleton className="h-3.5 w-24" />
        </div>
      </div>
    </Card>
  )
}
