'use client';

import { AnimatePresence, motion } from 'framer-motion';

interface TypingIndicatorProps {
  userIds: string[];
  getUserNames: (userIds: string[]) => string[];
}

export function TypingIndicator({ userIds, getUserNames }: TypingIndicatorProps) {
  if (userIds.length === 0) return null;

  const names = getUserNames(userIds);
  const text =
    names.length === 1
      ? `${names[0]} sedang mengetik...`
      : names.length === 2
      ? `${names.join(' dan ')} sedang mengetik...`
      : `${names[0]} dan ${names.length - 1} lainnya sedang mengetik...`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="flex items-center gap-2 text-sm text-gray-500 px-4 py-2"
      >
        <div className="flex gap-1">
          <span
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: '150ms' }}
          />
          <span
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: '300ms' }}
          />
        </div>
        <span>{text}</span>
      </motion.div>
    </AnimatePresence>
  );
}
