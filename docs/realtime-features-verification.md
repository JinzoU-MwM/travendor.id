# Real-time Features Verification Checklist

## Manual Testing Checklist

### Connection & Authentication
- [ ] WebSocket connection establishes
- [ ] JWT authentication works
- [ ] Unauthorized connections are rejected
- [ ] Token refresh works correctly

### Real-time Messaging
- [ ] Messages are delivered instantly
- [ ] Message history loads correctly
- [ ] Read receipts work
- [ ] Typing indicators appear/disappear

### Presence Tracking
- [ ] Online status updates immediately
- [ ] Offline status appears on disconnect
- [ ] Multiple concurrent connections work
- [ ] Away status can be set

### Notifications
- [ ] Browser notifications are received
- [ ] Notification permissions work
- [ ] Notification badge counts are accurate
- [ ] Notifications can be marked as read

### Dashboard Statistics
- [ ] Live stats update every 30 seconds
- [ ] Active user counts are accurate
- [ ] Inquiry counts are real-time
- [ ] Reconnection works after disconnect

### Performance
- [ ] Connection time < 2 seconds
- [ ] Message delivery < 500ms
- [ ] Can handle 100+ concurrent connections
- [ ] Memory usage is stable

## Success Criteria

✅ All manual tests pass
✅ Performance targets met
✅ No console errors
✅ Smooth user experience
