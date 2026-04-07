'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, MessageSquare, FileText, Store } from 'lucide-react';
import { SocketClient } from '@/lib/websocket/socket.client';

interface DashboardStats {
  activeUsers: number;
  todayInquiries: number;
  unreadMessages: number;
  onlineVendors: number;
}

export function LiveStats() {
  const [stats, setStats] = useState<DashboardStats>({
    activeUsers: 0,
    todayInquiries: 0,
    unreadMessages: 0,
    onlineVendors: 0,
  });
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    // Connect to dashboard WebSocket namespace
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
    const socket = (SocketClient as any).io(`${wsUrl}/dashboard`, {
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      setIsLive(true);
      console.log('Connected to dashboard stats');
    });

    socket.on('disconnect', () => {
      setIsLive(false);
    });

    socket.on('dashboard:stats', (newStats: DashboardStats) => {
      setStats(newStats);
    });

    // Request initial stats
    socket.emit('dashboard:stats:get');

    return () => {
      socket.disconnect();
    };
  }, []);

  const statsCards = [
    {
      label: 'Pengguna Aktif',
      value: stats.activeUsers,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      label: 'Inquiry Hari Ini',
      value: stats.todayInquiries,
      icon: FileText,
      color: 'bg-green-500',
    },
    {
      label: 'Pesan Belum Dibaca',
      value: stats.unreadMessages,
      icon: MessageSquare,
      color: 'bg-yellow-500',
    },
    {
      label: 'Vendor Online',
      value: stats.onlineVendors,
      icon: Store,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statsCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <motion.p
                  key={card.value}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  className="text-2xl font-bold"
                >
                  {card.value.toLocaleString()}
                </motion.p>
              </div>
              <div className={`${card.color} p-3 rounded-full`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
            {isLive && (
              <div className="mt-2 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs text-gray-400">Live</span>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
