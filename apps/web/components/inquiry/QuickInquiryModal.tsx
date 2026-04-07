'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Users, DollarSign, FileText, Save, Check } from 'lucide-react';

interface Vendor {
  id: string;
  name: string;
  slug: string;
  city: string;
  categoryName: string;
  rating?: number;
}

interface InquiryFormData {
  travelDate: string;
  pax: number;
  budget?: number;
  notes: string;
}

interface DraftData {
  vendors: Vendor[];
  formData: InquiryFormData;
  timestamp: number;
}

interface QuickInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendors: Vendor[];
  userId?: string;
  initialData?: Partial<InquiryFormData>;
}

const AUTO_SAVE_INTERVAL = 30000; // 30 seconds

export function QuickInquiryModal({
  isOpen,
  onClose,
  vendors,
  userId,
  initialData = {},
}: QuickInquiryModalProps) {
  const [formData, setFormData] = useState<InquiryFormData>({
    travelDate: initialData.travelDate || '',
    pax: initialData.pax || 1,
    budget: initialData.budget || undefined,
    notes: initialData.notes || '',
  });

  const [selectedVendors, setSelectedVendors] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>();
  const draftKeyRef = useRef<string>('');

  // Generate draft key based on user and vendors
  useEffect(() => {
    if (userId && vendors.length > 0) {
      const vendorIds = vendors.map(v => v.id).sort().join(',');
      draftKeyRef.current = `inquiry-draft-${userId}-${vendorIds}`;
      loadDraft();
    }
  }, [userId, vendors]);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!isOpen) return;

    const autoSaveInterval = setInterval(() => {
      saveDraft(true);
    }, AUTO_SAVE_INTERVAL);

    return () => clearInterval(autoSaveInterval);
  }, [isOpen, formData, selectedVendors]);

  // Save draft when closing
  useEffect(() => {
    return () => {
      if (isOpen) {
        saveDraft();
      }
    };
  }, [isOpen]);

  const loadDraft = async () => {
    try {
      const draftKey = draftKeyRef.current;
      const response = await fetch(`/api/inquiries/draft?key=${encodeURIComponent(draftKey)}`);
      if (response.ok) {
        const draft: DraftData | null = await response.json();
        if (draft && draft.formData) {
          setFormData(draft.formData);
          setSelectedVendors(new Set(draft.vendors?.map(v => v.id) || []));
          setLastSaved(new Date(draft.timestamp));
        }
      }
    } catch (error) {
      console.error('Failed to load draft:', error);
    }
  };

  const saveDraft = async (silent = false) => {
    if (!silent) setIsSavingDraft(true);

    try {
      const draftData: DraftData = {
        vendors: vendors.filter(v => selectedVendors.has(v.id)),
        formData,
        timestamp: Date.now(),
      };

      const response = await fetch('/api/inquiries/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: draftKeyRef.current,
          data: draftData,
        }),
      });

      if (response.ok) {
        setLastSaved(new Date());
      }
    } catch (error) {
      console.error('Failed to save draft:', error);
    } finally {
      if (!silent) setIsSavingDraft(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedVendors.size === 0) {
      alert('Silakan pilih minimal satu vendor');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorIds: Array.from(selectedVendors),
          travelDate: formData.travelDate,
          pax: formData.pax,
          budget: formData.budget,
          notes: formData.notes,
        }),
      });

      if (response.ok) {
        setSubmitStatus('success');
        // Clear draft after successful submission
        clearDraft();
        setTimeout(() => {
          onClose();
          setSubmitStatus('idle');
        }, 1500);
      } else {
        setSubmitStatus('error');
        setTimeout(() => setSubmitStatus('idle'), 3000);
      }
    } catch (error) {
      console.error('Failed to submit inquiry:', error);
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus('idle'), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearDraft = async () => {
    try {
      await fetch('/api/inquiries/draft', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: draftKeyRef.current }),
      });
    } catch (error) {
      console.error('Failed to clear draft:', error);
    }
  };

  const handleVendorToggle = (vendorId: string) => {
    const newSelected = new Set(selectedVendors);
    if (newSelected.has(vendorId)) {
      newSelected.delete(vendorId);
    } else {
      newSelected.add(vendorId);
    }
    setSelectedVendors(newSelected);
  };

  const handleClose = () => {
    saveDraft();
    onClose();
  };

  const formatLastSaved = () => {
    if (!lastSaved) return '';
    const seconds = Math.floor((Date.now() - lastSaved.getTime()) / 1000);
    if (seconds < 60) return 'baru saja';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} menit lalu`;
    return lastSaved.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.3 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-3xl glass"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-[rgba(32,24,22,0.12)]">
                <div>
                  <h2 className="text-2xl font-semibold text-[#201816]">
                    Buat Inquiry Cepat
                  </h2>
                  <p className="text-sm text-[#655752] mt-1">
                    {selectedVendors.size} vendor dipilih
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-full hover:bg-[rgba(32,24,22,0.06)] transition-colors"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5 text-[#655752]" />
                </button>
              </div>

              {/* Content */}
              <div className="overflow-y-auto max-h-[calc(90vh-180px)] p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Vendor Selection */}
                  <div>
                    <label className="block text-sm font-medium text-[#201816] mb-3">
                      Pilih Vendor
                    </label>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {vendors.map((vendor) => (
                        <motion.label
                          key={vendor.id}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                            selectedVendors.has(vendor.id)
                              ? 'border-[#b85c38] bg-[rgba(184,92,56,0.08)]'
                              : 'border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.54)] hover:bg-[rgba(255,251,245,0.72)]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedVendors.has(vendor.id)}
                            onChange={() => handleVendorToggle(vendor.id)}
                            className="w-4 h-4 rounded border-[rgba(32,24,22,0.2)] text-[#b85c38] focus:ring-[#b85c38]"
                          />
                          <div className="flex-1">
                            <div className="font-medium text-[#201816]">{vendor.name}</div>
                            <div className="text-sm text-[#655752]">
                              {vendor.categoryName} • {vendor.city}
                            </div>
                          </div>
                          {vendor.rating && (
                            <div className="text-sm text-[#b85c38]">
                              ★ {vendor.rating.toFixed(1)}
                            </div>
                          )}
                        </motion.label>
                      ))}
                    </div>
                  </div>

                  {/* Travel Date */}
                  <div className="input-group">
                    <input
                      type="date"
                      id="travelDate"
                      value={formData.travelDate}
                      onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      className="w-full px-4 py-3 pr-10"
                    />
                    <label htmlFor="travelDate" className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Tanggal Perjalanan
                    </label>
                  </div>

                  {/* Pax */}
                  <div className="input-group">
                    <input
                      type="number"
                      id="pax"
                      value={formData.pax}
                      onChange={(e) => setFormData({ ...formData, pax: parseInt(e.target.value) || 1 })}
                      min="1"
                      max="1000"
                      required
                      className="w-full px-4 py-3 pr-10"
                    />
                    <label htmlFor="pax" className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Jumlah Peserta
                    </label>
                  </div>

                  {/* Budget (Optional) */}
                  <div className="input-group">
                    <input
                      type="number"
                      id="budget"
                      value={formData.budget || ''}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value ? parseInt(e.target.value) : undefined })}
                      min="0"
                      step="100000"
                      placeholder="Opsional"
                      className="w-full px-4 py-3 pr-10"
                    />
                    <label htmlFor="budget" className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Estimasi Budget (Rp)
                    </label>
                  </div>

                  {/* Notes */}
                  <div>
                    <label htmlFor="notes" className="flex items-center gap-2 text-sm font-medium text-[#201816] mb-2">
                      <FileText className="w-4 h-4" />
                      Catatan Tambahan
                    </label>
                    <textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={4}
                      placeholder="Ceritakan detail perjalanan yang Anda inginkan..."
                      className="form-textarea w-full px-4 py-3"
                    />
                  </div>

                  {/* Auto-save Status */}
                  {lastSaved && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 text-sm text-[#655752]"
                    >
                      <Save className="w-4 h-4" />
                      <span>Draft tersimpan {formatLastSaved()}</span>
                    </motion.div>
                  )}
                </form>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between p-6 border-t border-[rgba(32,24,22,0.12)]">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-2.5 rounded-full border border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.45)] text-[#201816] hover:bg-[rgba(255,251,245,0.72)] transition-colors"
                >
                  Batal
                </button>

                <div className="flex items-center gap-3">
                  {isSavingDraft && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-sm text-[#655752]"
                    >
                      Menyimpan draft...
                    </motion.div>
                  )}

                  <motion.button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting || selectedVendors.size === 0}
                    whileHover={{ scale: isSubmitting || selectedVendors.size === 0 ? 1 : 1.02 }}
                    whileTap={{ scale: isSubmitting || selectedVendors.size === 0 ? 1 : 0.98 }}
                    className={`px-6 py-2.5 rounded-full font-medium transition-all ${
                      submitStatus === 'success'
                        ? 'bg-[#496455] text-white'
                        : submitStatus === 'error'
                        ? 'bg-red-500 text-white'
                        : isSubmitting || selectedVendors.size === 0
                        ? 'bg-[#655752] text-white cursor-not-allowed opacity-60'
                        : 'button-accent text-white shadow-lg'
                    }`}
                  >
                    {submitStatus === 'success' ? (
                      <span className="flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        Terkirim
                      </span>
                    ) : submitStatus === 'error' ? (
                      'Gagal - Coba Lagi'
                    ) : isSubmitting ? (
                      'Mengirim...'
                    ) : (
                      'Kirim Inquiry'
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
