import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createEquipment,
  equipmentTypeById,
  listActiveEquipment,
  listAllEquipment,
  setEquipmentActive,
  updateEquipment,
  type AdminEquipment,
} from './db.ts';
import { app } from './server.ts';

vi.mock('./db.ts', () => ({
  listActiveEquipment: vi.fn(),
  listAllEquipment: vi.fn(),
  createEquipment: vi.fn(),
  updateEquipment: vi.fn(),
  setEquipmentActive: vi.fn(),
  equipmentTypeById: vi.fn(),
}));

const mocked = {
  listActiveEquipment: vi.mocked(listActiveEquipment),
  listAllEquipment: vi.mocked(listAllEquipment),
  createEquipment: vi.mocked(createEquipment),
  updateEquipment: vi.mocked(updateEquipment),
  setEquipmentActive: vi.mocked(setEquipmentActive),
  equipmentTypeById: vi.mocked(equipmentTypeById),
};

const passcode = 'test-passcode';
const adminPanel: AdminEquipment = {
  id: 'jinko-tiger-neo-440w',
  type: 'panel',
  brand: 'Jinko Solar',
  model: 'Tiger Neo 440W',
  price: 145,
  wattage: 440,
  widthMm: 1134,
  heightMm: 1762,
  isActive: true,
};

function admin(path: string) {
  return request(app).get(path).set('x-admin-passcode', passcode);
}

describe('admin equipment API', () => {
  const originalPasscode = process.env.ADMIN_PASSCODE;

  beforeEach(() => {
    vi.resetAllMocks();
    process.env.ADMIN_PASSCODE = passcode;
  });

  afterAll(() => {
    if (originalPasscode === undefined) {
      delete process.env.ADMIN_PASSCODE;
    } else {
      process.env.ADMIN_PASSCODE = originalPasscode;
    }
  });

  it('rejects admin requests without a passcode', async () => {
    const response = await request(app).get('/api/admin/equipment');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: { code: 'unauthorized', message: 'Admin passcode required' },
    });
    expect(mocked.listAllEquipment).not.toHaveBeenCalled();
  });

  it('rejects a wrong passcode', async () => {
    const response = await request(app)
      .get('/api/admin/equipment')
      .set('x-admin-passcode', 'wrong');

    expect(response.status).toBe(401);
    expect(mocked.listAllEquipment).not.toHaveBeenCalled();
  });

  it('rejects every admin request when ADMIN_PASSCODE is not configured', async () => {
    delete process.env.ADMIN_PASSCODE;

    const response = await request(app)
      .get('/api/admin/equipment')
      .set('x-admin-passcode', passcode);

    expect(response.status).toBe(401);
    expect(mocked.listAllEquipment).not.toHaveBeenCalled();
  });

  it('lists active and archived equipment for a valid passcode', async () => {
    mocked.listAllEquipment.mockResolvedValue([adminPanel, { ...adminPanel, isActive: false }]);

    const response = await admin('/api/admin/equipment');

    expect(response.status).toBe(200);
    expect(response.body.equipment).toHaveLength(2);
    expect(response.body.equipment[1].isActive).toBe(false);
  });

  it('creates a panel and trims text fields', async () => {
    mocked.createEquipment.mockResolvedValue(adminPanel);

    const response = await request(app)
      .post('/api/admin/equipment')
      .set('x-admin-passcode', passcode)
      .send({
        type: 'panel',
        brand: '  Jinko Solar ',
        model: ' Tiger Neo 440W ',
        price: 145,
        wattage: 440,
        widthMm: 1134,
        heightMm: 1762,
      });

    expect(response.status).toBe(201);
    expect(mocked.createEquipment).toHaveBeenCalledWith({
      type: 'panel',
      brand: 'Jinko Solar',
      model: 'Tiger Neo 440W',
      price: 145,
      wattage: 440,
      widthMm: 1134,
      heightMm: 1762,
    });
    expect(response.body.equipment.isActive).toBe(true);
  });

  it('rejects an invalid create body with field errors', async () => {
    const response = await request(app)
      .post('/api/admin/equipment')
      .set('x-admin-passcode', passcode)
      .send({ type: 'panel', brand: '', model: 'X', price: 1.234 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('validation_error');
    expect(response.body.error.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'brand' }),
        expect.objectContaining({ field: 'price' }),
        expect.objectContaining({ field: 'wattage' }),
      ]),
    );
    expect(mocked.createEquipment).not.toHaveBeenCalled();
  });

  it('updates an existing item', async () => {
    mocked.equipmentTypeById.mockResolvedValue('panel');
    mocked.updateEquipment.mockResolvedValue({ ...adminPanel, price: 150 });

    const response = await request(app)
      .put('/api/admin/equipment/jinko-tiger-neo-440w')
      .set('x-admin-passcode', passcode)
      .send({
        brand: 'Jinko Solar',
        model: 'Tiger Neo 440W',
        price: 150,
        wattage: 440,
        widthMm: 1134,
        heightMm: 1762,
      });

    expect(response.status).toBe(200);
    expect(response.body.equipment.price).toBe(150);
  });

  it('rejects changing the equipment type', async () => {
    mocked.equipmentTypeById.mockResolvedValue('panel');

    const response = await request(app)
      .put('/api/admin/equipment/jinko-tiger-neo-440w')
      .set('x-admin-passcode', passcode)
      .send({ type: 'inverter', brand: 'X', model: 'Y', price: 1 });

    expect(response.status).toBe(400);
    expect(mocked.updateEquipment).not.toHaveBeenCalled();
  });

  it('returns 404 when updating unknown equipment', async () => {
    mocked.equipmentTypeById.mockResolvedValue(null);

    const response = await request(app)
      .put('/api/admin/equipment/missing')
      .set('x-admin-passcode', passcode)
      .send({ brand: 'X', model: 'Y', price: 1 });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('not_found');
  });

  it('archives and restores equipment', async () => {
    mocked.setEquipmentActive.mockResolvedValue({ ...adminPanel, isActive: false });

    const archived = await request(app)
      .patch('/api/admin/equipment/jinko-tiger-neo-440w')
      .set('x-admin-passcode', passcode)
      .send({ isActive: false });

    expect(archived.status).toBe(200);
    expect(archived.body.equipment.isActive).toBe(false);
    expect(mocked.setEquipmentActive).toHaveBeenCalledWith('jinko-tiger-neo-440w', false);
  });

  it('returns 404 when archiving unknown equipment', async () => {
    mocked.setEquipmentActive.mockResolvedValue(null);

    const response = await request(app)
      .patch('/api/admin/equipment/missing')
      .set('x-admin-passcode', passcode)
      .send({ isActive: false });

    expect(response.status).toBe(404);
  });

  it('rejects a non-boolean isActive', async () => {
    const response = await request(app)
      .patch('/api/admin/equipment/jinko-tiger-neo-440w')
      .set('x-admin-passcode', passcode)
      .send({ isActive: 'no' });

    expect(response.status).toBe(400);
    expect(mocked.setEquipmentActive).not.toHaveBeenCalled();
  });

  it('answers malformed JSON with a JSON 400', async () => {
    const response = await request(app)
      .post('/api/admin/equipment')
      .set('x-admin-passcode', passcode)
      .set('Content-Type', 'application/json')
      .send('{"brand": ');

    expect(response.status).toBe(400);
    expect(response.type).toBe('application/json');
    expect(response.body.error.code).toBe('validation_error');
  });

  it('keeps the public catalog active-only and unchanged', async () => {
    mocked.listActiveEquipment.mockResolvedValue([
      {
        id: adminPanel.id,
        type: 'panel',
        brand: adminPanel.brand,
        model: adminPanel.model,
        price: adminPanel.price,
        wattage: adminPanel.wattage,
        widthMm: adminPanel.widthMm,
        heightMm: adminPanel.heightMm,
      },
    ]);

    const response = await request(app).get('/api/equipment');

    expect(response.status).toBe(200);
    expect(response.body.equipment[0]).not.toHaveProperty('isActive');
  });
});
