# Real-time Features

This guide explains how to use and configure real-time features in the Travendor platform.

## Features

### Real-time Messaging
- Instant message delivery in inquiry threads
- Typing indicators
- Read receipts
- Message history
- Offline message queuing

### Presence Tracking
- Online/offline status
- Last seen timestamps
- Typing indicators
- Concurrent session management

### Push Notifications
- Browser notifications
- Notification preferences
- Notification history
- Unread badges

### Live Dashboard
- Real-time statistics
- Active user counts
- Inquiry metrics
- Platform health

## Configuration

See [Environment Configuration](./environment-configuration.md) for setup details.

## Usage

### Real-time Messaging

```tsx
import { RealtimeInquiryChat } from '@/components/inquiry/RealtimeInquiryChat';

<RealtimeInquiryChat
  inquiryId="inquiry-123"
  userId="user-456"
  initialMessages={messages}
/>
```

### Browser Notifications

```tsx
import { useBrowserNotifications } from '@/hooks/useBrowserNotifications';

function MyComponent() {
  const { show, requestPermission } = useBrowserNotifications();

  const handleNotify = () => {
    show({
      title: 'Inquiry Baru',
      body: 'Anda menerima inquiry baru dari buyer.',
    });
  };

  return <button onClick={handleNotify}>Kirim Notifikasi Test</button>;
}
```

### Live Dashboard

```tsx
import { LiveStats } from '@/components/dashboard/LiveStats';

function Dashboard() {
  return <LiveStats />;
}
```

## WebSocket Events

### Client to Server Events

- `join:inquiry` - Join an inquiry room
- `leave:inquiry` - Leave an inquiry room
- `message:send` - Send a message
- `message:read` - Mark message as read
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator
- `presence:get` - Get user presence
- `notifications:get` - Get user notifications
- `notifications:mark-read` - Mark notification as read
- `dashboard:stats:get` - Get dashboard statistics

### Server to Client Events

- `message:new` - New message received
- `message:read` - Message read receipt
- `typing:start` - User started typing
- `typing:stop` - User stopped typing
- `presence:online` - User came online
- `presence:offline` - User went offline
- `presence:away` - User set to away
- `notification:new` - New notification
- `dashboard:stats` - Updated dashboard statistics
- `error` - Error occurred

## Namespaces

### Main Namespace (`/`)
Default WebSocket connection for general messaging.

### Presence Namespace (`/presence`)
User presence and online status tracking.

### Notifications Namespace (`/notifications`)
Push notification delivery and management.

### Dashboard Namespace (`/dashboard`)
Live dashboard statistics and metrics.

## Troubleshooting

### Connection Issues

1. Check Redis is running
2. Verify API server is running
3. Check firewall allows WebSocket connections
4. Verify authentication token is valid

### Message Delivery Issues

1. Check user is connected to correct room
2. Verify message was saved to database
3. Check browser console for errors
4. Verify Redis pub/sub is working

### Notification Issues

1. Check browser notification permissions
2. Verify notification service is running
3. Check user notification settings
4. Test with browser DevTools Application tab
