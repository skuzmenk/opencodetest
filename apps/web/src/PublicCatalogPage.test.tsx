import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PublicCatalogPage from './PublicCatalogPage.tsx';
import type { Equipment } from './api.ts';

const items: Equipment[] = [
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

describe('PublicCatalogPage', () => {
  it('lists active panels and inverters and supports filtering and search', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ equipment: items })));

    render(<PublicCatalogPage locale="uk" />);

    expect(await screen.findByText('Jinko Solar Tiger Neo 440W')).toBeInTheDocument();
    expect(screen.getByText('Huawei SUN2000-5KTL')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Потрібна консультація?' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Сонячні панелі' }));
    expect(screen.getByText('Jinko Solar Tiger Neo 440W')).toBeInTheDocument();
    expect(screen.queryByText('Huawei SUN2000-5KTL')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Усе обладнання' }));
    fireEvent.change(screen.getByLabelText('Пошук за брендом або моделлю'), {
      target: { value: 'huawei' },
    });
    expect(screen.getByText('Huawei SUN2000-5KTL')).toBeInTheDocument();
    expect(screen.queryByText('Jinko Solar Tiger Neo 440W')).not.toBeInTheDocument();
  });

  it('expands a product card with brief characteristics on click', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ equipment: items })));

    render(<PublicCatalogPage locale="uk" />);

    expect(await screen.findByText('Jinko Solar Tiger Neo 440W')).toBeInTheDocument();
    expect(screen.queryByText('Площа модуля')).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Характеристики: Jinko Solar Tiger Neo 440W/ }),
    );

    expect(screen.getByText('Площа модуля')).toBeInTheDocument();
    expect(screen.getByText('2.00 m²')).toBeInTheDocument();
    expect(screen.getByText('$0.34 / W')).toBeInTheDocument();
  });

  it('shows error and empty states', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('API offline')));
    render(<PublicCatalogPage locale="en" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load catalog');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ equipment: [] })));
    render(<PublicCatalogPage locale="en" />);
    expect(await screen.findByText('No Active Equipment available')).toBeInTheDocument();
  });
});
