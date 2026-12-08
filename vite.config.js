import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

// Serve ./images and ./plan.jpg directly as /reference/... without duplicating user files
function serveReferenceMedia() {
  return {
    name: 'serve-reference-media',
    configureServer(server) {
      server.middlewares.use('/reference', (req, res, next) => {
        const cleanUrl = decodeURIComponent((req.url || '').split('?')[0]);
        if (cleanUrl === '/manifest.json') {
          const imgDir = path.resolve(process.cwd(), 'images');
          let files = [];
          if (fs.existsSync(imgDir)) {
            files = fs.readdirSync(imgDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
          }
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ plan: '/reference/plan.jpg', images: files.map((f) => `/reference/images/${f}`) }));
          return;
        }
        const targetPath = path.resolve(process.cwd(), '.' + cleanUrl);
        if (!targetPath.startsWith(process.cwd())) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }
        if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
          const ext = path.extname(targetPath).toLowerCase();
          const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
          res.setHeader('Content-Type', mime);
          fs.createReadStream(targetPath).pipe(res);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), serveReferenceMedia()],
  server: {
    port: 5173,
    open: false,
  },
});
