import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EquipmentForm from './EquipmentForm.tsx';
import type { AdminEquipment } from './api.ts';

const inverter: AdminEquipment = {
  id: 'i1',
  type: 'inverter',
  brand: 'Huawei',
  model: 'SUN2000-5KTL-L1',
  price: 1150,
  maxAcKw: 5,
  phases: 1,
  isActive: true,
};

describe('EquipmentForm', () => {
  it('shows inline errors and does not submit invalid data', () => {
    const onSubmit = vi.fn();

    render(<EquipmentForm submitting={false} onSubmit={onSubmit} onCancel={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Brand is required')).toBeInTheDocument();
    expect(screen.getByText('Model is required')).toBeInTheDocument();
    expect(screen.getByText('Price must be zero or more')).toBeInTheDocument();
    expect(screen.getByText('Wattage must be a positive whole number')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('switches between panel and inverter fields', () => {
    render(<EquipmentForm submitting={false} onSubmit={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.getByLabelText('Wattage (W)')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'inverter' } });

    expect(screen.queryByLabelText('Wattage (W)')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Maximum AC kW')).toBeInTheDocument();
    expect(screen.getByLabelText('Phases')).toBeInTheDocument();
  });

  it('submits a valid panel as numbers', () => {
    const onSubmit = vi.fn();

    render(<EquipmentForm submitting={false} onSubmit={onSubmit} onCancel={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Brand'), { target: { value: ' Longi ' } });
    fireEvent.change(screen.getByLabelText('Model'), { target: { value: 'Hi-MO 6' } });
    fireEvent.change(screen.getByLabelText('Price'), { target: { value: '138.50' } });
    fireEvent.change(screen.getByLabelText('Wattage (W)'), { target: { value: '430' } });
    fireEvent.change(screen.getByLabelText('Width (mm)'), { target: { value: '1134' } });
    fireEvent.change(screen.getByLabelText('Height (mm)'), { target: { value: '1722' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledWith({
      type: 'panel',
      brand: 'Longi',
      model: 'Hi-MO 6',
      price: 138.5,
      wattage: 430,
      widthMm: 1134,
      heightMm: 1722,
    });
  });

  it('edits an existing inverter without allowing a type change', () => {
    render(
      <EquipmentForm initial={inverter} submitting={false} onSubmit={vi.fn()} onCancel={vi.fn()} />,
    );

    expect(screen.queryByLabelText('Type')).not.toBeInTheDocument();
    expect(screen.getByText('Inverter')).toBeInTheDocument();
    expect(screen.getByLabelText('Maximum AC kW')).toHaveValue(5);
  });

  it('rejects prices with more than two decimals', () => {
    const onSubmit = vi.fn();

    render(<EquipmentForm submitting={false} onSubmit={onSubmit} onCancel={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Brand'), { target: { value: 'A' } });
    fireEvent.change(screen.getByLabelText('Model'), { target: { value: 'B' } });
    fireEvent.change(screen.getByLabelText('Price'), { target: { value: '1.234' } });
    fireEvent.change(screen.getByLabelText('Wattage (W)'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Width (mm)'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Height (mm)'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Price may have at most 2 decimal places')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows an API error passed by the parent', () => {
    render(
      <EquipmentForm
        submitting={false}
        error="Equipment not found"
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Equipment not found');
  });
});
