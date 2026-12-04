import { t } from '@/lib/i18n';

interface StatusBannerProps {
  isCancelled: boolean;
  belowMinimum: boolean;
  overEnrolled: boolean;
  activeCount: number;
  minParticipants?: number;
  maxParticipants?: number;
}

export default function StatusBanner({
  isCancelled,
  belowMinimum,
  overEnrolled,
  activeCount,
  minParticipants,
  maxParticipants,
}: StatusBannerProps) {
  if (isCancelled) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-400">
        {t('manageEnrolments.statusBanner.cancelled')}
      </div>
    );
  }

  if (belowMinimum) {
    return (
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-400">
        {t('manageEnrolments.statusBanner.belowMinimum', {
          count: activeCount,
          plural: activeCount === 1 ? '' : 's',
          min: minParticipants ?? '-',
        })}
      </div>
    );
  }

  if (overEnrolled) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-400">
        {t('manageEnrolments.statusBanner.overEnrolled', { count: activeCount, max: maxParticipants ?? '-' })}
      </div>
    );
  }

  return null;
}
