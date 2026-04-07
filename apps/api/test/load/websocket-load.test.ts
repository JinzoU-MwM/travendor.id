import { io, Socket } from 'socket.io-client';

async function loadTest() {
  const clients: Socket[] = [];
  const clientCount = 1000;
  const messagesPerClient = 10;

  console.log(`Creating ${clientCount} WebSocket clients...`);

  // Create clients
  for (let i = 0; i < clientCount; i++) {
    const client = io('http://localhost:4000', {
      auth: { token: 'test-token' },
      transports: ['websocket'],
    });

    await new Promise((resolve) => {
      client.on('connect', resolve);
      client.on('connect_error', (error) => {
        console.error(`Client ${i} failed to connect:`, error.message);
        resolve(null);
      });
    });

    clients.push(client);
  }

  console.log('All clients connected');

  // Send messages
  const startTime = Date.now();

  for (const client of clients) {
    for (let i = 0; i < messagesPerClient; i++) {
      client.emit('message:send', {
        inquiryId: 'test-inquiry',
        content: `Test message ${i}`,
      });
    }
  }

  const endTime = Date.now();
  const duration = endTime - startTime;
  const totalMessages = clientCount * messagesPerClient;
  const messagesPerSecond = (totalMessages / duration) * 1000;

  console.log(`Load test complete:`);
  console.log(`  Clients: ${clientCount}`);
  console.log(`  Total messages: ${totalMessages}`);
  console.log(`  Duration: ${duration}ms`);
  console.log(`  Messages/second: ${messagesPerSecond.toFixed(2)}`);

  // Disconnect all clients
  clients.forEach((client) => client.disconnect());
}

loadTest().catch(console.error);
