const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: 'alive' }));
});

server.listen(5000, () => {
  console.log('Test server running on 5000');
  setTimeout(() => process.exit(0), 2000);
});
