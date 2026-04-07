import { Test, TestingModule } from '@nestjs/testing';
import { MessageService } from './message.service';

// Mock the prisma module
jest.mock('../../lib/prisma', () => ({
  prisma: {
    message: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  },
}));

describe('MessageService', () => {
  let service: MessageService;
  let mockPrisma: any;

  beforeEach(async () => {
    // Dynamic import to get mocked prisma
    const { prisma } = require('../../lib/prisma');
    mockPrisma = prisma;

    // Clear all mocks before each test
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [MessageService],
    }).compile();

    service = module.get<MessageService>(MessageService);
  });

  it('should create a message', async () => {
    const mockMessage = {
      id: 'msg1',
      inquiryId: 'inq1',
      senderId: 'user1',
      content: 'Test message',
      type: 'text',
      read: false,
      createdAt: new Date(),
      sender: {
        id: 'user1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'BUYER',
      },
    };

    jest.spyOn(prisma.message, 'create').mockResolvedValue(mockMessage);

    const result = await service.createMessage({
      inquiryId: 'inq1',
      senderId: 'user1',
      content: 'Test message',
    });

    expect(result).toEqual(mockMessage);
    expect(prisma.message.create).toHaveBeenCalledWith({
      data: {
        inquiryId: 'inq1',
        senderId: 'user1',
        content: 'Test message',
        type: 'text',
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
  });

  it('should get messages for inquiry', async () => {
    const mockMessages = [
      {
        id: 'msg1',
        content: 'Message 1',
        inquiryId: 'inq1',
        senderId: 'user1',
        type: 'text',
        read: false,
        createdAt: new Date(),
        sender: {
          id: 'user1',
          name: 'Test User',
          email: 'test@example.com',
          role: 'BUYER',
        },
      },
      {
        id: 'msg2',
        content: 'Message 2',
        inquiryId: 'inq1',
        senderId: 'user2',
        type: 'text',
        read: false,
        createdAt: new Date(),
        sender: {
          id: 'user2',
          name: 'Test User 2',
          email: 'test2@example.com',
          role: 'VENDOR',
        },
      },
    ];

    jest.spyOn(prisma.message, 'findMany').mockResolvedValue(mockMessages);

    const result = await service.getInquiryMessages('inq1');

    expect(result).toEqual(mockMessages);
    expect(prisma.message.findMany).toHaveBeenCalledWith({
      where: { inquiryId: 'inq1' },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });
  });

  it('should mark message as read', async () => {
    const mockMessage = {
      id: 'msg1',
      inquiryId: 'inq1',
      senderId: 'user1',
      content: 'Test message',
      type: 'text',
      read: true,
      readAt: new Date(),
      createdAt: new Date(),
    };

    jest.spyOn(prisma.message, 'update').mockResolvedValue(mockMessage);

    const result = await service.markMessageAsRead('msg1', 'user2');

    expect(result).toEqual(mockMessage);
    expect(prisma.message.update).toHaveBeenCalledWith({
      where: { id: 'msg1' },
      data: {
        read: true,
        readAt: expect.any(Date),
      },
    });
  });

  it('should get unread message count', async () => {
    jest.spyOn(prisma.message, 'count').mockResolvedValue(5);

    const result = await service.getUnreadMessageCount('inq1', 'user1');

    expect(result).toBe(5);
    expect(prisma.message.count).toHaveBeenCalledWith({
      where: {
        inquiryId: 'inq1',
        senderId: { not: 'user1' },
        read: false,
      },
    });
  });
});
