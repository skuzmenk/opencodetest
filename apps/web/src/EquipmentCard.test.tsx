import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import EquipmentCard from './EquipmentCard.tsx';
import type { Equipment } from './api.ts';

const panel: Equipment = {
  id: 'p1',
  type: 'panel',
  brand: 'Jinko Solar',
  model: 'Tiger Neo 440W',
  price: 150,
  wattage: 440,
  widthMm: 1134,
  heightMm: 1762,
};

const inverter: Equipment = {
  id: 'i1',
  type: 'inverter',
  brand: 'Huawei',
  model: 'SUN2000-5KTL',
  price: 1200,
  maxAcKw: 5,
  phases: 1,
};

describe('EquipmentCard', () => {
  it('expands panel characteristics below the product on click and collapses them again', () => {
    render(<EquipmentCard item={panel} locale="uk" variant="catalog" />);

    const toggle = screen.getByRole('button', {
      name: /Характеристики: Jinko Solar Tiger Neo 440W/,
    });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Площа модуля')).not.toBeInTheDocument();

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Площа модуля')).toBeInTheDocument();
    expect(screen.getByText('2.00 m²')).toBeInTheDocument();
    expect(screen.getByText('220 W/m²')).toBeInTheDocument();
    expect(screen.getByText('$0.34 / W')).toBeInTheDocument();
    expect(screen.getByText('В наявності · готово до монтажу')).toBeInTheDocument();
    expect(toggle).toHaveAccessibleName('Згорнути: Jinko Solar Tiger Neo 440W');

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Площа модуля')).not.toBeInTheDocument();
  });

  it('shows inverter-specific characteristics in English', () => {
    render(<EquipmentCard item={inverter} locale="en" variant="home" />);

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Huawei SUN2000-5KTL',
    );
    expect(screen.getByRole('link', { name: 'Use in calculator' })).toHaveAttribute(
      'href',
      '/calculator?inverter=i1',
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Details: Huawei SUN2000-5KTL/ }),
    );

    expect(screen.getByText('AC output')).toBeInTheDocument();
    expect(screen.getByText('5 kW (5000 W)')).toBeInTheDocument();
    expect(screen.getByText('4.3–6.3 kW')).toBeInTheDocument();
    expect(screen.getByText('$240.00 / kW')).toBeInTheDocument();
  });
});
