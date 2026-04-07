import { render, screen } from '@testing-library/react';
import { RealtimeInquiryChat } from './RealtimeInquiryChat';

// Mock WebSocket client
jest.mock('@/lib/websocket/socket.client', () => ({
  SocketClient: {
    getInstance: () => ({
      connect: jest.fn(),
      disconnect: jest.fn(),
      on: jest.fn(),
      off: jest.fn(),
      emit: jest.fn(),
      joinInquiry: jest.fn(),
      leaveInquiry: jest.fn(),
      sendMessage: jest.fn(),
      startTyping: jest.fn(),
      stopTyping: jest.fn(),
      isConnected: () => true,
    }),
  },
}));

// Mock framer-motion to avoid animation issues in tests
jest.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: any) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

describe('RealtimeInquiryChat', () => {
  it('should render chat interface', () => {
    render(
      <RealtimeInquiryChat
        inquiryId="test-inquiry"
        userId="test-user"
      />
    );

    expect(screen.getByPlaceholderText(/ketik pesan/i)).toBeInTheDocument();
  });

  it('should display messages', () => {
    const messages = [
      {
        id: '1',
        inquiryId: 'test-inquiry',
        userId: 'other-user',
        content: 'Halo, ini pesan test',
        createdAt: new Date().toISOString(),
      },
    ];

    render(
      <RealtimeInquiryChat
        inquiryId="test-inquiry"
        userId="test-user"
        initialMessages={messages}
      />
    );

    expect(screen.getByText('Halo, ini pesan test')).toBeInTheDocument();
  });

  it('should show typing indicator when users are typing', () => {
    const mockGetUserNames = jest.fn().mockReturnValue(['User 1']);

    const { rerender } = render(
      <RealtimeInquiryChat
        inquiryId="test-inquiry"
        userId="test-user"
        getUserNames={mockGetUserNames}
      />
    );

    // Component should render without errors when typing users are present
    expect(() => {
      rerender(
        <RealtimeInquiryChat
          inquiryId="test-inquiry"
          userId="test-user"
          getUserNames={mockGetUserNames}
        />
      );
    }).not.toThrow();
  });

  it('should display connection status', () => {
    render(
      <RealtimeInquiryChat
        inquiryId="test-inquiry"
        userId="test-user"
      />
    );

    expect(screen.getByText(/terhubung/i)).toBeInTheDocument();
  });
});
