import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CatalogPage from './CatalogPage.tsx';
import type { AdminEquipment } from './api.ts';

const activePanel: AdminEquipment = {
  id: 'p1',
  type: 'panel',
  brand: 'Jinko Solar',
  model: 'Tiger Neo 440W',
  price: 145,
  wattage: 440,
  widthMm: 1134,
  heightMm: 1762,
  isActive: true,
};

const archivedInverter: AdminEquipment = {
  id: 'i1',
  type: 'inverter',
  brand: 'Huawei',
  model: 'SUN2000-5KTL-L1',
  price: 1150,
  maxAcKw: 5,
  phases: 1,
  isActive: false,
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

async function unlock() {
  fill('Admin passcode', 'secret');
  fireEvent.click(screen.getByRole('button', { name: 'Unlock catalog' }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CatalogPage', () => {
  it('does not load equipment before the passcode is entered', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(<CatalogPage />);

    expect(screen.getByLabelText('Admin passcode')).toBeInTheDocument();
    expect(screen.queryByText('Jinko Solar')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the catalog with the passcode and shows all rows', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ equipment: [activePanel, archivedInverter] }));
    vi.stubGlobal('fetch', fetchMock);

    render(<CatalogPage />);
    await unlock();

    expect(await screen.findByText('Jinko Solar')).toBeInTheDocument();
    expect(screen.getByText('Huawei')).toBeInTheDocument();
    expect(screen.getByText('Archived')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/admin/equipment',
      expect.objectContaining({ headers: { 'X-Admin-Passcode': 'secret' } }),
    );
  });

  it('shows an error and asks again for a wrong passcode', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse(
          { error: { code: 'unauthorized', message: 'Admin passcode required' } },
          401,
        ),
      ),
    );

    render(<CatalogPage />);
    await unlock();

    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong passcode');
    expect(screen.getByLabelText('Admin passcode')).toBeInTheDocument();
    expect(screen.queryByText('Jinko Solar')).not.toBeInTheDocument();
  });

  it('archives an item and updates its row', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ equipment: [activePanel] }))
      .mockResolvedValueOnce(jsonResponse({ equipment: { ...activePanel, isActive: false } }));
    vi.stubGlobal('fetch', fetchMock);

    render(<CatalogPage />);
    await unlock();
    await screen.findByText('Jinko Solar');

    fireEvent.click(screen.getByRole('button', { name: 'Archive' }));

    expect(await screen.findByText('Archived')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restore' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('is now archived');

    const [, request] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(request.method).toBe('PATCH');
    expect(JSON.parse(String(request.body))).toEqual({ isActive: false });
  });

  it('adds a panel through the form', async () => {
    const created: AdminEquipment = {
      ...activePanel,
      id: 'p2',
      brand: 'Longi',
      model: 'Hi-MO 6 430W',
      price: 138,
      wattage: 430,
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ equipment: [] }))
      .mockResolvedValueOnce(jsonResponse({ equipment: created }, 201));
    vi.stubGlobal('fetch', fetchMock);

    render(<CatalogPage />);
    await unlock();
    await screen.findByText(/No equipment yet/);

    fireEvent.click(screen.getByRole('button', { name: 'Add equipment' }));
    fill('Brand', 'Longi');
    fill('Model', 'Hi-MO 6 430W');
    fill('Price', '138');
    fill('Wattage (W)', '430');
    fill('Width (mm)', '1134');
    fill('Height (mm)', '1722');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Longi')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Longi Hi-MO 6 430W saved.');

    const [, request] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(request.method).toBe('POST');
    expect(JSON.parse(String(request.body))).toMatchObject({
      type: 'panel',
      brand: 'Longi',
      model: 'Hi-MO 6 430W',
      price: 138,
      wattage: 430,
      widthMm: 1134,
      heightMm: 1722,
    });
  });

  it('shows an empty state when the catalog has no equipment', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ equipment: [] })));

    render(<CatalogPage />);
    await unlock();

    expect(await screen.findByText(/No equipment yet/)).toBeInTheDocument();
  });

  it('shows a readable error when the catalog request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    render(<CatalogPage />);
    await unlock();

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the catalog');
  });

  it('keeps archived items visible and restores them', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ equipment: [archivedInverter] }))
      .mockResolvedValueOnce(jsonResponse({ equipment: { ...archivedInverter, isActive: true } }));
    vi.stubGlobal('fetch', fetchMock);

    render(<CatalogPage />);
    await unlock();
    await screen.findByText('Huawei');

    fireEvent.click(screen.getByRole('button', { name: 'Restore' }));

    expect(await screen.findByText('Active')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Archive' })).toBeInTheDocument();
  });

  it('keeps the list readable after per-row actions', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ equipment: [activePanel, archivedInverter] })),
    );

    render(<CatalogPage />);
    await unlock();
    await screen.findByText('Jinko Solar');

    const rows = screen.getAllByRole('row');
    expect(within(rows[1]).getByText('Jinko Solar')).toBeInTheDocument();
  });
});
