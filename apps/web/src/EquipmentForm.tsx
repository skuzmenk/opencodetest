import { useState, type FormEvent } from 'react';
import type { AdminEquipment, EquipmentInput } from './api.ts';
import { getMessages, type Locale } from './i18n.ts';

interface EquipmentFormProps {
  initial?: AdminEquipment;
  submitting: boolean;
  error?: string;
  locale?: Locale;
  onSubmit: (input: EquipmentInput) => void;
  onCancel: () => void;
}

type FieldErrors = Record<string, string>;

function isDecimal(value: number, places: number): boolean {
  return Math.abs(value * 10 ** places - Math.round(value * 10 ** places)) < 1e-9;
}

function asNumber(value: string): number {
  return value.trim() === '' ? Number.NaN : Number(value);
}

export default function EquipmentForm({
  initial,
  submitting,
  error,
  locale = 'en',
  onSubmit,
  onCancel,
}: EquipmentFormProps) {
  const m = getMessages(locale);
  const [type, setType] = useState<'panel' | 'inverter'>(initial?.type ?? 'panel');
  const [brand, setBrand] = useState(initial?.brand ?? '');
  const [model, setModel] = useState(initial?.model ?? '');
  const [price, setPrice] = useState(initial ? String(initial.price) : '');
  const [wattage, setWattage] = useState(
    initial?.type === 'panel' ? String(initial.wattage) : '',
  );
  const [widthMm, setWidthMm] = useState(
    initial?.type === 'panel' ? String(initial.widthMm) : '',
  );
  const [heightMm, setHeightMm] = useState(
    initial?.type === 'panel' ? String(initial.heightMm) : '',
  );
  const [maxAcKw, setMaxAcKw] = useState(
    initial?.type === 'inverter' ? String(initial.maxAcKw) : '',
  );
  const [phases, setPhases] = useState(initial?.type === 'inverter' ? initial.phases : 1);
  const [errors, setErrors] = useState<FieldErrors>({});

  function validate(): EquipmentInput | undefined {
    const next: FieldErrors = {};
    const trimmedBrand = brand.trim();
    const trimmedModel = model.trim();
    const priceValue = asNumber(price);

    if (!trimmedBrand) next.brand = m.errBrandRequired;
    if (!trimmedModel) next.model = m.errModelRequired;
    if (!Number.isFinite(priceValue) || priceValue < 0) {
      next.price = m.errPriceMin;
    } else if (!isDecimal(priceValue, 2)) {
      next.price = m.errPriceDecimals;
    }

    if (type === 'panel') {
      const wattageValue = asNumber(wattage);
      const widthValue = asNumber(widthMm);
      const heightValue = asNumber(heightMm);

      if (!Number.isInteger(wattageValue) || wattageValue <= 0) {
        next.wattage = m.errWattageInt;
      }
      if (!Number.isInteger(widthValue) || widthValue <= 0) {
        next.widthMm = m.errWidthInt;
      }
      if (!Number.isInteger(heightValue) || heightValue <= 0) {
        next.heightMm = m.errHeightInt;
      }

      setErrors(next);
      if (Object.keys(next).length > 0) return undefined;
      return {
        type: 'panel',
        brand: trimmedBrand,
        model: trimmedModel,
        price: priceValue,
        wattage: wattageValue,
        widthMm: widthValue,
        heightMm: heightValue,
      };
    }

    const maxAcKwValue = asNumber(maxAcKw);
    if (!Number.isFinite(maxAcKwValue) || maxAcKwValue <= 0) {
      next.maxAcKw = m.errMaxAcMin;
    } else if (!isDecimal(maxAcKwValue, 2)) {
      next.maxAcKw = m.errMaxAcDecimals;
    }
    if (phases !== 1 && phases !== 3) {
      next.phases = m.errPhases;
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return undefined;
    return {
      type: 'inverter',
      brand: trimmedBrand,
      model: trimmedModel,
      price: priceValue,
      maxAcKw: maxAcKwValue,
      phases,
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = validate();
    if (input) {
      onSubmit(input);
    }
  }

  const errorFor = (field: string) =>
    errors[field] ? (
      <p id={`${field}-error`} className="mt-1 text-sm text-red-400">
        {errors[field]}
      </p>
    ) : null;

  const inputClass =
    'mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 focus:border-amber-500 focus:outline-none';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
    >
      <h2 className="text-lg font-semibold text-zinc-100">
        {initial ? m.formEditTitle : m.formAddTitle}
      </h2>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-950/60 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="equipment-type" className="text-sm font-medium">
            {m.formTypeLabel}
          </label>
          {initial ? (
            <p className="mt-1 text-zinc-200">
              {initial.type === 'panel' ? m.adminTypePanel : m.adminTypeInverter}
            </p>
          ) : (
            <select
              id="equipment-type"
              value={type}
              onChange={(event) => setType(event.target.value === 'inverter' ? 'inverter' : 'panel')}
              className={inputClass}
            >
              <option value="panel">{m.adminTypePanel}</option>
              <option value="inverter">{m.adminTypeInverter}</option>
            </select>
          )}
        </div>

        <div>
          <label htmlFor="brand" className="text-sm font-medium">
            {m.formBrandLabel}
          </label>
          <input
            id="brand"
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            aria-describedby={errors.brand ? 'brand-error' : undefined}
            className={inputClass}
          />
          {errorFor('brand')}
        </div>

        <div>
          <label htmlFor="model" className="text-sm font-medium">
            {m.formModelLabel}
          </label>
          <input
            id="model"
            value={model}
            onChange={(event) => setModel(event.target.value)}
            aria-describedby={errors.model ? 'model-error' : undefined}
            className={inputClass}
          />
          {errorFor('model')}
        </div>

        <div>
          <label htmlFor="price" className="text-sm font-medium">
            {m.formPriceLabel}
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            aria-describedby={errors.price ? 'price-error' : undefined}
            className={inputClass}
          />
          {errorFor('price')}
        </div>

        {type === 'panel' ? (
          <>
            <div>
              <label htmlFor="wattage" className="text-sm font-medium">
                {m.formWattageLabel}
              </label>
              <input
                id="wattage"
                type="number"
                step="1"
                min="1"
                value={wattage}
                onChange={(event) => setWattage(event.target.value)}
                aria-describedby={errors.wattage ? 'wattage-error' : undefined}
                className={inputClass}
              />
              {errorFor('wattage')}
            </div>
            <div>
              <label htmlFor="widthMm" className="text-sm font-medium">
                {m.formWidthLabel}
              </label>
              <input
                id="widthMm"
                type="number"
                step="1"
                min="1"
                value={widthMm}
                onChange={(event) => setWidthMm(event.target.value)}
                aria-describedby={errors.widthMm ? 'widthMm-error' : undefined}
                className={inputClass}
              />
              {errorFor('widthMm')}
            </div>
            <div>
              <label htmlFor="heightMm" className="text-sm font-medium">
                {m.formHeightLabel}
              </label>
              <input
                id="heightMm"
                type="number"
                step="1"
                min="1"
                value={heightMm}
                onChange={(event) => setHeightMm(event.target.value)}
                aria-describedby={errors.heightMm ? 'heightMm-error' : undefined}
                className={inputClass}
              />
              {errorFor('heightMm')}
            </div>
          </>
        ) : (
          <>
            <div>
              <label htmlFor="maxAcKw" className="text-sm font-medium">
                {m.formMaxAcLabel}
              </label>
              <input
                id="maxAcKw"
                type="number"
                step="0.01"
                min="0.01"
                value={maxAcKw}
                onChange={(event) => setMaxAcKw(event.target.value)}
                aria-describedby={errors.maxAcKw ? 'maxAcKw-error' : undefined}
                className={inputClass}
              />
              {errorFor('maxAcKw')}
            </div>
            <div>
              <label htmlFor="phases" className="text-sm font-medium">
                {m.formPhasesLabel}
              </label>
              <select
                id="phases"
                value={phases}
                onChange={(event) => setPhases(Number(event.target.value) === 3 ? 3 : 1)}
                className={inputClass}
              >
                <option value={1}>1</option>
                <option value={3}>3</option>
              </select>
              {errorFor('phases')}
            </div>
          </>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-amber-500 px-4 py-2 font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-60"
        >
          {submitting ? m.formSavingBtn : m.formSaveBtn}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 font-semibold text-zinc-100 hover:bg-zinc-700"
        >
          {m.formCancelBtn}
        </button>
      </div>
    </form>
  );
}
