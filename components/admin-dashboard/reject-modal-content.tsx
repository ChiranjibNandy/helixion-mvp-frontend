'use client';

import { t } from "@/lib/i18n";

interface Props {
    name: string;
    email: string;
}

export function RejectModalContent({
    name,
    email,
}: Props) {
    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-xl bg-muted/50 border border-borderCard px-4 py-3">
                <p className="text-sm font-medium text-foreground">{name}</p>
                <p className="text-xs text-textSidebarMuted mt-0.5">{email}</p>
            </div>
            <p className="text-sm text-textSecondary">{t("admin.rejectUser.warning")}</p>
        </div>
    );
}