import React, { useState } from 'react';
import { Send, Plus, MessageSquare, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatJalaliDateTime, formatNumberFa } from '../../utils/formatters';
import { MessageThread } from '../../types';

export const MessagesPage: React.FC = () => {
  const { threads, marketConfig, sendMessageToThread, createThread, markThreadRead, showToast } = useApp();
  const [folder, setFolder] = useState<'all' | 'inbox' | 'sent' | 'orders'>('all');
  const [activeId, setActiveId] = useState(threads[0]?.id || '');
  const [replyText, setReplyText] = useState('');
  const [newModal, setNewModal] = useState(false);
  const [newForm, setNewForm] = useState({
    subject: '',
    participantName: '',
    participantOrg: '',
    participantType: 'ارائه‌دهنده رسانه' as MessageThread['participantType'],
    orderCode: '',
    initialBody: '',
  });

  const filtered = threads.filter((t) => (folder === 'all' ? true : t.folder === folder));
  const activeThread = threads.find((t) => t.id === activeId) || filtered[0] || null;

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    sendMessageToThread(activeThread.id, replyText.trim());
    setReplyText('');
  };

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.subject.trim() || !newForm.participantName.trim() || !newForm.initialBody.trim()) {
      showToast('error', 'موضوع، نام مخاطب و متن پیام الزامی هستند');
      return;
    }
    const created = createThread(newForm);
    setActiveId(created.id);
    setNewModal(false);
    setNewForm({
      subject: '',
      participantName: '',
      participantOrg: '',
      participantType: 'ارائه‌دهنده رسانه',
      orderCode: '',
      initialBody: '',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">مرکز پیام‌ها و مذاکرات تجاری</h2>
          <p className="mt-1 text-xs text-[#727780]">
            مکاتبات مستقیم میان تبلیغ‌دهندگان، ارائه‌دهندگان رسانه‌های هوانوردی ایران و تیم عملیات ALOVATION
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewModal(true)}
          className="brand-gradient inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>گفتگوی جدید</span>
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { key: 'all', label: 'همه مکاتبات' },
          { key: 'inbox', label: 'صندوق ورودی' },
          { key: 'orders', label: 'مکاتبات سفارش‌ها' },
          { key: 'sent', label: 'ارسالی‌ها' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFolder(f.key as typeof folder)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              folder === f.key
                ? 'bg-[#242B36] font-bold text-white'
                : 'border border-[#E8E2DA] bg-[#FFFFFF] text-[#727780] hover:text-[#242B36]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-3 shadow-xs lg:col-span-5">
          <div className="space-y-2">
            {filtered.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveId(t.id);
                  markThreadRead(t.id);
                }}
                className={`w-full rounded-xl p-3.5 text-right transition-colors ${
                  activeThread?.id === t.id
                    ? 'border border-[#F26B4F]/35 bg-[#FBE8D5]/60'
                    : 'hover:bg-[#F7F4EE]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-[#F26B4F]">{t.participantType}</span>
                  <span className="font-mono-tabular text-[#727780]">
                    {formatJalaliDateTime(t.lastUpdated, marketConfig)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-sm font-bold text-[#242B36]">{t.subject}</p>
                <div className="mt-1 flex items-center justify-between text-xs text-[#727780]">
                  <span>
                    {t.participantName} · {t.participantOrg}
                  </span>
                  {t.unreadCount > 0 && (
                    <span className="font-mono-tabular font-extrabold text-[#C23F2A]">
                      {formatNumberFa(t.unreadCount)} جدید
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex min-h-[440px] flex-col rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs lg:col-span-7">
          {activeThread ? (
            <>
              <div className="rounded-t-2xl border-b border-[#E8E2DA] bg-[#F7F4EE]/60 p-4">
                <h3 className="text-sm font-extrabold text-[#242B36]">{activeThread.subject}</h3>
                <p className="mt-0.5 text-xs text-[#727780]">
                  {activeThread.participantName} ({activeThread.participantOrg})
                  {activeThread.orderCode ? ` · سفارش ${activeThread.orderCode}` : ''}
                </p>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {activeThread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] rounded-2xl border p-3.5 text-xs ${
                      m.isOwn
                        ? 'mr-auto border-[#F26B4F]/25 bg-[#FBE8D5]/70 text-[#242B36]'
                        : 'border-[#E8E2DA] bg-[#F7F4EE] text-[#242B36]'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-4 text-[11px] text-[#727780]">
                      <span className="font-bold text-[#C23F2A]">{m.senderName}</span>
                      <span className="font-mono-tabular">
                        {formatJalaliDateTime(m.timestamp, marketConfig)}
                      </span>
                    </div>
                    <p className="leading-relaxed">{m.body}</p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleSendReply}
                className="flex items-center gap-2 border-t border-[#E8E2DA] p-3"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="پیام خود را بنویسید..."
                  className="flex-1 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#242B36] focus:border-[#F26B4F] focus:outline-none"
                />
                <button
                  type="submit"
                  className="brand-gradient inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold text-white"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>ارسال</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-xs text-[#727780]">
              <MessageSquare className="ml-2 h-4 w-4" /> یک گفتگو را انتخاب کنید
            </div>
          )}
        </div>
      </div>

      {newModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <h3 className="text-base font-extrabold text-[#242B36]">شروع گفتگوی جدید</h3>
              <button
                type="button"
                onClick={() => setNewModal(false)}
                className="rounded-lg p-1 text-[#727780] hover:bg-[#F0EAE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateThread} className="mt-4 space-y-3">
              <input
                type="text"
                value={newForm.subject}
                onChange={(e) => setNewForm({ ...newForm, subject: e.target.value })}
                placeholder="موضوع گفتگو (مثلاً هماهنگی پیش‌فاکتور فرودگاه مهرآباد) *"
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newForm.participantName}
                  onChange={(e) => setNewForm({ ...newForm, participantName: e.target.value })}
                  placeholder="نام مخاطب *"
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                />
                <input
                  type="text"
                  value={newForm.participantOrg}
                  onChange={(e) => setNewForm({ ...newForm, participantOrg: e.target.value })}
                  placeholder="نام سازمان (مثلاً نمونه رسانه...)"
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                />
              </div>
              <textarea
                rows={3}
                value={newForm.initialBody}
                onChange={(e) => setNewForm({ ...newForm, initialBody: e.target.value })}
                placeholder="متن پیام *"
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewModal(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button type="submit" className="brand-gradient rounded-xl px-4 py-2 text-xs font-bold text-white">
                  ارسال پیام
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
