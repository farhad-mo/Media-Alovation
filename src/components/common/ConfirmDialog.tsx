import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ConfirmDialog: React.FC = () => {
  const { confirmDialog, closeConfirm } = useApp();

  if (!confirmDialog?.open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                confirmDialog.danger
                  ? 'bg-[#F8DED5] text-[#C23B32]'
                  : 'bg-[#FBE8D5] text-[#D94F35]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-[#242B36]">{confirmDialog.title}</h3>
          </div>
          <button
            onClick={closeConfirm}
            className="rounded-lg p-1.5 text-[#727780] hover:bg-[#F0EAE2] hover:text-[#242B36]"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#727780]">{confirmDialog.description}</p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={closeConfirm}
            className="rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#727780] transition-colors hover:bg-[#F0EAE2] hover:text-[#242B36]"
          >
            انصراف
          </button>
          <button
            onClick={() => {
              confirmDialog.onConfirm();
              closeConfirm();
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold text-white transition-colors ${
              confirmDialog.danger
                ? 'bg-[#C23B32] hover:bg-[#a93028]'
                : 'bg-[#F26B4F] hover:bg-[#e15a3e]'
            }`}
          >
            {confirmDialog.confirmLabel || 'تأیید و ادامه'}
          </button>
        </div>
      </div>
    </div>
  );
};
