import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { requireAdminPasscode } from './admin-auth.ts';
import {
  createEquipment,
  equipmentTypeById,
  listActiveEquipment,
  listAllEquipment,
  setEquipmentActive,
  updateEquipment,
} from './db.ts';
import {
  parseActiveBody,
  parseCreateEquipment,
  parseUpdateEquipment,
  type FieldError,
} from './equipment-validation.ts';
import { parseContactMessage } from './contact-validation.ts';
import { EmailNotConfiguredError, sendContactMessage } from './email.ts';

interface PackageInfo {
  name: string;
  version: string;
}

// Read the name and version from apps/api/package.json.
// The relative URL works both from src/ (development) and dist/ (production build).
const packageInfo = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as PackageInfo;

// The Express app is exported so tests can call it without opening a network port.
export const app = express();

// Parse JSON request bodies (needed as soon as you add POST/PUT endpoints).
app.use(express.json());

function sendValidationError(response: Response, errors: FieldError[]): void {
  response.status(400).json({
    error: {
      code: 'validation_error',
      message: errors[0]?.message ?? 'Invalid request',
      fields: errors,
    },
  });
}

function sendInternalError(response: Response, message: string): void {
  response.status(500).json({ error: { code: 'internal_error', message } });
}

app.get('/api/version', (_request, response) => {
  response.json({ name: packageInfo.name, version: packageInfo.version });
});

// Public, read-only catalog for the calculator: active items only.
app.get('/api/equipment', async (_request, response) => {
  try {
    const equipment = await listActiveEquipment();
    response.json({ equipment });
  } catch (error) {
    // Log for the operator, but never send internal details to the client.
    console.error('GET /api/equipment failed:', error);
    sendInternalError(response, 'Could not load equipment');
  }
});

// Public consultation form: validates the fields and sends them to the business inbox.
app.post('/api/contact', async (request, response) => {
  const parsed = parseContactMessage(request.body);
  if (!parsed.ok) {
    sendValidationError(response, parsed.errors);
    return;
  }

  try {
    // Delivery continues in the background; only a missing configuration is
    // reported here, so the visitor does not wait for the SMTP exchange.
    sendContactMessage(parsed.value);
    response.json({ contactMessage: { sent: true } });
  } catch (error) {
    if (error instanceof EmailNotConfiguredError) {
      console.error('POST /api/contact: email is not configured:', error.message);
      response.status(503).json({
        error: { code: 'email_not_configured', message: 'Email sending is not configured' },
      });
      return;
    }

    console.error('POST /api/contact failed:', error);
    sendInternalError(response, 'Could not send the message');
  }
});

// Admin catalog and writes. Every /api/admin route needs the shared passcode.
app.use('/api/admin', requireAdminPasscode);

app.get('/api/admin/equipment', async (_request, response) => {
  try {
    const equipment = await listAllEquipment();
    response.json({ equipment });
  } catch (error) {
    console.error('GET /api/admin/equipment failed:', error);
    sendInternalError(response, 'Could not load equipment');
  }
});

app.post('/api/admin/equipment', async (request, response) => {
  const parsed = parseCreateEquipment(request.body);
  if (!parsed.ok) {
    sendValidationError(response, parsed.errors);
    return;
  }

  try {
    const equipment = await createEquipment(parsed.value);
    response.status(201).json({ equipment });
  } catch (error) {
    console.error('POST /api/admin/equipment failed:', error);
    sendInternalError(response, 'Could not save equipment');
  }
});

app.put('/api/admin/equipment/:id', async (request, response) => {
  try {
    const existingType = await equipmentTypeById(request.params.id);
    if (!existingType) {
      response
        .status(404)
        .json({ error: { code: 'not_found', message: 'Equipment not found' } });
      return;
    }

    const parsed = parseUpdateEquipment(request.body, existingType);
    if (!parsed.ok) {
      sendValidationError(response, parsed.errors);
      return;
    }

    const equipment = await updateEquipment(request.params.id, parsed.value);
    if (!equipment) {
      response
        .status(404)
        .json({ error: { code: 'not_found', message: 'Equipment not found' } });
      return;
    }

    response.json({ equipment });
  } catch (error) {
    console.error('PUT /api/admin/equipment/:id failed:', error);
    sendInternalError(response, 'Could not save equipment');
  }
});

app.patch('/api/admin/equipment/:id', async (request, response) => {
  const parsed = parseActiveBody(request.body);
  if (!parsed.ok) {
    sendValidationError(response, parsed.errors);
    return;
  }

  try {
    const equipment = await setEquipmentActive(request.params.id, parsed.value);
    if (!equipment) {
      response
        .status(404)
        .json({ error: { code: 'not_found', message: 'Equipment not found' } });
      return;
    }

    response.json({ equipment });
  } catch (error) {
    console.error('PATCH /api/admin/equipment/:id failed:', error);
    sendInternalError(response, 'Could not update equipment');
  }
});

// Malformed JSON and other body-parser errors must answer with JSON, not HTML.
app.use((error: unknown, _request: Request, response: Response, next: NextFunction) => {
  // Express only recognises an error handler with four parameters.
  void next;
  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status: unknown }).status)
      : 500;

  if (status >= 400 && status < 500) {
    response
      .status(400)
      .json({ error: { code: 'validation_error', message: 'Invalid request body' } });
    return;
  }

  console.error('Unhandled request error:', error);
  sendInternalError(response, 'Internal server error');
});

// Production: serve the built frontend (apps/web/dist) from Express, so the whole
// application runs as one service on one port. Unknown /api routes still return 404,
// every other GET request gets index.html (the React app decides what to show).
// In development Vite serves the frontend instead, so this is not used there.
export function serveFrontend(target: Express, distDir: string) {
  target.use(express.static(distDir));
  target.use((request, response, next) => {
    if (request.method !== 'GET' || request.path.startsWith('/api')) {
      next();
      return;
    }
    response.sendFile(path.join(distDir, 'index.html'));
  });
}

// Start the HTTP server only when this file is run directly
// (`npm run dev` / `npm start`), not when it is imported by tests.
if (import.meta.main) {
  // Hosting platforms usually pass the port in PORT. Locally API_PORT or 3001 is used.
  const port = Number(process.env.PORT) || Number(process.env.API_PORT) || 3001;

  // Serve the frontend only from the production build (`npm run build`, then `npm start`
  // runs dist/server.js). `npm run dev` runs src/server.ts and leaves the frontend to Vite.
  const runningBuild = path.basename(path.dirname(fileURLToPath(import.meta.url))) === 'dist';
  const webDist = fileURLToPath(new URL('../../web/dist', import.meta.url));
  if (runningBuild && existsSync(path.join(webDist, 'index.html'))) {
    serveFrontend(app, webDist);
    console.log(`Serving the frontend from ${webDist}`);
  }

  app.listen(port, (error) => {
    // Express 5 reports startup problems here, for example "port already in use".
    if (error) throw error;

    console.log(`API server listening on http://localhost:${port}`);
  });
}
