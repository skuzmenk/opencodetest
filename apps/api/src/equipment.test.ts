import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listActiveEquipment, type Equipment } from './db.ts';
import { app } from './server.ts';

// The route is tested without a database: the data module is replaced.
vi.mock('./db.ts', () => ({ listActiveEquipment: vi.fn() }));

const mockedListActiveEquipment = vi.mocked(listActiveEquipment);

const panel: Equipment = {
  id: 'jinko-tiger-neo-440w',
  type: 'panel',
  brand: 'Jinko Solar',
  model: 'Tiger Neo 440W',
  price: 145,
  wattage: 440,
  widthMm: 1134,
  heightMm: 1762,
};

const inverter: Equipment = {
  id: 'huawei-sun2000-5ktl-l1',
  type: 'inverter',
  brand: 'Huawei',
  model: 'SUN2000-5KTL-L1',
  price: 1150,
  maxAcKw: 5,
  phases: 1,
};

describe('GET /api/equipment', () => {
  beforeEach(() => {
    mockedListActiveEquipment.mockReset();
  });

  it('returns the active catalog from the data module', async () => {
    mockedListActiveEquipment.mockResolvedValue([panel, inverter]);

    const response = await request(app).get('/api/equipment');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual({ equipment: [panel, inverter] });
    expect(mockedListActiveEquipment).toHaveBeenCalledTimes(1);
  });

  it('returns an empty list when the catalog has no active items', async () => {
    mockedListActiveEquipment.mockResolvedValue([]);

    const response = await request(app).get('/api/equipment');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ equipment: [] });
  });

  it('returns 500 with a stable error shape when the query fails', async () => {
    mockedListActiveEquipment.mockRejectedValue(new Error('connection refused: secret host'));

    const response = await request(app).get('/api/equipment');

    expect(response.status).toBe(500);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual({
      error: { code: 'internal_error', message: 'Could not load equipment' },
    });
    // Internal details must not leak to the client.
    expect(JSON.stringify(response.body)).not.toContain('secret host');
    expect(response.body).not.toHaveProperty('stack');
  });
});
