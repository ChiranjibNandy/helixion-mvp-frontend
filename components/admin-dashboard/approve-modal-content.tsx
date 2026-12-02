'use client';

import { Role } from '@/types/role';
import { ROLES } from '@/constants/role';
import { t } from '@/lib/i18n';

interface Props {
   name: string;
   email: string;
   role: Role | '';
   onRoleChange: (role: Role) => void;
}

export function ApproveModalContent({
   name,
   email,
   role,
   onRoleChange,
}: Props) {
   return (
      <div className="flex flex-col gap-4">
         <div className="rounded-xl bg-muted/50 border border-borderCard px-4 py-3">
            <p className="text-sm font-medium text-foreground">{name}</p>
            <p className="text-xs text-textSidebarMuted mt-0.5">{email}</p>
         </div>

         <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">
               {t('admin.approveUser.assignRole')}
            </label>

            <select
               aria-label="role"
               value={role}
               onChange={(e) => onRoleChange(e.target.value as Role)}
               className="w-full rounded-xl bg-surface border border-input text-foreground text-sm px-4 py-2.5 outline-none cursor-pointer appearance-none focus-visible:ring-2 focus-visible:ring-ring"
            >
               <option value="" disabled hidden>
                  {t('admin.approveUser.selectRole')}
               </option>

               {ROLES.map((r) => (
                  <option
                     key={r}
                     value={r}
                     className="bg-surface text-foreground"
                  >
                     {r}
                  </option>
               ))}
            </select>

            <p className="text-xs text-textSidebarMuted">
               {t('admin.approveUser.roleHelp')}
            </p>
         </div>
      </div>
   );
}