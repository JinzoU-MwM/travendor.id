'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Clock, Trash2, Edit3, AlertCircle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Vendor {
  name: string;
  slug: string;
  categorySlug: string;
}

interface DraftInquiry {
  id: string;
  vendorId: string;
  subject: string;
  requirements: string;
  lastSavedAt: Date;
  vendor: Vendor;
  draftMetadata?: {
    savedAt: string;
    [key: string]: any;
  };
}

interface DraftInquiriesListProps {
  userId?: string;
  onEditDraft?: (draftId: string) => void;
  className?: string;
}

export function DraftInquiriesList({
  userId,
  onEditDraft,
  className = '',
}: DraftInquiriesListProps) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<DraftInquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchDrafts();
  }, [userId]);

  const fetchDrafts = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/inquiries/drafts');

      if (!response.ok) {
        throw new Error('Gagal memuat draft');
      }

      const data = await response.json();
      setDrafts(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDraft = async (draftId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus draft ini?')) {
      return;
    }

    try {
      setDeletingId(draftId);

      const response = await fetch(`/api/inquiries/drafts/${draftId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Gagal menghapus draft');
      }

      // Remove from local state
      setDrafts((prev) => prev.filter((draft) => draft.id !== draftId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus draft');
    } finally {
      setDeletingId(null);
    }
  };

  const handleContinueEditing = (draftId: string) => {
    if (onEditDraft) {
      onEditDraft(draftId);
    } else {
      // Default navigation - can be customized based on routing structure
      router.push(`/inquiries/draft/${draftId}`);
    }
  };

  const formatLastSaved = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays < 7) return `${diffDays} hari lalu`;

    return dateObj.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getSubjectPreview = (subject: string, maxLength = 60) => {
    if (subject.length <= maxLength) return subject;
    return subject.substring(0, maxLength) + '...';
  };

  const getRequirementsPreview = (requirements: string, maxLength = 100) => {
    if (requirements.length <= maxLength) return requirements;
    return requirements.substring(0, maxLength) + '...';
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center py-12 ${className}`}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-3"
        >
          <Loader2 className="w-8 h-8 text-[#b85c38] animate-spin" />
          <p className="text-[#655752]">Memuat draft...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`py-8 ${className}`}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200"
        >
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-red-700 font-medium">Gagal memuat draft</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
          <button
            onClick={fetchDrafts}
            className="px-4 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors text-sm font-medium"
          >
            Coba Lagi
          </button>
        </motion.div>
      </div>
    );
  }

  if (drafts.length === 0) {
    return (
      <div className={`py-12 ${className}`}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center gap-4 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-[rgba(184,92,56,0.1)] flex items-center justify-center">
            <FileText className="w-8 h-8 text-[#b85c38]" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#201816] mb-1">
              Belum Ada Draft
            </h3>
            <p className="text-[#655752] text-sm max-w-xs">
              Draft inquiry yang Anda simpan akan muncul di sini agar Anda bisa melanjutkannya nanti.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-4"
      >
        <h3 className="text-lg font-semibold text-[#201816]">
          Draft Inquiry ({drafts.length})
        </h3>
        <button
          onClick={fetchDrafts}
          className="text-sm text-[#b85c38] hover:text-[#9a4a2f] transition-colors"
        >
          Refresh
        </button>
      </motion.div>

      <AnimatePresence mode="popLayout">
        {drafts.map((draft, index) => (
          <motion.div
            key={draft.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className="group relative p-4 rounded-xl border border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.54)] hover:bg-[rgba(255,251,245,0.72)] hover:border-[#b85c38] transition-all"
          >
            <div className="flex items-start gap-4">
              {/* Vendor Icon */}
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-[rgba(184,92,56,0.1)] flex items-center justify-center">
                <FileText className="w-6 h-6 text-[#b85c38]" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-[#201816] truncate">
                      {getSubjectPreview(draft.subject)}
                    </h4>
                    <p className="text-sm text-[#655752] mt-1">
                      {draft.vendor.name} • {draft.vendor.categorySlug}
                    </p>
                  </div>
                </div>

                {draft.requirements && (
                  <p className="text-sm text-[#655752] line-clamp-2 mt-2">
                    {getRequirementsPreview(draft.requirements)}
                  </p>
                )}

                {/* Last Saved */}
                <div className="flex items-center gap-2 mt-3 text-xs text-[#655752]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Disimpan {formatLastSaved(draft.lastSavedAt)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleContinueEditing(draft.id)}
                  className="p-2 rounded-lg bg-[rgba(184,92,56,0.1)] text-[#b85c38] hover:bg-[rgba(184,92,56,0.2)] transition-colors"
                  title="Lanjutkan Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDeleteDraft(draft.id)}
                  disabled={deletingId === draft.id}
                  className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Hapus Draft"
                >
                  {deletingId === draft.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
