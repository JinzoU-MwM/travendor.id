'use client';

import { useInquiryRealtime } from '@/hooks/useWebSocket';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { TypingIndicator } from './TypingIndicator';

interface RealtimeInquiryChatProps {
  inquiryId: string;
  userId: string;
  initialMessages?: any[];
  getUserNames?: (userIds: string[]) => string[];
}

export function RealtimeInquiryChat({
  inquiryId,
  userId,
  initialMessages = [],
  getUserNames = (ids) => ids,
}: RealtimeInquiryChatProps) {
  const {
    messages,
    typingUsers,
    sendMessage,
    startTyping,
    isConnected,
  } = useInquiryRealtime(inquiryId, userId);

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-4" />
        <p className="text-gray-500">Menghubungkan ke chat real-time...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow">
      {/* Connection Status */}
      <div className="flex items-center justify-between px-4 py-2 border-b">
        <span className="text-sm text-gray-600">
          {isConnected ? '🟢 Terhubung' : '🔴 Terputus'}
        </span>
      </div>

      {/* Messages */}
      <MessageList
        messages={messages}
        currentUserId={userId}
        className="flex-1 p-4"
      />

      {/* Typing Indicator */}
      <TypingIndicator userIds={typingUsers} getUserNames={getUserNames} />

      {/* Message Input */}
      <MessageInput
        onSendMessage={sendMessage}
        onTypingStart={startTyping}
        onTypingStop={() => {}} // Handled by timeout in hook
        disabled={!isConnected}
      />
    </div>
  );
}
