import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test/test-utils';
import { ProductCard } from './ProductCard';

const mockProduct = {
  _id: 'prod-123',
  name: 'Wireless Mechanical Keyboard',
  description: 'Tactile switches with Bluetooth connectivity',
  price: 120,
  category: 'electronics',
  stock: 10,
};

describe('ProductCard', () => {
  it('renders product title, formatted price, and Add to Cart button', () => {
    renderWithProviders(<ProductCard product={mockProduct} />);

    expect(screen.getByText('Wireless Mechanical Keyboard')).toBeInTheDocument();
    expect(screen.getByText(/\$120(\.00)?/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add to cart/i })).toBeInTheDocument();
  });

  it('dispatches addToCart and adds the item to Redux store on click', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<ProductCard product={mockProduct} />);

    const addButton = screen.getByRole('button', { name: /add to cart/i });
    await user.click(addButton);

    const cartItems = store.getState().cart.items;
    expect(cartItems).toHaveLength(1);
    expect(cartItems[0].name).toBe('Wireless Mechanical Keyboard');
  });
});
