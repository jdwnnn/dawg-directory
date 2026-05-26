import { cn } from '../../lib/utils'

interface SkeletonProps {
  className?: string
  variant?: 'text' | 'circle' | 'rect'
}

export default function Skeleton({ className, variant = 'rect' }: SkeletonProps) {
  return (
    <div
      className={cn(
        'shimmer bg-obsidian-700/60',
        variant === 'circle' && 'rounded-full',
        variant === 'text' && 'rounded-md h-4',
        variant === 'rect' && 'rounded-xl',
        className
      )}
    />
  )
}

export function StaffCardSkeleton() {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-start gap-3">
        <Skeleton variant="circle" className="w-10 h-10 flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" className="w-3/4" />
          <Skeleton variant="text" className="w-1/2 h-3" />
        </div>
      </div>
      <Skeleton variant="text" className="w-full h-3" />
      <Skeleton variant="text" className="w-4/5 h-3" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
    </div>
  )
}

export function DepartmentCardSkeleton() {
  return (
    <div className="card p-6 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="w-9 h-9 rounded-lg" />
        <Skeleton variant="text" className="w-2/3" />
      </div>
      <Skeleton variant="text" className="w-full h-3" />
      <Skeleton variant="text" className="w-5/6 h-3" />
      <Skeleton variant="text" className="w-1/3 h-3 mt-2" />
    </div>
  )
}

export function SearchResultSkeleton() {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-obsidian-800/40">
      <Skeleton variant="circle" className="w-8 h-8 flex-shrink-0 mt-0.5" />
      <div className="flex-1 space-y-1.5">
        <Skeleton variant="text" className="w-1/2 h-3.5" />
        <Skeleton variant="text" className="w-3/4 h-3" />
      </div>
    </div>
  )
}
