import { Test, TestingModule } from '@nestjs/testing';
import { TypingService } from './typing.service';
import { SocketService } from './socket.service';

describe('TypingService', () => {
  let service: TypingService;
  let mockSocketService: Partial<SocketService>;

  beforeEach(async () => {
    mockSocketService = {
      emitToInquiry: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TypingService,
        {
          provide: SocketService,
          useValue: mockSocketService,
        },
      ],
    }).compile();

    service = module.get<TypingService>(TypingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should track typing users', () => {
    service.setTyping('inquiry1', 'user1');
    const typingUsers = service.getTypingUsers('inquiry1');

    expect(typingUsers).toContain('user1');
    expect(mockSocketService.emitToInquiry).toHaveBeenCalledWith(
      'inquiry1',
      'typing:start',
      expect.objectContaining({
        inquiryId: 'inquiry1',
        userId: 'user1',
      })
    );
  });

  it('should remove typing users', () => {
    service.setTyping('inquiry1', 'user1');
    service.removeTyping('inquiry1', 'user1');
    const typingUsers = service.getTypingUsers('inquiry1');

    expect(typingUsers).not.toContain('user1');
    expect(mockSocketService.emitToInquiry).toHaveBeenCalledWith(
      'inquiry1',
      'typing:stop',
      expect.objectContaining({
        inquiryId: 'inquiry1',
        userId: 'user1',
      })
    );
  });

  it('should get typing state for user', () => {
    service.setTyping('inquiry1', 'user1');
    const isTyping = service.getTypingState('inquiry1', 'user1');

    expect(isTyping).toBe(true);
  });

  it('should return empty array for inquiry with no typing users', () => {
    const typingUsers = service.getTypingUsers('inquiry1');
    expect(typingUsers).toEqual([]);
  });

  it('should handle multiple users typing in same inquiry', () => {
    service.setTyping('inquiry1', 'user1');
    service.setTyping('inquiry1', 'user2');

    const typingUsers = service.getTypingUsers('inquiry1');
    expect(typingUsers).toHaveLength(2);
    expect(typingUsers).toContain('user1');
    expect(typingUsers).toContain('user2');
  });

  it('should handle same user typing in multiple inquiries', () => {
    service.setTyping('inquiry1', 'user1');
    service.setTyping('inquiry2', 'user1');

    expect(service.getTypingState('inquiry1', 'user1')).toBe(true);
    expect(service.getTypingState('inquiry2', 'user1')).toBe(true);
  });

  it('should auto-remove typing after timeout', (done) => {
    jest.useFakeTimers();

    service.setTyping('inquiry1', 'user1');

    // Should be typing immediately
    expect(service.getTypingState('inquiry1', 'user1')).toBe(true);

    // Fast-forward past the TYPING_TIMEOUT (3000ms)
    jest.advanceTimersByTime(3100);

    // Should no longer be typing after timeout
    setTimeout(() => {
      expect(service.getTypingState('inquiry1', 'user1')).toBe(false);
      done();
    }, 100);

    jest.runAllTimers();
    jest.useRealTimers();
  });
});
