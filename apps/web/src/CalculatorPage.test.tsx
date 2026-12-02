import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CalculatorPage from './CalculatorPage.tsx';
import type { Equipment } from './api.ts';

const sampleEquipment: Equipment[] = [
  {
    id: 'panel-1',
    type: 'panel',
    brand: 'Jinko Solar',
    model: 'Tiger Neo 440W',
    price: 150,
    wattage: 440,
    widthMm: 1134,
    heightMm: 1762,
  },
  {
    id: 'inv-1',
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
  window.history.pushState({}, '', '/');
  vi.unstubAllGlobals();
});

describe('CalculatorPage', () => {
  it('shows loading then calculates roof fit, SVG diagram, and BOM', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ equipment: sampleEquipment })),
    );

    render(<CalculatorPage locale="uk" />);

    expect(screen.getByRole('status')).toHaveTextContent('Завантаження доступного обладнання…');
    expect(await screen.findByRole('img', { name: '24 панелей (8 × 3)' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Потрібна консультація?' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Горизонтальна (Landscape)' }));
    expect(screen.getByRole('img', { name: '20 панелей (5 × 4)' })).toBeInTheDocument();
  });

  it('shows an error state when loading equipment fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network down')));

    render(<CalculatorPage locale="en" />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load equipment');
    expect(screen.getByText('Network down')).toBeInTheDocument();
  });

  it('shows an empty state when no active equipment exists', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ equipment: [] })));

    render(<CalculatorPage locale="en" />);

    expect(await screen.findByText('No Active Equipment yet')).toBeInTheDocument();
  });

  it('preselects panel from URL query parameter', async () => {
    const secondPanel: Equipment = {
      id: 'panel-2',
      type: 'panel',
      brand: 'Longi',
      model: 'Hi-MO 6',
      price: 140,
      wattage: 430,
      widthMm: 1134,
      heightMm: 1722,
    };
    window.history.pushState({}, '', '/calculator?panel=panel-2');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ equipment: [...sampleEquipment, secondPanel] })),
    );

    render(<CalculatorPage locale="en" />);

    const select = (await screen.findByLabelText('Solar Panel')) as HTMLSelectElement;
    expect(select.value).toBe('panel-2');
  });
});
