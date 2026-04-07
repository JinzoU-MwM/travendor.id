import { Test, TestingModule } from '@nestjs/testing';
import { WsAuthGuard } from './ws-auth.guard';
import { Socket } from 'socket.io';
import { ExecutionContext } from '@nestjs/common';

// Mock the auth module functions
jest.mock('../../lib/auth', () => ({
  getViewerContext: jest.fn(),
}));

describe('WsAuthGuard', () => {
  let guard: WsAuthGuard;
  let mockAuthService: any;

  beforeEach(async () => {
    mockAuthService = {
      validateToken: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WsAuthGuard,
        {
          provide: 'AuthService',
          useValue: mockAuthService,
        },
      ],
    }).compile();

    guard = module.get<WsAuthGuard>(WsAuthGuard);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should allow connection with valid token', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
    };

    const mockSocket = {
      handshake: {
        auth: {
          token: 'valid-token',
        },
      },
      data: {},
    } as unknown as Socket;

    const mockContext = {
      switchToWs: () => ({
        getClient: () => mockSocket,
      }),
    } as unknown as ExecutionContext;

    mockAuthService.validateToken.mockResolvedValue(mockUser);

    const result = await guard.canActivate(mockContext);

    expect(result).toBe(true);
    expect(mockSocket.data.user).toEqual(mockUser);
    expect(mockAuthService.validateToken).toHaveBeenCalledWith('valid-token');
  });

  it('should deny connection without token', async () => {
    const mockSocket = {
      handshake: {
        auth: {},
      },
      data: {},
    } as unknown as Socket;

    const mockContext = {
      switchToWs: () => ({
        getClient: () => mockSocket,
      }),
    } as unknown as ExecutionContext;

    mockAuthService.validateToken.mockResolvedValue(null);

    await expect(guard.canActivate(mockContext)).rejects.toThrow('Token not provided');
  });

  it('should deny connection with invalid token', async () => {
    const mockSocket = {
      handshake: {
        auth: {
          token: 'invalid-token',
        },
      },
      data: {},
    } as unknown as Socket;

    const mockContext = {
      switchToWs: () => ({
        getClient: () => mockSocket,
      }),
    } as unknown as ExecutionContext;

    mockAuthService.validateToken.mockResolvedValue(null);

    await expect(guard.canActivate(mockContext)).rejects.toThrow('Invalid token');
  });

  it('should handle authentication service errors', async () => {
    const mockSocket = {
      handshake: {
        auth: {
          token: 'error-token',
        },
      },
      data: {},
    } as unknown as Socket;

    const mockContext = {
      switchToWs: () => ({
        getClient: () => mockSocket,
      }),
    } as unknown as ExecutionContext;

    mockAuthService.validateToken.mockRejectedValue(new Error('Service error'));

    await expect(guard.canActivate(mockContext)).rejects.toThrow('Authentication failed');
  });
});
