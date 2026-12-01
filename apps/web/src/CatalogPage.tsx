import { useState, type FormEvent } from 'react';
import {
  ApiError,
  createEquipment,
  fetchAdminEquipment,
  setEquipmentActive,
  updateEquipment,
  type AdminEquipment,
  type EquipmentInput,
} from './api.ts';
import EquipmentForm from './EquipmentForm.tsx';
import { getMessages, type Locale } from './i18n.ts';

interface CatalogPageProps {
  locale?: Locale;
}

type LoadState =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'loaded'; equipment: AdminEquipment[] }
  | { state: 'error'; message: string };

type FormState = { mode: 'add' } | { mode: 'edit'; item: AdminEquipment };

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong';
}

function upsert(list: AdminEquipment[], item: AdminEquipment): AdminEquipment[] {
  return list.some((existing) => existing.id === item.id)
    ? list.map((existing) => (existing.id === item.id ? item : existing))
    : [...list, item];
}

export default function CatalogPage({ locale = 'en' }: CatalogPageProps) {
  const m = getMessages(locale);
  const [passcode, setPasscode] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [passcodeError, setPasscodeError] = useState<string>();
  const [loadState, setLoadState] = useState<LoadState>({ state: 'idle' });
  const [form, setForm] = useState<FormState>();
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string>();
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  async function load(code: string) {
    setLoadState({ state: 'loading' });
    setActionError('');

    try {
      const equipment = await fetchAdminEquipment(code);
      setLoadState({ state: 'loaded', equipment });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setAuthenticated(false);
        setPasscode('');
        setPasscodeError(m.adminWrongPasscode);
        setLoadState({ state: 'idle' });
        return;
      }
      setLoadState({ state: 'error', message: messageOf(error) });
    }
  }

  function handlePasscodeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = passcode.trim();
    if (!code) {
      setPasscodeError(m.adminEnterPasscode);
      return;
    }

    setPasscodeError(undefined);
    setAuthenticated(true);
    void load(code);
  }

  async function handleSave(input: EquipmentInput) {
    if (!form) return;

    setSubmitting(true);
    setFormError(undefined);

    try {
      const saved =
        form.mode === 'edit'
          ? await updateEquipment(passcode, form.item.id, input)
          : await createEquipment(passcode, input);

      setLoadState((previous) =>
        previous.state === 'loaded'
          ? { state: 'loaded', equipment: upsert(previous.equipment, saved) }
          : previous,
      );
      setNotice(m.adminSavedNotice(saved.brand, saved.model));
      setForm(undefined);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setAuthenticated(false);
        setPasscode('');
        setPasscodeError(m.adminSessionRejected);
        setForm(undefined);
      } else {
        setFormError(messageOf(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(item: AdminEquipment) {
    setBusyId(item.id);
    setActionError('');
    setNotice('');

    try {
      const saved = await setEquipmentActive(passcode, item.id, !item.isActive);
      setLoadState((previous) =>
        previous.state === 'loaded'
          ? { state: 'loaded', equipment: upsert(previous.equipment, saved) }
          : previous,
      );
      setNotice(m.adminStatusNotice(saved.brand, saved.model, saved.isActive));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setAuthenticated(false);
        setPasscode('');
        setPasscodeError(m.adminSessionRejected);
      } else {
        setActionError(messageOf(error));
      }
    } finally {
      setBusyId(undefined);
    }
  }

  function openAddForm() {
    setFormError(undefined);
    setForm({ mode: 'add' });
  }

  function openEditForm(item: AdminEquipment) {
    setFormError(undefined);
    setForm({ mode: 'edit', item });
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 focus:border-amber-500 focus:outline-none';

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-zinc-100">{m.adminTitle}</h1>
        <p className="mt-2 text-zinc-400">{m.adminSubtitle}</p>

        {!authenticated ? (
          <form
            onSubmit={handlePasscodeSubmit}
            noValidate
            className="mt-8 max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
          >
            <label htmlFor="admin-passcode" className="text-sm font-medium text-zinc-200">
              {m.adminPasscodeLabel}
            </label>
            <input
              id="admin-passcode"
              type="password"
              autoComplete="current-password"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              aria-describedby={passcodeError ? 'passcode-error' : undefined}
              className={inputClass}
            />
            {passcodeError && (
              <p id="passcode-error" role="alert" className="mt-2 text-sm text-red-400">
                {passcodeError}
              </p>
            )}
            <button
              type="submit"
              className="mt-4 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400"
            >
              {m.adminUnlockBtn}
            </button>
          </form>
        ) : (
          <>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={openAddForm}
                className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400"
              >
                {m.adminAddBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthenticated(false);
                  setPasscode('');
                  setLoadState({ state: 'idle' });
                  setForm(undefined);
                  setNotice('');
                }}
                className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-100 hover:bg-zinc-700"
              >
                {m.adminLockBtn}
              </button>
            </div>

            {actionError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-950/60 px-3 py-2 text-sm text-red-300">
                {actionError}
              </p>
            )}

            <p role="status" className="mt-4 text-sm text-zinc-300">
              {notice}
            </p>

            {form && (
              <EquipmentForm
                key={form.mode === 'edit' ? form.item.id : 'add'}
                initial={form.mode === 'edit' ? form.item : undefined}
                submitting={submitting}
                error={formError}
                locale={locale}
                onSubmit={handleSave}
                onCancel={() => setForm(undefined)}
              />
            )}

            {loadState.state === 'loading' && (
              <p className="mt-6 text-zinc-400">{m.adminLoading}</p>
            )}

            {loadState.state === 'error' && (
              <div className="mt-6 rounded-lg border border-red-900/60 bg-red-950/50 p-4 text-red-200">
                <p role="alert">{m.adminLoadError(loadState.message)}</p>
                <button
                  type="button"
                  onClick={() => void load(passcode)}
                  className="mt-3 rounded-lg border border-red-700 px-3 py-1 font-semibold"
                >
                  {m.calcRetry}
                </button>
              </div>
            )}

            {loadState.state === 'loaded' && loadState.equipment.length === 0 && (
              <p className="mt-6 rounded-lg border border-dashed border-zinc-700 bg-zinc-900 p-6 text-zinc-400">
                {m.adminEmpty}
              </p>
            )}

            {loadState.state === 'loaded' && loadState.equipment.length > 0 && (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900">
                <table className="min-w-full divide-y divide-zinc-800 text-left text-sm">
                  <caption className="sr-only">{m.adminTitle}</caption>
                  <thead className="bg-zinc-800/70 text-zinc-300">
                    <tr>
                      <th scope="col" className="px-4 py-3">{m.adminColBrand}</th>
                      <th scope="col" className="px-4 py-3">{m.adminColModel}</th>
                      <th scope="col" className="px-4 py-3">{m.adminColType}</th>
                      <th scope="col" className="px-4 py-3">{m.adminColPrice}</th>
                      <th scope="col" className="px-4 py-3">{m.adminColStatus}</th>
                      <th scope="col" className="px-4 py-3">{m.adminColActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {loadState.equipment.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 font-medium text-zinc-100">{item.brand}</td>
                        <td className="px-4 py-3 text-zinc-200">{item.model}</td>
                        <td className="px-4 py-3 text-zinc-300">
                          {item.type === 'panel' ? m.adminTypePanel : m.adminTypeInverter}
                        </td>
                        <td className="px-4 py-3 text-zinc-200">{item.price.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              item.isActive
                                ? 'rounded-full bg-emerald-500/15 px-2 py-1 text-emerald-300'
                                : 'rounded-full bg-zinc-800 px-2 py-1 text-zinc-400'
                            }
                          >
                            {item.isActive ? m.adminStatusActive : m.adminStatusArchived}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => openEditForm(item)}
                              className="rounded border border-zinc-700 bg-zinc-800 px-2.5 py-1 font-semibold text-zinc-200 hover:bg-zinc-700"
                            >
                              {m.adminEditBtn}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => void handleToggleActive(item)}
                              className="rounded border border-zinc-700 bg-zinc-800 px-2.5 py-1 font-semibold text-zinc-200 hover:bg-zinc-700 disabled:opacity-60"
                            >
                              {item.isActive ? m.adminArchiveBtn : m.adminRestoreBtn}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
