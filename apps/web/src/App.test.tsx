import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App.tsx';
import { COMPANY_NAME } from './company.ts';
import { CONTACT_EMAIL, PHONE_HREF, PHONE_NUMBER } from './contact.ts';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  window.history.pushState({}, '', '/');
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('renders Home page with What we do, Top Sellers, header, footer contacts, and language switcher', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        equipment: [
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
            price: 1100,
            maxAcKw: 5,
            phases: 1,
          },
        ],
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Підбираємо сонячні панелі та розраховуємо монтаж під ваш дах',
    );
    expect(screen.getByRole('heading', { name: 'Чим ми займаємось' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Топ продажів' })).toBeInTheDocument();
    const header = screen.getByRole('banner');
    expect(within(header).getByRole('link', { name: COMPANY_NAME })).toHaveAttribute('href', '/');
    const nav = within(header).getByRole('navigation', { name: 'Головна навігація' });
    expect(within(nav).getByRole('link', { name: 'Головна' })).toHaveAttribute('href', '/');
    expect(within(nav).getByRole('link', { name: 'Каталог панелей' })).toHaveAttribute(
      'href',
      '/catalog',
    );
    expect(within(nav).getByRole('link', { name: 'Калькулятор даху' })).toHaveAttribute(
      'href',
      '/calculator',
    );
    expect(within(header).queryByRole('link', { name: 'Адмінка' })).not.toBeInTheDocument();

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).queryByRole('link', { name: 'Адмінка' })).not.toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: PHONE_NUMBER })).toHaveAttribute(
      'href',
      PHONE_HREF,
    );
    expect(
      within(footer).getByRole('button', { name: `Скопіювати адресу ${CONTACT_EMAIL}` }),
    ).toBeInTheDocument();

    expect(await screen.findByText('Jinko Solar Tiger Neo 440W')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/equipment', expect.anything());

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Solar panels you can buy and fit accurately on your roof',
    );
    expect(screen.getByRole('heading', { name: 'What we do' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Top Sellers' })).toBeInTheDocument();
    expect(within(header).getByRole('link', { name: 'Catalog' })).toHaveAttribute(
      'href',
      '/catalog',
    );
    expect(within(header).getByRole('link', { name: 'Calculator' })).toHaveAttribute(
      'href',
      '/calculator',
    );
    expect(within(header).queryByRole('link', { name: 'Admin Mode' })).not.toBeInTheDocument();
  });

  it('shows the roof calculator at /calculator', async () => {
    window.history.pushState({}, '', '/calculator');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({
          equipment: [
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
          ],
        }),
      ),
    );

    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Перевірте, які панелі підійдуть на ваш дах',
    );
    expect(await screen.findByLabelText('Сонячна панель')).toBeInTheDocument();
  });

  it('shows the public user catalog at /catalog', async () => {
    window.history.pushState({}, '', '/catalog');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({
          equipment: [
            {
              id: 'p1',
              type: 'panel',
              brand: 'Longi',
              model: 'Hi-MO 6',
              price: 140,
              wattage: 430,
              widthMm: 1134,
              heightMm: 1722,
            },
          ],
        }),
      ),
    );

    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Каталог сонячних панелей та інверторів',
    );
    expect(await screen.findByText('Longi Hi-MO 6')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Підібрати на дах' })).toHaveAttribute(
      'href',
      '/calculator?panel=p1',
    );
  });

  it('shows the passcode-protected admin page at /admin', () => {
    window.history.pushState({}, '', '/admin');
    vi.stubGlobal('fetch', vi.fn());

    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Панель адміністратора');
    expect(screen.getByLabelText('Пароль адміністратора')).toBeInTheDocument();
  });

  it('offers floating call and consultation buttons and a collapsible mobile navigation', () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ equipment: [] })));

    render(<App />);

    const callLink = screen.getByRole('link', { name: `Зателефонувати ${PHONE_NUMBER}` });
    expect(callLink).toHaveAttribute('href', PHONE_HREF);

    const messageLink = screen.getByRole('link', {
      name: 'Перейти до блоку консультації',
    });
    expect(messageLink).toHaveAttribute('href', '#consultation');

    const menuToggle = screen.getByRole('button', { name: 'Меню навігації' });
    expect(menuToggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(menuToggle);

    expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
    expect(menuToggle).toHaveAttribute('aria-controls', 'primary-navigation');
  });
});
