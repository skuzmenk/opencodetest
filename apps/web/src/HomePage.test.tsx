import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from './HomePage.tsx';
import type { Equipment } from './api.ts';

const sampleEquipment: Equipment[] = [
  {
    id: 'p1',
    type: 'panel',
    brand: 'Jinko Solar',
    model: 'Tiger Neo 440W',
    price: 150,
    wattage: 440,
    widthMm: 1134,
    heightMm: 1762,
  },
  {
    id: 'i1',
    type: 'inverter',
    brand: 'Huawei',
    model: 'SUN2000-5KTL',
    price: 1200,
    maxAcKw: 5,
    phases: 1,
  },
];

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('HomePage', () => {
  it('shows about section and top sellers loaded from the API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ equipment: sampleEquipment })),
    );

    render(<HomePage locale="uk" />);

    expect(screen.getByRole('heading', { name: 'Чим ми займаємось' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Топ продажів' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Потрібна консультація?' })).toBeInTheDocument();
    expect(await screen.findByText('Jinko Solar Tiger Neo 440W')).toBeInTheDocument();
    expect(screen.getByText('Huawei SUN2000-5KTL')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Підібрати на дах' })).toHaveAttribute(
      'href',
      '/calculator?panel=p1',
    );
  });

  it('shows error and empty states for top sellers', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('DB offline')));
    render(<HomePage locale="en" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load catalog');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ equipment: [] })));
    render(<HomePage locale="en" />);
    expect(await screen.findByText('No Active Equipment available')).toBeInTheDocument();
  });
});
