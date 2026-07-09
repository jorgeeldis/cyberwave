export default {
  '/ws': {
    target: 'ws://localhost:8000',
    ws: true,
    changeOrigin: true,
    configure: (proxy) => {
      proxy.on('error', (err) => {
        if (err.code !== 'ECONNABORTED') console.error('[ws proxy]', err);
      });
    }
  },
  '/api': {
    target: 'http://localhost:8000',
    changeOrigin: true,
    configure: (proxy) => {
      proxy.on('error', (err, req, res) => {
        if (err.code !== 'ECONNABORTED') console.error('[api proxy]', err);
      });
    }
  }
};
