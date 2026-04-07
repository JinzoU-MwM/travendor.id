'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Star,
  Clock,
  DollarSign,
  Award,
  TrendingDown,
  AlertCircle,
} from 'lucide-react';

interface Vendor {
  id: string;
  name: string;
  city: string;
  categoryName: string;
  rating?: number;
}

interface Quote {
  id: string;
  vendorId: string;
  vendor: Vendor;
  price: number;
  description: string;
  validUntil: string;
  responseTime?: number; // in hours
  createdAt: string;
}

interface QuoteComparisonTableProps {
  quotes: Quote[];
  onSelectQuote?: (quoteId: string) => void;
  selectedQuoteId?: string;
  className?: string;
}

export function QuoteComparisonTable({
  quotes,
  onSelectQuote,
  selectedQuoteId,
  className = '',
}: QuoteComparisonTableProps) {
  const [hoveredQuoteId, setHoveredQuoteId] = useState<string | null>(null);

  // Find best value (lowest price) and top rated
  const bestValueQuote = quotes.length > 0 ? quotes.reduce((prev, current) =>
    prev.price < current.price ? prev : current
  ) : null;
  const topRatedQuote = quotes.length > 0 ? quotes.reduce((prev, current) =>
    (current.vendor.rating || 0) > (prev.vendor.rating || 0) ? current : prev
  ) : null;

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getDaysRemaining = (validUntil: string): number => {
    const now = new Date();
    const expiryDate = new Date(validUntil);
    const diffTime = expiryDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getValidityStatus = (validUntil: string) => {
    const daysRemaining = getDaysRemaining(validUntil);
    if (daysRemaining < 0) {
      return { label: 'Kedaluwarsa', variant: 'expired' as const };
    } else if (daysRemaining === 0) {
      return { label: 'Terakhir Hari Ini', variant: 'urgent' as const };
    } else if (daysRemaining <= 3) {
      return { label: `${daysRemaining} Hari Lagi`, variant: 'warning' as const };
    } else {
      return { label: `${daysRemaining} Hari Lagi`, variant: 'valid' as const };
    }
  };

  const formatResponseTime = (hours?: number): string => {
    if (!hours) return '-';
    if (hours < 1) {
      const minutes = Math.round(hours * 60);
      return `${minutes} menit`;
    } else if (hours === 1) {
      return '1 jam';
    } else if (hours < 24) {
      return `${Math.round(hours)} jam`;
    } else {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      if (remainingHours === 0) {
        return `${days} hari`;
      }
      return `${days} hari ${Math.round(remainingHours)} jam`;
    }
  };

  const handleSelectQuote = (quoteId: string) => {
    if (onSelectQuote) {
      onSelectQuote(quoteId);
    }
  };

  if (quotes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass rounded-3xl p-12 text-center ${className}`}
      >
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-[#655752] opacity-50" />
        <h3 className="text-2xl font-semibold text-[#201816] mb-2">
          Belum Ada Penawaran
        </h3>
        <p className="text-[#655752]">
          Vendor belum mengirim penawaran untuk inquiry ini.
        </p>
      </motion.div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap gap-4 text-sm"
      >
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-[#496455] to-[#5a7a6a]" />
          <span className="text-[#655752]">Harga Terbaik</span>
        </div>
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#c78a41]" />
          <span className="text-[#655752]">Rating Tertinggi</span>
        </div>
      </motion.div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[rgba(32,24,22,0.12)]">
              <th className="text-left p-4 font-semibold text-[#201816]">Vendor</th>
              <th className="text-left p-4 font-semibold text-[#201816]">Harga</th>
              <th className="text-left p-4 font-semibold text-[#201816]">Rating</th>
              <th className="text-left p-4 font-semibold text-[#201816]">Waktu Respons</th>
              <th className="text-left p-4 font-semibold text-[#201816]">Berlaku Hingga</th>
              <th className="text-left p-4 font-semibold text-[#201816]">Deskripsi</th>
              <th className="text-center p-4 font-semibold text-[#201816]">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {quotes.map((quote, index) => {
                const isBestValue = bestValueQuote?.id === quote.id;
                const isTopRated = topRatedQuote?.id === quote.id;
                const isSelected = quote.id === selectedQuoteId;
                const isHovered = quote.id === hoveredQuoteId;
                const validityStatus = getValidityStatus(quote.validUntil);

                return (
                  <motion.tr
                    key={quote.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.1 }}
                    onMouseEnter={() => setHoveredQuoteId(quote.id)}
                    onMouseLeave={() => setHoveredQuoteId(null)}
                    className={`border-b border-[rgba(32,24,22,0.08)] transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[rgba(184,92,56,0.08)]'
                        : isHovered
                        ? 'bg-[rgba(255,251,245,0.72)]'
                        : 'bg-transparent'
                    } ${validityStatus.variant === 'expired' ? 'opacity-50' : ''}`}
                    onClick={() => handleSelectQuote(quote.id)}
                  >
                    {/* Vendor */}
                    <td className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-[#201816]">
                              {quote.vendor.name}
                            </span>
                            <div className="flex gap-1">
                              {isBestValue && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="px-2 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-[#496455] to-[#5a7a6a] text-white flex items-center gap-1"
                                >
                                  <TrendingDown className="w-3 h-3" />
                                  Terbaik
                                </motion.div>
                              )}
                              {isTopRated && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="px-2 py-0.5 rounded-full text-xs font-medium bg-[#c78a41] text-white flex items-center gap-1"
                                >
                                  <Award className="w-3 h-3" />
                                  Top
                                </motion.div>
                              )}
                            </div>
                          </div>
                          <div className="text-sm text-[#655752]">
                            {quote.vendor.categoryName} • {quote.vendor.city}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-[#b85c38]" />
                        <span className="font-bold text-lg text-[#201816]">
                          {formatCurrency(quote.price)}
                        </span>
                      </div>
                    </td>

                    {/* Rating */}
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-[#c78a41] fill-[#c78a41]" />
                        <span className="font-semibold text-[#201816]">
                          {quote.vendor.rating?.toFixed(1) || 'N/A'}
                        </span>
                      </div>
                    </td>

                    {/* Response Time */}
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-sm text-[#655752]">
                        <Clock className="w-4 h-4" />
                        <span>{formatResponseTime(quote.responseTime)}</span>
                      </div>
                    </td>

                    {/* Validity */}
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                          validityStatus.variant === 'expired'
                            ? 'bg-red-100 text-red-700'
                            : validityStatus.variant === 'urgent'
                            ? 'bg-orange-100 text-orange-700'
                            : validityStatus.variant === 'warning'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        <AlertCircle className="w-3 h-3" />
                        {validityStatus.label}
                      </span>
                    </td>

                    {/* Description */}
                    <td className="p-4">
                      <p className="text-sm text-[#655752] line-clamp-2 max-w-xs">
                        {quote.description}
                      </p>
                    </td>

                    {/* Action */}
                    <td className="p-4">
                      <div className="flex justify-center">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectQuote(quote.id);
                          }}
                          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                            isSelected
                              ? 'bg-[#b85c38] text-white shadow-lg'
                              : 'border border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.45)] text-[#201816] hover:bg-[rgba(255,251,245,0.72)]'
                          }`}
                        >
                          {isSelected ? (
                            <span className="flex items-center gap-1">
                              <Check className="w-4 h-4" />
                              Dipilih
                            </span>
                          ) : (
                            'Pilih'
                          )}
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}
