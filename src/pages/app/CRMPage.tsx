import React, { useState } from 'react';
import { Plus, Phone, Users, FileText, X, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IRAN_PROVINCES_CITIES } from '../../config/marketConfig';
import {
  ADVERTISER_SEGMENTS,
  formatCurrency,
  formatJalaliDate,
  irrToToman,
  tomanToIrr,
  validateIranianPhone,
} from '../../utils/formatters';
import { AdvertiserClient, ClientActivity } from '../../types';

export const CRMPage: React.FC = () => {
  const { clients, marketConfig, addClient, updateClient, addClientActivity, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || '');
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<AdvertiserClient | null>(null);

  const [clientForm, setClientForm] = useState({
    companyName: '',
    clientType: ADVERTISER_SEGMENTS[0],
    country: 'ایران',
    province: 'تهران',
    city: 'تهران',
    representative: '',
    email: '',
    phone: '',
    relationshipStatus: 'فعال' as AdvertiserClient['relationshipStatus'],
    contractValueToman: 50_000_000,
  });

  const [actForm, setActForm] = useState({
    type: 'note' as ClientActivity['type'],
    title: '',
    summary: '',
  });

  const filtered = clients.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.companyName.toLowerCase().includes(q) ||
      c.representative.toLowerCase().includes(q) ||
      c.province.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  const activeClient = clients.find((c) => c.id === selectedClientId) || filtered[0] || null;
  const availableCities =
    IRAN_PROVINCES_CITIES.find((p) => p.province === clientForm.province)?.cities || ['تهران'];

  const openNewModal = () => {
    setEditingClient(null);
    setClientForm({
      companyName: '',
      clientType: ADVERTISER_SEGMENTS[10],
      country: 'ایران',
      province: 'تهران',
      city: 'تهران',
      representative: '',
      email: '',
      phone: '09120000000',
      relationshipStatus: 'جدید',
      contractValueToman: 40_000_000,
    });
    setClientModalOpen(true);
  };

  const openEditModal = (c: AdvertiserClient) => {
    setEditingClient(c);
    setClientForm({
      companyName: c.companyName,
      clientType: c.clientType,
      country: c.country,
      province: c.province,
      city: c.city,
      representative: c.representative,
      email: c.email,
      phone: c.phone,
      relationshipStatus: c.relationshipStatus,
      contractValueToman: irrToToman(c.contractValue),
    });
    setClientModalOpen(true);
  };

  const saveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientForm.companyName.trim() || !clientForm.representative.trim()) {
      showToast('error', 'نام شرکت و نام نماینده الزامی است');
      return;
    }
    if (clientForm.phone.trim() && !validateIranianPhone(clientForm.phone)) {
      showToast('error', 'فرمت شماره تماس ایرانی معتبر نیست', 'مثال: 09120000000 یا 02144000000');
      return;
    }

    const payload = {
      companyName: clientForm.companyName,
      clientType: clientForm.clientType,
      country: clientForm.country,
      province: clientForm.province,
      city: clientForm.city,
      representative: clientForm.representative,
      email: clientForm.email,
      phone: clientForm.phone,
      relationshipStatus: clientForm.relationshipStatus,
      currency: marketConfig.currency.baseCode,
      contractValue: tomanToIrr(Number(clientForm.contractValueToman)),
    };

    if (editingClient) {
      updateClient(editingClient.id, payload);
    } else {
      addClient({ ...payload, campaignsCount: 0 });
    }
    setClientModalOpen(false);
  };

  const submitActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClient || !actForm.title.trim()) {
      showToast('error', 'عنوان فعالیت را وارد کنید');
      return;
    }
    addClientActivity(activeClient.id, actForm);
    setActForm({ type: 'note', title: '', summary: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">مدیریت مشتریان و ارتباطات (CRM)</h2>
          <p className="mt-1 text-xs text-[#727780]">
            پرونده تبلیغ‌دهندگان بازار ایران، ثبت تماس‌ها، جلسات و سوابق همکاری تجاری
          </p>
        </div>
        <button
          type="button"
          onClick={openNewModal}
          className="brand-gradient inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>ثبت مشتری جدید</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Clients Directory */}
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-4 shadow-xs lg:col-span-7">
          <div className="relative mb-4">
            <Search className="absolute top-2.5 right-3 h-4 w-4 text-[#727780]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجوی نام شرکت، نماینده، استان یا شهر..."
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] py-2 pr-9 pl-3 text-xs text-[#242B36] placeholder-[#727780] focus:border-[#F26B4F] focus:outline-none"
            />
          </div>

          <div className="divide-y divide-[#E8E2DA]">
            {filtered.map((c) => {
              const selected = activeClient?.id === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedClientId(c.id)}
                  className={`cursor-pointer rounded-xl p-3.5 transition-colors ${
                    selected ? 'bg-[#FBE8D5]/60' : 'hover:bg-[#F7F4EE]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-[#242B36]">{c.companyName}</p>
                        {c.isSampleData && (
                          <span className="rounded bg-[#F7F4EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#727780]">
                            داده نمایشی
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#727780]">
                        {c.representative} · استان {c.province}، {c.city}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="font-mono-tabular text-xs font-extrabold text-[#1F6B48]">
                        {formatCurrency(c.contractValue, c.currency, marketConfig)}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#C2532B]">
                        {c.relationshipStatus}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#727780]">
                    <span>{c.clientType}</span>
                    <span className="font-mono-tabular">
                      آخرین فعالیت: {formatJalaliDate(c.lastActivityDate, 'short', marketConfig)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Client Detail & Activities */}
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs lg:col-span-5">
          {activeClient ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#E8E2DA] pb-4">
                <div>
                  <h3 className="text-base font-extrabold text-[#242B36]">{activeClient.companyName}</h3>
                  <p className="mt-0.5 text-xs font-semibold text-[#F26B4F]">{activeClient.clientType}</p>
                  <p className="mt-1 text-xs text-[#727780]">
                    استان {activeClient.province} · شهر {activeClient.city}
                  </p>
                  <p className="mt-1 font-mono-tabular text-xs text-[#727780]" dir="ltr">
                    {activeClient.email} · {activeClient.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openEditModal(activeClient)}
                  className="shrink-0 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-1.5 text-xs font-semibold text-[#242B36] hover:border-[#F26B4F]"
                >
                  ویرایش
                </button>
              </div>

              {/* Log Call / Meeting / Note */}
              <form
                onSubmit={submitActivity}
                className="space-y-3 rounded-2xl border border-[#E8E2DA] bg-[#F7F4EE] p-4"
              >
                <p className="text-xs font-bold text-[#242B36]">ثبت فعالیت جدید</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'note', label: 'یادداشت', icon: FileText },
                    { key: 'call', label: 'تماس', icon: Phone },
                    { key: 'meeting', label: 'جلسه', icon: Users },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = actForm.type === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          setActForm({ ...actForm, type: item.key as ClientActivity['type'] })
                        }
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#F26B4F] bg-[#F8DED5] text-[#C23F2A]'
                            : 'border-[#E8E2DA] bg-[#FFFFFF] text-[#727780]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={actForm.title}
                  onChange={(e) => setActForm({ ...actForm, title: e.target.value })}
                  placeholder="عنوان تماس، جلسه یا یادداشت..."
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-2 text-xs text-[#242B36] focus:border-[#F26B4F] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={actForm.summary}
                  onChange={(e) => setActForm({ ...actForm, summary: e.target.value })}
                  placeholder="خلاصه گفتگو یا نتیجه پیگیری..."
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-2 text-xs text-[#242B36] focus:border-[#F26B4F] focus:outline-none"
                />
                <button type="submit" className="brand-gradient w-full rounded-xl py-2.5 text-xs font-bold text-white">
                  ثبت در پرونده
                </button>
              </form>

              {/* Activity Timeline */}
              <div>
                <h4 className="mb-3 text-xs font-bold text-[#727780]">تاریخچه ارتباطات</h4>
                {activeClient.activities.length === 0 ? (
                  <p className="text-xs text-[#727780]">فعالیتی ثبت نشده است.</p>
                ) : (
                  <div className="space-y-3">
                    {activeClient.activities.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE]/70 p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#242B36]">{a.title}</span>
                          <span className="font-mono-tabular text-[11px] text-[#727780]">
                            {formatJalaliDate(a.createdAt, 'short', marketConfig)}
                          </span>
                        </div>
                        <p className="mt-1 leading-relaxed text-[#727780]">{a.summary}</p>
                        <p className="mt-1.5 text-[11px] font-semibold text-[#1F6B48]">
                          ثبت‌کننده: {a.author}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Add / Edit Client Modal */}
      {clientModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <h3 className="text-base font-extrabold text-[#242B36]">
                {editingClient ? 'ویرایش مشتری' : 'ثبت مشتری جدید در بازار ایران'}
              </h3>
              <button
                type="button"
                onClick={() => setClientModalOpen(false)}
                className="rounded-lg p-1 text-[#727780] hover:bg-[#F0EAE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={saveClient} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#727780]">نام شرکت *</label>
                <input
                  type="text"
                  value={clientForm.companyName}
                  onChange={(e) => setClientForm({ ...clientForm, companyName: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">نام نماینده *</label>
                <input
                  type="text"
                  value={clientForm.representative}
                  onChange={(e) => setClientForm({ ...clientForm, representative: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">صنف / نوع مشتری</label>
                <select
                  value={clientForm.clientType}
                  onChange={(e) => setClientForm({ ...clientForm, clientType: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                >
                  {ADVERTISER_SEGMENTS.map((seg) => (
                    <option key={seg} value={seg}>
                      {seg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">استان</label>
                <select
                  value={clientForm.province}
                  onChange={(e) => {
                    const prov = e.target.value;
                    const firstCity =
                      IRAN_PROVINCES_CITIES.find((p) => p.province === prov)?.cities[0] || prov;
                    setClientForm({ ...clientForm, province: prov, city: firstCity });
                  }}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                >
                  {IRAN_PROVINCES_CITIES.map((p) => (
                    <option key={p.province} value={p.province}>
                      {p.province}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">شهر</label>
                <select
                  value={clientForm.city}
                  onChange={(e) => setClientForm({ ...clientForm, city: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                >
                  {availableCities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">ایمیل</label>
                <input
                  type="email"
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">شماره تماس ایران</label>
                <input
                  type="text"
                  value={clientForm.phone}
                  onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                  placeholder="09120000000"
                  className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">وضعیت ارتباط</label>
                <select
                  value={clientForm.relationshipStatus}
                  onChange={(e) =>
                    setClientForm({
                      ...clientForm,
                      relationshipStatus: e.target.value as AdvertiserClient['relationshipStatus'],
                    })
                  }
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                >
                  <option value="فعال">فعال</option>
                  <option value="در حال مذاکره">در حال مذاکره</option>
                  <option value="جدید">جدید</option>
                  <option value="غیرفعال">غیرفعال</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">
                  ارزش قراردادها (تومان)
                </label>
                <input
                  type="number"
                  value={clientForm.contractValueToman}
                  onChange={(e) =>
                    setClientForm({ ...clientForm, contractValueToman: Number(e.target.value) })
                  }
                  className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setClientModalOpen(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button type="submit" className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white">
                  ذخیره اطلاعات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
