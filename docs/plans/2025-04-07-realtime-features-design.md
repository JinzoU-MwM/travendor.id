# Travendor Real-time Features Design Document

**Date:** 2025-04-07  
**Status:** Design Approved  
**Version:** 1.0

## Executive Summary

This document outlines the design and implementation strategy for adding comprehensive real-time features to the Travendor B2B marketplace platform. The implementation will include real-time messaging, push notifications, presence indicators, and live dashboard statistics using integrated NestJS WebSocket infrastructure.

## Problem Statement

Currently, Travendor users must refresh pages to see new inquiries, messages, and updates. This creates a disconnected user experience and slows down business communication between buyers and vendors. Real-time features will significantly improve user engagement and response times.

## Proposed Solution

Implement real-time features using NestJS WebSocket Gateway with Redis adapter for multi-server scalability. The solution will be integrated into the existing `apps/api` service, maintaining the current architecture while adding powerful real-time capabilities.

## Architecture Overview

### Technology Stack

- **WebSocket Framework:** NestJS WebSocket Gateway
- **Message Broker:** Redis Pub/Sub
- **Frontend Client:** Native WebSocket with React hooks
- **Authentication:** Existing JWT session tokens
- **Database:** PostgreSQL with additional real-time tables

### System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js Web   │    │  NestJS API +   │    │  Redis Pub/Sub  │
│                 │◄──►│  WebSocket GW   │◄──►│                 │
│  (apps/web)     │    │   (apps/api)    │    │   Message Broker│
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                       │                       │
        │                       │                       │
        └───────────────────────┴───────────────────────┘
                    PostgreSQL Database
```

## Core Components

### 1. Backend WebSocket Layer

**Location:** `apps/api/src/websocket/`

**Key Files:**
- `inquiry.gateway.ts` - Real-time inquiry messaging
- `notification.gateway.ts` - Push notification management
- `presence.gateway.ts` - User presence and typing indicators
- `dashboard.gateway.ts` - Live statistics broadcasting
- `services/socket.service.ts` - Connection management
- `services/presence.service.ts` - Presence state tracking

### 2. Frontend WebSocket Client

**Location:** `apps/web/lib/websocket/`

**Key Files:**
- `socket.client.ts` - WebSocket connection manager
- `hooks/useRealtimeInquiry.ts` - Real-time messaging hooks
- `hooks/usePresence.ts` - Presence tracking hooks
- `hooks/useNotifications.ts` - Notification hooks

### 3. Database Schema Extensions

**New Models:**
```prisma
model WebSocketConnection {
  id            String   @id
  socketId      String   @unique
  userId        String
  connectedAt   DateTime @default(now())
  lastHeartbeat DateTime @default(now())
  user          User     @relation(fields: [userId])
}

model Notification {
  id        String   @id
  userId    String
  type      String
  title     String
  message   String
  read      Boolean  @default(false)
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId])
}
```

## Feature Specifications

### 1. Real-time Messaging

**User Story:** As a buyer or vendor, I want to see messages instantly so I can respond quickly to business inquiries.

**Implementation:**
- WebSocket connections per inquiry thread
- Message delivery confirmation (ACK/NACK)
- Typing indicators (started/stopped events)
- Read receipts for message confirmation
- Offline message queuing during disconnections

**Events:**
```typescript
'message:new'    - New message in inquiry
'message:read'   - Message read confirmation
'typing:start'   - User started typing
'typing:stop'    - User stopped typing
```

### 2. Push Notifications

**User Story:** As a user, I want to receive browser notifications for important updates even when I'm not actively using the platform.

**Implementation:**
- Browser notification API integration
- Permission management UI
- Notification preferences per user type
- Badge counters for unread items
- Notification history and management

**Notification Types:**
- New inquiry received
- New message in existing inquiry
- Inquiry status changes
- Review received (for vendors)
- Platform announcements

### 3. Presence Indicators

**User Story:** As a user, I want to see when other users are online and typing so I know when to expect responses.

**Implementation:**
- Online/offline status indicators
- Last seen timestamps
- Typing indicators in inquiry threads
- Concurrent session management
- Mobile presence handling

**Presence States:**
- Online (active in last 5 minutes)
- Away (inactive 5-15 minutes)
- Offline (inactive 15+ minutes)
- Typing (currently composing message)

### 4. Live Dashboard Statistics

**User Story:** As an admin or vendor, I want to see real-time platform activity to monitor engagement and performance.

**Implementation:**
- Active user counts (buyers, vendors, total)
- New inquiry alerts and counters
- Message activity metrics
- Real-time platform health indicators
- Live inquiry status updates

**Dashboard Metrics:**
- Current active sessions
- Messages sent in last hour
- New inquiries today
- Average response times

## Technical Implementation

### WebSocket Events Architecture

**Connection Events:**
```typescript
// Client → Server
socket.emit('authenticate', { token })
socket.emit('join:inquiry', { inquiryId })
socket.emit('leave:inquiry', { inquiryId })

// Server → Client
socket.on('authenticated', { user, permissions })
socket.on('error', { message, code })
```

**Inquiry Events:**
```typescript
// Real-time messaging
socket.on('message:new', (data: Message) => void)
socket.on('message:updated', (data: Message) => void)
socket.on('typing:indicator', (data: TypingState) => void)
```

**Presence Events:**
```typescript
socket.on('presence:online', (data: UserPresence) => void)
socket.on('presence:offline', (data: UserPresence) => void)
socket.on('presence:typing', (data: TypingIndicator) => void)
```

### Redis Channel Structure

```
inquiry:{inquiry_id}         - Thread-specific messages
user:{user_id}               - User-specific notifications
presence:global              - Global presence updates
dashboard:stats              - Live statistics
notifications:broadcast      - Platform announcements
```

### Authentication Flow

1. **Connection:** Client establishes WebSocket connection
2. **Authentication:** Client sends JWT token via `authenticate` event
3. **Validation:** Gateway validates token using existing AuthService
4. **Room Assignment:** Socket joins user-specific and inquiry-specific rooms
5. **Presence Broadcast:** User's online status is broadcast to relevant users

### Message Delivery Guarantees

**ACK/NACK Protocol:**
```typescript
// Client sends message
socket.emit('message:send', { 
  inquiryId, content, type,
  id: clientMessageId 
})

// Server acknowledges
socket.emit('message:ack', { 
  clientMessageId, 
  serverMessageId,
  timestamp 
})
```

**Offline Message Handling:**
- Messages queued during disconnection
- Automatic delivery on reconnection
- Failed message retry mechanism
- User-visible pending message indicators

## Deployment Architecture

### Infrastructure Setup

**Nginx Configuration:**
```nginx
# WebSocket proxy configuration
location /ws/ {
    proxy_pass http://websocket_backend;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_read_timeout 3600s;
    proxy_send_timeout 3600s;
}
```

**Docker Services:**
- `web` - Next.js frontend (Port 3000)
- `api` - NestJS API + WebSocket Gateway (Port 4000)
- `redis` - Redis pub/sub broker (Port 6379)
- `postgres` - PostgreSQL database (Port 5432)

### Environment Configuration

```env
# WebSocket Configuration
WEBSOCKET_ENABLED=true
WEBSOCKET_PORT=4000
WEBSOCKET_PATH=/ws/

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Feature Flags
REALTIME_MESSAGING=true
REALTIME_NOTIFICATIONS=true
REALTIME_PRESENCE=true
REALTIME_DASHBOARD=true

# Performance Tuning
WS_HEARTBEAT_INTERVAL=30000
WS_MAX_HTTP_BUFFER_SIZE=1e6
WS_RECONNECT_DELAY=1000
WS_MAX_RECONNECT_ATTEMPTS=5
```

## Security Considerations

### Authentication & Authorization

- JWT token validation on every connection
- Room-based authorization checks
- Token refresh mechanism for long-lived connections
- Session termination on logout

### Data Privacy

- Message content validation and sanitization
- PII handling compliance
- GDPR-compliant data retention
- Encrypted WebSocket connections (WSS)

### Rate Limiting

- Per-connection message rate limits
- IP-based connection throttling
- Redis-based distributed rate limiting
- DDoS protection mechanisms

## Performance Optimization

### Connection Management

- Connection heartbeat interval: 30 seconds
- Automatic reconnection with exponential backoff
- Connection pooling for Redis
- Memory-efficient connection state

### Message Optimization

- Message compression for large payloads
- Binary data handling for files
- Efficient JSON serialization
- Message deduplication

### Caching Strategy

- Presence state caching (5-minute TTL)
- User profile caching
- Notification deduplication
- Cached dashboard statistics

## Testing Strategy

### Unit Testing

- WebSocket gateway event handlers
- Message validation and transformation
- Presence state management logic
- Notification queuing systems

### Integration Testing

- Multi-server Redis communication
- Authentication flow end-to-end
- Message persistence and delivery
- Cross-tab synchronization

### E2E Testing

- Real-time messaging workflows
- Notification delivery scenarios
- Connection recovery sequences
- Multi-user interaction testing

### Load Testing

- Target: 10,000 concurrent connections
- Message throughput benchmarks
- Redis pub/sub performance testing
- Memory usage under load

## Implementation Phases

### Phase 1: Foundation (Week 1-2)
- NestJS WebSocket gateway setup
- Redis adapter configuration
- Authentication middleware
- Basic connection management
- Frontend WebSocket client wrapper

### Phase 2: Core Messaging (Week 3-4)
- Real-time inquiry messaging
- Typing indicators
- Read receipts system
- Message persistence layer
- Frontend messaging UI components

### Phase 3: Presence & Notifications (Week 5-6)
- Presence tracking system
- Push notification infrastructure
- Browser notification integration
- Notification preferences UI
- Live dashboard statistics

### Phase 4: Polish & Testing (Week 7-8)
- Comprehensive testing
- Performance optimization
- Error handling refinement
- Documentation and deployment guides

## Success Metrics

### Technical Metrics
- WebSocket connection success rate > 99%
- Message delivery latency < 500ms
- Connection recovery time < 5 seconds
- Zero message loss during disconnections

### Business Metrics
- Increase in inquiry response rate by 40%
- Reduction in time-to-first-response by 60%
- Higher user engagement scores (+25%)
- Improved vendor satisfaction ratings

## Future Enhancements

- File sharing in real-time chats
- Voice/video call integration
- Mobile app real-time features
- AI-powered message suggestions
- Real-time analytics and insights
- Multi-language real-time translation

## Conclusion

This design provides a comprehensive, scalable, and secure foundation for adding real-time capabilities to the Travendor platform. The integrated WebSocket approach maintains architectural consistency while enabling powerful real-time features that will significantly improve user experience and business outcomes.

---

**Document Status:** Ready for Implementation Planning  
**Next Steps:** Invoke writing-plans skill to create detailed implementation plan