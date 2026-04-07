# Testing Guide

## Unit Tests

Run unit tests for WebSocket components:

```bash
# Backend tests
pnpm test --filter @travendor/api

# Frontend tests
pnpm test --filter @travendor/web
```

## Manual Testing

### Test Real-time Messaging

1. Open two browser windows
2. Log in as different users
3. Navigate to the same inquiry
4. Send messages between users
5. Verify instant delivery

### Test Typing Indicators

1. Start typing in one window
2. Verify typing indicator appears in other window
3. Stop typing
4. Verify indicator disappears

### Test Presence

1. Open application in multiple tabs
2. Log in as same user
3. Verify presence status
4. Close tabs and verify offline status

### Test Notifications

1. Enable browser notifications
2. Trigger a notification event
3. Verify notification appears
4. Click notification and verify navigation

### Test Dashboard

1. Open dashboard page
2. Verify live statistics appear
3. Check for real-time updates
4. Verify connection status indicator

## Troubleshooting

### WebSocket Connection Failures

Check:
1. Redis is running: `redis-cli ping`
2. API server is running
3. Firewall allows WebSocket connections
4. Authentication token is valid
5. Browser console for errors

### Message Delivery Issues

Check:
1. User is connected to correct room
2. Message was saved to database
3. No errors in browser console
4. Redis pub/sub is working: `redis-cli PUBSUB CHANNELS`

### Performance Issues

Check:
1. Redis memory usage: `redis-cli INFO memory`
2. Database connection pool
3. WebSocket connection count
4. Network latency

## Development Setup

### Local Development

1. Start Redis:
   ```bash
   docker run -d -p 6379:6379 redis:7-alpine
   ```

2. Start API server:
   ```bash
   pnpm dev:api
   ```

3. Start web server:
   ```bash
   pnpm dev:web
   ```

4. Test WebSocket connection:
   - Open browser DevTools
   - Navigate to Network tab
   - Filter by WS (WebSocket)
   - Verify connection to `ws://localhost:4000`

### Testing Commands

```bash
# Check Redis connection
redis-cli ping

# View active subscriptions
redis-cli PUBSUB CHANNELS

# View subscription counts
redis-cli PUBSUB NUMSUB inquiry:*

# Check memory usage
redis-cli INFO memory

# Monitor Redis commands
redis-cli MONITOR
```

## Debugging

### Enable Debug Logging

Set environment variable:
```bash
DEBUG=socket.io* pnpm dev:api
```

### Browser DevTools

1. Open DevTools (F12)
2. Go to Network tab
3. Filter by WS (WebSocket)
4. Select WebSocket connection
5. View messages in Messages tab

### Common Issues

#### Connection Drops

- Check internet connection
- Verify Redis is stable
- Check server logs for errors
- Verify keep-alive settings

#### Memory Leaks

- Monitor connection count
- Check for event listener leaks
- Verify cleanup on disconnect
- Profile memory usage

#### High CPU Usage

- Check message frequency
- Optimize database queries
- Implement rate limiting
- Scale horizontally

## Load Testing

### Manual Load Test

Create multiple connections:
```javascript
const io = require('socket.io-client');

for (let i = 0; i < 100; i++) {
  const socket = io('http://localhost:4000');
  socket.on('connect', () => {
    console.log(`Client ${i} connected`);
  });
}
```

### Performance Metrics

Monitor:
- Connection success rate
- Message delivery latency
- Memory usage
- CPU usage
- Network bandwidth

## Production Monitoring

### Key Metrics

- Active connections
- Messages per second
- Error rate
- Response time
- Resource utilization

### Alerting

Set up alerts for:
- High error rate
- Connection failures
- Memory usage
- CPU usage
- Redis issues
