'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, MessageSquare, DollarSign, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

interface BuyerStats {
  activeInquiries: number;
  newMessages: number;
  pendingQuotes: number;
  closedDeals: number;
}

interface BuyerDashboardStatsProps {
  userId?: string;
  className?: string;
}

export function BuyerDashboardStats({
  userId,
  className = '',
}: BuyerDashboardStatsProps) {
  const [stats, setStats] = useState<BuyerStats>({
    activeInquiries: 0,
    newMessages: 0,
    pendingQuotes: 0,
    closedDeals: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, [userId]);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/workspaces/buyer/stats');

      if (!response.ok) {
        throw new Error('Gagal memuat statistik');
      }

      const data = await response.json();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
      // Set default values on error
      setStats({
        activeInquiries: 0,
        newMessages: 0,
        pendingQuotes: 0,
        closedDeals: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const statsCards = [
    {
      label: 'Inquiry Aktif',
      value: stats.activeInquiries,
      icon: FileText,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      description: 'Permintaan penawaran yang sedang berjalan',
    },
    {
      label: 'Pesan Baru',
      value: stats.newMessages,
      icon: MessageSquare,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      description: 'Pesan belum dibaca dari vendor',
    },
    {
      label: 'Penawaran Menunggu',
      value: stats.pendingQuotes,
      icon: DollarSign,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-600',
      description: 'Penawaran vendor yang perlu ditinjau',
    },
    {
      label: 'Deals Tertutup',
      value: stats.closedDeals,
      icon: CheckCircle,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      description: 'Kesepakatan yang sudah berhasil',
    },
  ];

  if (isLoading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
        {[1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-xl border border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.54)] backdrop-blur-sm"
          >
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 text-[#b85c38] animate-spin" />
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className={`py-8 ${className}`}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 max-w-md"
        >
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-red-700 font-medium">Gagal memuat statistik</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
          <button
            onClick={fetchStats}
            className="px-4 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors text-sm font-medium"
          >
            Coba Lagi
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {statsCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="group relative p-6 rounded-xl border border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.54)] backdrop-blur-sm hover:bg-[rgba(255,251,245,0.72)] hover:border-[#b85c38] hover:shadow-lg transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-[#655752] mb-2">
                  {card.label}
                </p>
                <motion.p
                  key={card.value}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  className="text-3xl font-bold text-[#201816]"
                >
                  {card.value.toLocaleString('id-ID')}
                </motion.p>
                <p className="text-xs text-[#655752] mt-2 line-clamp-2">
                  {card.description}
                </p>
              </div>
              <div className={`${card.bgColor} p-3 rounded-xl group-hover:${card.color} transition-colors duration-300`}>
                <Icon className={`w-6 h-6 ${card.textColor} group-hover:text-white transition-colors duration-300`} />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
