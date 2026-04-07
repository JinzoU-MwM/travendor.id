'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useBrowserNotifications } from '@/hooks/useBrowserNotifications';
import { browserNotifications } from '@/lib/notifications/browser-notifications';

interface NotificationBellProps {
  unreadCount: number;
  onOpen?: () => void;
}

export function NotificationBell({ unreadCount, onOpen }: NotificationBellProps) {
  const { permission, requestPermission } = useBrowserNotifications();
  const [showRequestPrompt, setShowRequestPrompt] = useState(false);

  useEffect(() => {
    // Show request prompt if permission is default and user has unread notifications
    if (permission === 'default' && unreadCount > 0) {
      setShowRequestPrompt(true);
    }
  }, [permission, unreadCount]);

  const handleRequestPermission = async () => {
    const granted = await requestPermission();
    setShowRequestPrompt(false);
    if (granted) {
      // Show a test notification
      browserNotifications.show({
        title: 'Notifikasi Diaktifkan',
        body: 'Anda akan menerima notifikasi untuk pembaruan penting.',
      });
    }
  };

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={onOpen}
        className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
        aria-label={`Notifikasi ${unreadCount > 0 ? `(${unreadCount} belum dibaca)` : ''}`}
      >
        <Bell className="w-6 h-6" />

        {/* Unread Badge */}
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.div>
        )}
      </button>

      {/* Permission Request Prompt */}
      <AnimatePresence>
        {showRequestPrompt && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-12 right-0 w-72 bg-white rounded-lg shadow-lg p-4 z-50"
          >
            <p className="text-sm text-gray-700 mb-3">
              Aktifkan notifikasi untuk tetap update dengan inquiry dan pesan baru.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleRequestPermission}
                className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Aktifkan
              </button>
              <button
                onClick={() => setShowRequestPrompt(false)}
                className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Nanti
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
