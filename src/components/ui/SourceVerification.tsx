import { CheckCircle2, AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react'
import type { SourceMetadata } from '../../types'
import { cn } from '../../lib/utils'

interface SourceVerificationProps {
  source: SourceMetadata
  compact?: boolean
  className?: string
}

const statusLabels = {
  verified: 'Verified',
  needs_review: 'Needs review',
  archived: 'Archived',
} as const

export default function SourceVerification({ source, compact = false, className }: SourceVerificationProps) {
  const confidence = source.confidence_level ?? 'medium'
  const status = source.verification_status ?? 'needs_review'
  const verifiedDate = source.last_verified_at
    ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(source.last_verified_at))
    : 'Not yet verified'

  return (
    <div className={cn('card p-4 space-y-3', className)}>
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0',
            status === 'verified'
              ? 'bg-emerald-950/30 border-emerald-800/30'
              : 'bg-amber-950/30 border-amber-800/30'
          )}
        >
          {status === 'verified' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-cream-200">Verified source</p>
          <p className="text-sm text-cream-400/70 truncate">
            {source.source_name ?? 'Official Louisiana Tech source'}
          </p>
        </div>
      </div>

      <div className={cn('grid gap-2 text-xs', compact ? 'grid-cols-1' : 'grid-cols-2')}>
        <div>
          <p className="text-cream-500/45">Status</p>
          <p className="text-cream-300">{statusLabels[status]}</p>
        </div>
        <div>
          <p className="text-cream-500/45">Last verified</p>
          <p className="text-cream-300">{verifiedDate}</p>
        </div>
        <div>
          <p className="text-cream-500/45">Confidence</p>
          <p className="text-cream-300 capitalize">{confidence}</p>
        </div>
        {source.import_batch?.label && (
          <div>
            <p className="text-cream-500/45">Imported during</p>
            <p className="text-cream-300 truncate">{source.import_batch.label}</p>
          </div>
        )}
      </div>

      {source.source_url && (
        <a
          href={source.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-navy-300 hover:text-navy-200 transition-colors"
        >
          View official source
          <ExternalLink className="w-3 h-3" />
        </a>
      )}

      {!compact && (
        <div className="flex items-center gap-2 border-t border-white/6 pt-3 text-2xs text-cream-500/45">
          <RefreshCw className="w-3 h-3" />
          DawgDirectory never invents missing contact details.
        </div>
      )}
    </div>
  )
}
