import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-5 left-5 z-[100] flex max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1F6B48]" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="h-5 w-5 shrink-0 text-[#C23B32]" />
          ) : toast.type === 'warning' ? (
            <AlertTriangle className="h-5 w-5 shrink-0 text-[#FF963F]" />
          ) : (
            <Info className="h-5 w-5 shrink-0 text-[#F26B4F]" />
          );

        return (
          <div
            key={toast.id}
            className="flex items-start gap-3 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] px-4 py-3 text-right shadow-xl transition-all"
          >
            {icon}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#242B36]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#727780]">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-[#727780] transition-colors hover:bg-[#F0EAE2] hover:text-[#242B36]"
              aria-label="بستن اعلان"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
