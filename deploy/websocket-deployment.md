# WebSocket Deployment Guide

## Prerequisites
1. Redis server running
2. PostgreSQL database running
3. SSL certificate (for production)

## Deployment Steps

### 1. Environment Variables
Set these in production:
```bash
WEBSOCKET_ENABLED=true
REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
```

### 2. Deploy Services
```bash
docker-compose -f docker-compose.websocket.yml up -d
```

### 3. Configure Nginx
Use the provided nginx.websocket.conf configuration.

### 4. Verification
1. Check WebSocket connection in browser DevTools
2. Test messaging between users
3. Verify Redis pub/sub is working

## Monitoring
- Check active connections: `redis-cli PUBSUB CHANNELS`
- Monitor logs: `docker-compose logs -f api`
