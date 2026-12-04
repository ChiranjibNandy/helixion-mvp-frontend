'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ChevronLeft } from 'lucide-react';
import { t } from '@/lib/i18n';
import { providerService, EnrollmentCancellationReason } from '@/services/provider.service';
import CancelProgramModal from '@/components/dashboard/provider/CancelProgramModal';
import ProgramSummaryHeader from './ProgramSummaryHeader';
import StatusBanner from './StatusBanner';
import TabBar, { TabKey } from './TabBar';
import EnrollmentsTable from './EnrollmentsTable';
import ProgramDetailsPanel from './ProgramDetailsPanel';
import DocumentsPanel from './DocumentsPanel';
import { exportEnrollmentsToCsv } from './exportCsv';
import { useManagedEnrollments } from './useManagedEnrollments';
import { countActiveEnrollments, countByDisplayStatus } from './utils';

interface ManageEnrollmentsViewProps {
  programId: string;
  onBack: () => void;
}

/**
 * The enrolment-management view for a single program. This replaces the
 * programs list in place (via ManageEnrollmentsView in programs/list/page.tsx)
 * rather than being its own route — the standalone /dashboard/manage-enrollments/[id]
 * route wraps this same component for direct/bookmarked links.
 */
export default function ManageEnrollmentsView({ programId, onBack }: ManageEnrollmentsViewProps) {
  const { program, enrollments, loading, reload } = useManagedEnrollments(programId);
  const [cancelProgramOpen, setCancelProgramOpen] = useState(false);
  const [tab, setTab] = useState<TabKey>('enrolments');

  const activeCount = countActiveEnrollments(enrollments);
  const { pending: pendingCount, confirmed: confirmedCount, cancelled: cancelledCount } = countByDisplayStatus(enrollments);
  const belowMinimum = program?.minParticipants != null && activeCount < program.minParticipants;
  const overEnrolled = program?.maxParticipants != null && activeCount > program.maxParticipants;
  const isCancelled = program?.status === 'cancelled';

  const handleConfirmOne = async (enrollmentId: string) => {
    await providerService.confirmEnrollment(programId, enrollmentId);
    toast.success(t('manageEnrolments.toastConfirmed'));
    await reload();
  };

  const handleCancelOne = async (enrollmentId: string, reason: EnrollmentCancellationReason, notes?: string) => {
    await providerService.cancelEnrollment(programId, enrollmentId, reason, notes);
    toast.success(t('manageEnrolments.toastCancelled'));
    await reload();
  };

  const handleConfirmBulk = async (enrollmentIds: string[]) => {
    const result = await providerService.confirmEnrollmentsBulk(programId, enrollmentIds);
    toast.success(t('manageEnrolments.toastConfirmedBulk', { confirmed: result.confirmedCount, requested: result.requestedCount }));
    await reload();
  };

  const handleCancelBulk = async (enrollmentIds: string[], reason: EnrollmentCancellationReason, notes?: string) => {
    const result = await providerService.cancelEnrollmentsBulk(programId, enrollmentIds, reason, notes);
    toast.success(t('manageEnrolments.toastCancelledBulk', { cancelled: result.cancelledCount, requested: result.requestedCount }));
    await reload();
  };

  const backButton = (
    <button onClick={onBack} className="inline-flex items-center gap-1 text-sm text-primary hover:underline w-fit">
      <ChevronLeft size={14} /> {t('manageEnrolments.backToPrograms')}
    </button>
  );

  if (loading) {
    return <div className="p-6 text-sm text-textSidebarMuted">{t('manageEnrolments.loading')}</div>;
  }

  if (!program) {
    return (
      <div className="flex flex-col gap-4 p-6">
        {backButton}
        <p className="text-sm text-textSidebarMuted">{t('manageEnrolments.programNotFound')}</p>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'enrolments', label: `Enrolments (${enrollments.length})` },
    { key: 'details', label: 'Program Details' },
    { key: 'documents', label: 'Documents' },
  ];

  return (
    <div className="flex flex-col gap-5">
      {backButton}

      <div className="rounded-xl bg-bgCard border border-borderCard shadow-sm p-6 flex flex-col gap-4">
        <ProgramSummaryHeader
          program={program}
          enrolledCount={activeCount}
          pendingCount={pendingCount}
          confirmedCount={confirmedCount}
          cancelledCount={cancelledCount}
          isCancelled={isCancelled}
          onCancelProgram={() => setCancelProgramOpen(true)}
        />

        <StatusBanner
          isCancelled={isCancelled}
          belowMinimum={belowMinimum}
          overEnrolled={overEnrolled}
          activeCount={activeCount}
          minParticipants={program.minParticipants}
          maxParticipants={program.maxParticipants}
        />

        <TabBar
          tabs={tabs}
          activeTab={tab}
          onTabChange={setTab}
          onExport={() => exportEnrollmentsToCsv(program.title, enrollments)}
        />

        {tab === 'enrolments' && (
          <EnrollmentsTable
            enrollments={enrollments}
            actionsDisabled={isCancelled}
            onConfirmOne={handleConfirmOne}
            onCancelOne={handleCancelOne}
            onConfirmBulk={handleConfirmBulk}
            onCancelBulk={handleCancelBulk}
          />
        )}
        {tab === 'details' && <ProgramDetailsPanel program={program} isCancelled={isCancelled} />}
        {tab === 'documents' && <DocumentsPanel program={program} />}
      </div>

      <CancelProgramModal
        isOpen={cancelProgramOpen}
        onClose={() => setCancelProgramOpen(false)}
        programId={programId}
        programTitle={program.title}
        activeEnrollmentCount={activeCount}
        minParticipants={program.minParticipants}
        maxParticipants={program.maxParticipants}
        onCancelled={reload}
        onViewDetails={() => setTab('details')}
      />
    </div>
  );
}
