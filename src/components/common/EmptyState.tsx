import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] px-6 py-14 text-center shadow-xs">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E8E2DA] bg-[#F8DED5] text-[#D94F35]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-[#242B36]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#727780]">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-5 rounded-xl bg-[#F26B4F] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#e15a3e]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
