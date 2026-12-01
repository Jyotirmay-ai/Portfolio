import { readFileSync } from 'node:fs';
import { join } from 'node:path';

let fallbackHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>404 | Not Found</title></head><body><h1>404 - Not Found</h1><p><a href="/">Return Home</a></p></body></html>';
try {
  fallbackHtml = readFileSync(join(process.cwd(), 'assets', '404.html'), 'utf8');
} catch {}

export default function handler(req, res) {
  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(fallbackHtml);
}

