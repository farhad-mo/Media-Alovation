import React, { useEffect, useState } from 'react';
import { MediaDetailPageClassic } from './MediaDetailPageClassic';
import { MediaDetailPagePro } from './MediaDetailPagePro';

interface MediaDetailPageProps {
  isPublic?: boolean;
}

type DetailViewMode = 'pro' | 'classic';

const STORAGE_KEY = 'alovation_media_detail_view';

export const MediaDetailPage: React.FC<MediaDetailPageProps> = ({ isPublic = false }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'classic' ? 'classic' : 'pro';
    } catch {
      return 'pro';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, viewMode);
    } catch {
      // ignore storage errors
    }
  }, [viewMode]);

  return (
    <div className="relative">
      {/* Subtle 1-click view switcher so user can compare & revert to classic anytime */}
      <div className={isPublic ? 'bg-[#FAF7F2] px-4 pt-3 sm:px-6 lg:px-8' : 'mb-4'}>
        <div className={`mx-auto flex justify-end ${isPublic ? 'max-w-7xl' : ''}`}>
          <div
            role="group"
            aria-label="انتخاب ظاهر صفحه رسانه"
            className="inline-flex items-center gap-0.5 rounded-lg border border-[#E6DDD3] bg-white p-0.5 text-[11px]"
          >
            <button
              type="button"
              onClick={() => setViewMode('pro')}
              className={`rounded-md px-2.5 py-1 font-bold whitespace-nowrap transition-colors ${
                viewMode === 'pro'
                  ? 'bg-[#16202C] text-white'
                  : 'text-[#6E7580] hover:text-[#16202C]'
              }`}
            >
              نمای جدید
            </button>
            <button
              type="button"
              onClick={() => setViewMode('classic')}
              className={`rounded-md px-2.5 py-1 font-bold whitespace-nowrap transition-colors ${
                viewMode === 'classic'
                  ? 'bg-[#16202C] text-white'
                  : 'text-[#6E7580] hover:text-[#16202C]'
              }`}
            >
              نمای قبلی
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'pro' ? (
        <MediaDetailPagePro isPublic={isPublic} />
      ) : (
        <MediaDetailPageClassic isPublic={isPublic} />
      )}
    </div>
  );
};
