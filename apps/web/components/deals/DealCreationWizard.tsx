'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Calendar,
  Users,
  DollarSign,
  FileText,
  Info,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

export interface DealData {
  vendorName: string;
  price: number;
  travelDate: string;
  pax: number;
  description: string;
}

interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

interface DealCreationWizardProps {
  dealData: DealData;
  onConfirm: () => void;
  onCancel: () => void;
  className?: string;
}

const CHECKLIST_ITEMS = [
  { id: 'budget', label: 'Saya telah memeriksa harga dan sesuai dengan budget saya' },
  { id: 'services', label: 'Saya memahami layanan yang disertakan dalam penawaran ini' },
  { id: 'dates', label: 'Saya telah mengkonfirmasi ketersediaan tanggal perjalanan' },
  { id: 'reviews', label: 'Saya telah membaca review dan reputasi vendor' },
];

export function DealCreationWizard({
  dealData,
  onConfirm,
  onCancel,
  className = '',
}: DealCreationWizardProps) {
  const [currentStep, setCurrentStep] = useState<'review' | 'confirm'>('review');
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(
    CHECKLIST_ITEMS.map((item) => ({ ...item, checked: false }))
  );

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatTravelDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const allItemsChecked = checklistItems.every((item) => item.checked);

  const handleChecklistToggle = (id: string) => {
    setChecklistItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const handleNext = () => {
    if (currentStep === 'review') {
      setCurrentStep('confirm');
    }
  };

  const handleBack = () => {
    if (currentStep === 'confirm') {
      setCurrentStep('review');
    }
  };

  const handleConfirm = () => {
    if (allItemsChecked) {
      onConfirm();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', duration: 0.3 }}
      className={`glass rounded-3xl overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="p-6 border-b border-[rgba(32,24,22,0.12)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold text-[#201816]">
            {currentStep === 'review' ? 'Review Deal' : 'Konfirmasi Deal'}
          </h2>
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                currentStep === 'review'
                  ? 'bg-[#b85c38] text-white'
                  : 'bg-[#496455] text-white'
              }`}
            >
              1
            </div>
            <ChevronRight className="w-4 h-4 text-[#655752]" />
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                currentStep === 'confirm'
                  ? 'bg-[#b85c38] text-white'
                  : 'bg-[rgba(32,24,22,0.12)] text-[#655752]'
              }`}
            >
              2
            </div>
          </div>
        </div>
        <p className="text-sm text-[#655752]">
          {currentStep === 'review'
            ? 'Periksa detail penawaran sebelum melanjutkan'
            : 'Konfirmasi semua checklist untuk membuat deal'}
        </p>
      </div>

      {/* Content */}
      <div className="p-6">
        <AnimatePresence mode="wait">
          {currentStep === 'review' ? (
            <motion.div
              key="review"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Deal Summary */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[#201816] mb-4">
                  Ringkasan Penawaran
                </h3>

                {/* Vendor Name */}
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.45)]">
                  <div className="w-10 h-10 rounded-full bg-[#b85c38] flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-semibold">
                      {dealData.vendorName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-[#655752]">Vendor</div>
                    <div className="font-semibold text-[#201816]">{dealData.vendorName}</div>
                  </div>
                </div>

                {/* Price */}
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.45)]">
                  <div className="w-10 h-10 rounded-full bg-[#496455] flex items-center justify-center flex-shrink-0">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-[#655752]">Harga Total</div>
                    <div className="font-semibold text-[#201816]">{formatCurrency(dealData.price)}</div>
                  </div>
                </div>

                {/* Travel Date */}
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.45)]">
                  <div className="w-10 h-10 rounded-full bg-[#c78a41] flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-[#655752]">Tanggal Perjalanan</div>
                    <div className="font-semibold text-[#201816]">{formatTravelDate(dealData.travelDate)}</div>
                  </div>
                </div>

                {/* Pax */}
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.45)]">
                  <div className="w-10 h-10 rounded-full bg-[#5a7a6a] flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-[#655752]">Jumlah Peserta</div>
                    <div className="font-semibold text-[#201816]">{dealData.pax} Pax</div>
                  </div>
                </div>

                {/* Description */}
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.45)]">
                  <div className="w-10 h-10 rounded-full bg-[#b85c38] flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-[#655752]">Deskripsi</div>
                    <div className="font-medium text-[#201816] mt-1">{dealData.description}</div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Checklist */}
              <div>
                <h3 className="text-lg font-semibold text-[#201816] mb-4">
                  Checklist Konfirmasi
                </h3>
                <p className="text-sm text-[#655752] mb-4">
                  Silakan centang semua item di bawah ini untuk melanjutkan:
                </p>
                <div className="space-y-3">
                  {checklistItems.map((item) => (
                    <motion.label
                      key={item.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                        item.checked
                          ? 'border-[#b85c38] bg-[rgba(184,92,56,0.08)]'
                          : 'border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.45)] hover:bg-[rgba(255,251,245,0.72)]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleChecklistToggle(item.id)}
                        className="w-5 h-5 mt-0.5 rounded border-[rgba(32,24,22,0.2)] text-[#b85c38] focus:ring-[#b85c38] cursor-pointer"
                      />
                      <span className="flex-1 text-[#201816]">{item.label}</span>
                      {item.checked && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-6 h-6 rounded-full bg-[#b85c38] flex items-center justify-center flex-shrink-0"
                        >
                          <Check className="w-4 h-4 text-white" />
                        </motion.div>
                      )}
                    </motion.label>
                  ))}
                </div>
              </div>

              {/* Warning if not all checked */}
              {!allItemsChecked && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2 p-3 rounded-lg bg-[rgba(255,152,0,0.08)] border border-[rgba(255,152,0,0.2)]"
                >
                  <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-orange-800">
                    Anda harus menyetujui semua checklist sebelum melanjutkan.
                  </p>
                </motion.div>
              )}

              {/* What Happens Next */}
              <div className="p-4 rounded-xl bg-[rgba(73,100,85,0.08)] border border-[rgba(73,100,85,0.12)]">
                <div className="flex items-start gap-2 mb-2">
                  <Info className="w-5 h-5 text-[#496455] flex-shrink-0 mt-0.5" />
                  <h4 className="font-semibold text-[#201816]">Apa Selanjutnya?</h4>
                </div>
                <ul className="text-sm text-[#655752] space-y-1 ml-7 list-disc">
                  <li>Vendor akan menerima notifikasi tentang deal ini</li>
                  <li>Anda dapat melanjutkan pembayaran melalui dashboard</li>
                  <li>Vendor akan menghubungi Anda untuk koordinasi lebih lanjut</li>
                  <li>Kami akan memantau progres deal Anda</li>
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between p-6 border-t border-[rgba(32,24,22,0.12)]">
        <button
          type="button"
          onClick={currentStep === 'confirm' ? handleBack : onCancel}
          className="px-6 py-2.5 rounded-full border border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.45)] text-[#201816] hover:bg-[rgba(255,251,245,0.72)] transition-colors flex items-center gap-2"
        >
          {currentStep === 'confirm' ? (
            <>
              <ChevronLeft className="w-4 h-4" />
              Kembali
            </>
          ) : (
            'Batal'
          )}
        </button>

        {currentStep === 'review' ? (
          <motion.button
            type="button"
            onClick={handleNext}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-2.5 rounded-full button-accent text-white shadow-lg flex items-center gap-2"
          >
            Lanjut
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        ) : (
          <motion.button
            type="button"
            onClick={handleConfirm}
            disabled={!allItemsChecked}
            whileHover={{ scale: allItemsChecked ? 1.02 : 1 }}
            whileTap={{ scale: allItemsChecked ? 0.98 : 1 }}
            className={`px-6 py-2.5 rounded-full font-medium transition-all flex items-center gap-2 ${
              allItemsChecked
                ? 'bg-[#b85c38] text-white shadow-lg hover:bg-[#a34d2f]'
                : 'bg-[#655752] text-white cursor-not-allowed opacity-60'
            }`}
          >
            <Check className="w-4 h-4" />
            Konfirmasi Deal
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
