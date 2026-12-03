// Functions that call the backend live here. Add new API calls next to this one.

export interface VersionInfo {
  name: string;
  version: string;
}

export interface PanelEquipment {
  id: string;
  type: 'panel';
  brand: string;
  model: string;
  price: number;
  wattage: number;
  widthMm: number;
  heightMm: number;
}

export interface InverterEquipment {
  id: string;
  type: 'inverter';
  brand: string;
  model: string;
  price: number;
  maxAcKw: number;
  phases: number;
}

export type Equipment = PanelEquipment | InverterEquipment;

export type AdminPanel = PanelEquipment & { isActive: boolean };
export type AdminInverter = InverterEquipment & { isActive: boolean };
export type AdminEquipment = AdminPanel | AdminInverter;

export type EquipmentInput =
  | {
      type: 'panel';
      brand: string;
      model: string;
      price: number;
      wattage: number;
      widthMm: number;
      heightMm: number;
    }
  | {
      type: 'inverter';
      brand: string;
      model: string;
      price: number;
      maxAcKw: number;
      phases: number;
    };

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  phone: string;
  message: string;
  topic?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: ApiFieldError[];

  constructor(status: number, code: string, message: string, fields: ApiFieldError[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

interface ErrorBody {
  error?: { code?: string; message?: string; fields?: ApiFieldError[] };
}

function isApiErrorBody(value: unknown): value is ErrorBody {
  return typeof value === 'object' && value !== null;
}

async function requestJson<T>(
  url: string,
  init: RequestInit = {},
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(url, { ...init, signal });
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = isApiErrorBody(body) ? body.error : undefined;
    throw new ApiError(
      response.status,
      error?.code ?? 'request_failed',
      error?.message ?? `Request failed with status ${response.status}`,
      error?.fields ?? [],
    );
  }

  return body as T;
}

function adminInit(passcode: string, method: string, body?: unknown): RequestInit {
  return {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Passcode': passcode,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  };
}

export async function fetchVersion(signal?: AbortSignal): Promise<VersionInfo> {
  // A relative URL: in development Vite forwards /api/* to the Express server.
  return requestJson<VersionInfo>('/api/version', {}, signal);
}

export async function fetchEquipment(signal?: AbortSignal): Promise<Equipment[]> {
  const body = await requestJson<{ equipment: Equipment[] }>('/api/equipment', {}, signal);
  return body.equipment;
}

export async function sendContactMessage(
  input: ContactMessageInput,
  signal?: AbortSignal,
): Promise<void> {
  await requestJson<{ contactMessage: { sent: boolean } }>(
    '/api/contact',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
    signal,
  );
}

export async function fetchAdminEquipment(
  passcode: string,
  signal?: AbortSignal,
): Promise<AdminEquipment[]> {
  const body = await requestJson<{ equipment: AdminEquipment[] }>(
    '/api/admin/equipment',
    { headers: { 'X-Admin-Passcode': passcode } },
    signal,
  );
  return body.equipment;
}

export async function createEquipment(
  passcode: string,
  input: EquipmentInput,
): Promise<AdminEquipment> {
  const body = await requestJson<{ equipment: AdminEquipment }>(
    '/api/admin/equipment',
    adminInit(passcode, 'POST', input),
  );
  return body.equipment;
}

export async function updateEquipment(
  passcode: string,
  id: string,
  input: EquipmentInput,
): Promise<AdminEquipment> {
  const body = await requestJson<{ equipment: AdminEquipment }>(
    `/api/admin/equipment/${encodeURIComponent(id)}`,
    adminInit(passcode, 'PUT', input),
  );
  return body.equipment;
}

export async function setEquipmentActive(
  passcode: string,
  id: string,
  isActive: boolean,
): Promise<AdminEquipment> {
  const body = await requestJson<{ equipment: AdminEquipment }>(
    `/api/admin/equipment/${encodeURIComponent(id)}`,
    adminInit(passcode, 'PATCH', { isActive }),
  );
  return body.equipment;
}
