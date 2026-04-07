# WebSocket Architecture

## Overview

Travendor uses NestJS WebSocket Gateway with Redis adapter for real-time features.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js Web   │    │  NestJS API +   │    │  Redis Pub/Sub  │
│                 │◄──►│  WebSocket GW   │◄──►│                 │
│  (apps/web)     │    │   (apps/api)    │    │   Message Broker│
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Components

### WebSocket Gateways

#### InquiryGateway
- **Namespace**: `/` (default)
- **Purpose**: Handles real-time messaging
- **Events**:
  - `join:inquiry` - Join inquiry room
  - `leave:inquiry` - Leave inquiry room
  - `message:send` - Send message
  - `message:read` - Mark message as read
  - `typing:start` - Start typing
  - `typing:stop` - Stop typing

#### PresenceGateway
- **Namespace**: `/presence`
- **Purpose**: Manages user presence
- **Events**:
  - `presence:get` - Get user presence
  - `presence:online-users` - Get online users
  - `presence:set-away` - Set away status

#### NotificationGateway
- **Namespace**: `/notifications`
- **Purpose**: Delivers push notifications
- **Events**:
  - `notifications:get` - Get notifications
  - `notifications:mark-read` - Mark as read
  - `notifications:mark-all-read` - Mark all as read
  - `notifications:unread-count` - Get unread count

#### DashboardGateway
- **Namespace**: `/dashboard`
- **Purpose**: Broadcasts live statistics
- **Events**:
  - `dashboard:stats:get` - Get current stats

### Services

#### SocketService
- Connection management
- Room-based messaging
- Broadcast functionality

#### MessageService
- Message persistence
- Read receipts
- Message history

#### TypingService
- Typing state management
- Auto-timeout after 3 seconds
- Multi-user typing support

#### PresenceService
- User online/offline tracking
- Concurrent connection management
- Last seen timestamps

#### NotificationService
- Notification creation and delivery
- Real-time push notifications
- Notification preferences

#### DashboardService
- Statistics calculation
- Periodic updates (30 seconds)
- Real-time broadcasting

## Scaling

The Redis adapter enables horizontal scaling across multiple API servers.

### Scaling Benefits

- **Load Distribution**: Multiple API servers handle connections
- **High Availability**: Failover support
- **Performance**: Reduced latency with geographic distribution
- **Reliability**: Message delivery guarantees

### Scaling Setup

1. Deploy multiple API server instances
2. Configure shared Redis instance
3. Enable sticky sessions in load balancer
4. Monitor connection distribution

## Security

### Authentication

- JWT authentication on connection
- User verification via WsAuthGuard
- Room-based authorization

### Authorization

- User can only join rooms they have access to
- Inquiry-specific permissions
- Role-based access control

### Data Protection

- Message validation
- Rate limiting
- Error handling
- Secure socket configuration

## Performance

### Optimization

- **Connection Pooling**: Reuse database connections
- **Message Batching**: Batch multiple updates
- **Caching**: Cache frequently accessed data
- **Lazy Loading**: Load messages on demand

### Monitoring

- Connection count tracking
- Message delivery metrics
- Error rate monitoring
- Performance profiling

## Data Flow

### Message Flow

1. Client sends message via WebSocket
2. Gateway validates and authenticates
3. MessageService persists to database
4. SocketService broadcasts to inquiry room
5. Redis adapter distributes across servers
6. All connected clients receive message

### Presence Flow

1. Client connects to presence namespace
2. Gateway authenticates user
3. PresenceService updates database
4. SocketService broadcasts presence change
5. All clients receive updated presence

## Database Schema

### Tables

- `messages` - Message storage
- `user_presence` - Presence tracking
- `notifications` - Notification storage

### Indexes

- Messages: `inquiryId`, `senderId`, `createdAt`
- Presence: `status`, `lastSeen`
- Notifications: `userId`, `read`, `createdAt`
