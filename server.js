import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

// Only serve the files needed by the browser interface.
const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/dist/browser.js': ['dist/browser.js', 'text/javascript; charset=utf-8'],
  '/dist/catalog.js': ['dist/catalog.js', 'text/javascript; charset=utf-8'],
  '/dist/vehicles.js': ['dist/vehicles.js', 'text/javascript; charset=utf-8'],
  '/images/Sports-car.svg': ['images/Sports-car.svg', 'image/svg+xml'],
  '/images/SUV-body.svg': ['images/SUV-body.svg', 'image/svg+xml'],
  '/images/SUV-crossover.svg': ['images/SUV-crossover.svg', 'image/svg+xml'],
  '/images/Truck-blue.svg': ['images/Truck-blue.svg', 'image/svg+xml'],
  '/images/Sedan-blue.svg': ['images/Sedan-blue.svg', 'image/svg+xml'],
};

createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = Object.hasOwn(files, path) ? files[path] : undefined;
  if (!file) {
    response.writeHead(404).end('Not found');
    return;
  }
  try {
    const content = await readFile(new URL(file[0], import.meta.url));
    response.writeHead(200, { 'Content-Type': file[1] }).end(content);
  } catch {
    response.writeHead(500).end('Unable to load file');
  }
}).listen(4000, '127.0.0.1', () => console.log('Open http://localhost:4000 in your browser. Press Ctrl+C to stop.'));
