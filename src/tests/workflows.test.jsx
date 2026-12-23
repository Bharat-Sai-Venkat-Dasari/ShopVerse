import { beforeEach, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { resetAllDemoData } from '../data/initSeed';
import { STORAGE_KEYS } from '../constants/storageKeys';

beforeEach(() => {
  resetAllDemoData();
});

function openPage(path, role) {
  if (role) {
    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)).find((u) => u.role === role);
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ userId: user.id, role }));
  }
  window.history.replaceState(null, '', path);
  render(<App />);
}

it('registers a customer and renders the overview', () => {
  openPage('/register');
  const data = {
    name: 'Example Tester',
    email: 'tester@example.org',
    phone: '9876543201',
    password: 'Test123',
    confirm: 'Test123',
  };
  for (const [key, value] of Object.entries(data)) {
    fireEvent.change(document.getElementById('reg-' + key), { target: { value } });
  }
  fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));
  expect(screen.getByText(/Welcome back, Example Tester/)).toBeInTheDocument();
});

it.each([
  ['/account/orders/NC26100101', 'Tracking history'],
  ['/account/orders/NC26100101?print=true', 'ShopVerse · Invoice'],
  ['/account/orders/NC26100108', 'Order Not Found'],
  ['/order-success/NC26100108', 'Order record not found'],
])('renders only the signed-in customer’s order at %s', (path, heading) => {
  openPage(path, 'customer');
  expect(screen.getByText(heading)).toBeInTheDocument();
});

it.each([
  'brands',
  'sellers',
  'subcategories',
  'inventory',
  'returns',
  'refunds',
  'promotions',
  'banners',
  'notifications',
])('opens the admin %s page', (route) => {
  openPage('/admin/' + route, 'admin');
  expect(document.querySelector('h1')).toHaveTextContent(new RegExp(route, 'i'));
});
