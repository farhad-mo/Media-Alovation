import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, XCircle, ShieldCheck, FileEdit } from 'lucide-react';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'muted' | 'gold';

interface StatusLabelProps {
  label: string;
  tone: Tone;
  icon?: 'check' | 'clock' | 'warn' | 'error' | 'shield' | 'draft';
}

const TONE_STYLES: Record<Tone, string> = {
  success: 'text-[#1F6B48]',
  warning: 'text-[#B45309]',
  danger: 'text-[#C23B32]',
  info: 'text-[#D94F35]',
  muted: 'text-[#727780]',
  gold: 'text-[#9A6B0E]',
};

export const StatusLabel: React.FC<StatusLabelProps> = ({ label, tone, icon }) => {
  const renderIcon = () => {
    const cls = 'h-3.5 w-3.5 shrink-0';
    switch (icon) {
      case 'check':
        return <CheckCircle2 className={cls} />;
      case 'shield':
        return <ShieldCheck className={cls} />;
      case 'clock':
        return <Clock className={cls} />;
      case 'warn':
        return <AlertTriangle className={cls} />;
      case 'error':
        return <XCircle className={cls} />;
      case 'draft':
        return <FileEdit className={cls} />;
      default:
        return null;
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${TONE_STYLES[tone]}`}
    >
      {renderIcon()}
      <span>{label}</span>
    </span>
  );
};

export function getVerificationTone(status: string): { tone: Tone; icon: StatusLabelProps['icon'] } {
  switch (status) {
    case 'verified':
      return { tone: 'success', icon: 'shield' };
    case 'under_review':
      return { tone: 'warning', icon: 'clock' };
    case 'rejected':
    case 'suspended':
      return { tone: 'danger', icon: 'error' };
    default:
      return { tone: 'muted', icon: 'draft' };
  }
}

export function getOrderStatusTone(status: string): { tone: Tone; icon: StatusLabelProps['icon'] } {
  switch (status) {
    case 'Completed':
    case 'Confirmed':
    case 'Approved':
      return { tone: 'success', icon: 'check' };
    case 'In Progress':
    case 'Scheduled':
      return { tone: 'info', icon: 'clock' };
    case 'Awaiting Proof':
    case 'Payment Pending':
    case 'Negotiation':
    case 'Provider Review':
    case 'Quotation Sent':
      return { tone: 'warning', icon: 'warn' };
    case 'Cancelled':
      return { tone: 'danger', icon: 'error' };
    default:
      return { tone: 'muted', icon: 'draft' };
  }
}
