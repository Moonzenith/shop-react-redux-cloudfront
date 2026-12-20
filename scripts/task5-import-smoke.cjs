const { createServer } = require('vite');
const { execFileSync } = require('node:child_process');
const origin = 'http://127.0.0.1:4173';

(async () => {
  const server = await createServer({
    server: { host: '127.0.0.1', port: 4173, strictPort: true, cors: false },
    plugins: [{
      name: 'local-import-test',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = new URL(req.url, origin);
          if (url.pathname !== '/__lab/import') return next();
          res.setHeader('Cache-Control', 'no-store');
          if (req.method !== 'GET' || req.headers.host !== '127.0.0.1:4173' ||
              req.headers['sec-fetch-site'] !== 'same-origin') {
            res.statusCode = 403;
            return res.end('Local browser only');
          }
          const name = url.searchParams.get('name') || '';
          if (!/^[a-z0-9][a-z0-9_-]{0,99}\.csv$/i.test(name)) {
            res.statusCode = 400;
            return res.end('Invalid CSV filename');
          }
          try {
            const c = JSON.parse(execFileSync('aws', [
              'configure', 'export-credentials', '--profile', process.env.CLOUDX_LAB_AWS_PROFILE || 'default', '--format', 'process'
            ], { timeout: 10000 }));
            const config = [
              `user = "${c.AccessKeyId}:${c.SecretAccessKey}"`,
              ...(c.SessionToken ? [`header = "x-amz-security-token: ${c.SessionToken}"`] : [])
            ].join('\n') + '\n';
            const endpoint = new URL('https://57xj50yfoe.execute-api.us-east-1.amazonaws.com/task5/import');
            endpoint.searchParams.set('name', name);
            const signedUrl = execFileSync('curl', [
              '-fsS', '--max-time', '15', '--config', '-', '--aws-sigv4',
              'aws:amz:us-east-1:execute-api', endpoint.href
            ], { input: config, encoding: 'utf8' });
            res.setHeader('Content-Type', 'text/plain');
            return res.end(signedUrl);
          } catch {
            res.statusCode = 502;
            return res.end('Could not request upload URL');
          }
        });
      }
    }]
  });
  await server.listen();
  server.printUrls();
})().catch(() => { console.error('No arrancó Vite. Revisa si el puerto 4173 está ocupado.'); process.exitCode = 1; });
