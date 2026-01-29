const express = require('express');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 8080;

// Serve static files
app.use(express.static(__dirname));

// Proxy to App1
const APP1_TARGET = process.env.APP1_TARGET || 'http://127.0.0.1:3001';
app.use('/api/app1', createProxyMiddleware({
  target: APP1_TARGET,
  changeOrigin: true,
  pathRewrite: { '^/api/app1': '' },
  logLevel: 'silent'
}));

// Proxy to App2
const APP2_TARGET = process.env.APP2_TARGET || 'http://127.0.0.1:3002';
app.use('/api/app2', createProxyMiddleware({
  target: APP2_TARGET,
  changeOrigin: true,
  pathRewrite: { '^/api/app2': '' },
  logLevel: 'silent'
}));

// Health check
app.get('/health', (req, res) => res.send('OK'));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🌐 Frontend + Proxy server listening on 0.0.0.0:${PORT}`);
});
