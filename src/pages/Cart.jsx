import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCart, removeFromCart } from '../../api.js';

const getPayload = (response) => response.data?.data ?? response.data;
const money = (value) => Number(value || 0).toFixed(2);

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCart = async () => {
    const response = await getCart();
    setCart(getPayload(response));
  };

  useEffect(() => {
    loadCart()
      .catch((requestError) => setError(requestError.response?.data?.message || requestError.message || 'Could not load cart.'))
      .finally(() => setLoading(false));
  }, []);

  const items = cart?.items || cart?.cartItems || [];
  const itemCount = items.reduce((total, item) => total + Number(item.quantity || 0), 0);
  const subtotal = Number(cart?.subtotal ?? items.reduce(
    (total, item) => total + Number(item.unitPrice ?? item.price ?? item.product?.price ?? 0) * Number(item.quantity || 0),
    0
  ));

  const handleRemove = async (item) => {
    setError('');
    try {
      await removeFromCart(item.cartItemId || item.id);
      await loadCart();
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not remove this cart item.');
    }
  };

  if (loading) return <p role="status" style={{ padding: 24 }}>Loading cart…</p>;

  return (
    <main style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <h1>Your Cart</h1>
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      <p>{itemCount} item{itemCount === 1 ? '' : 's'}</p>
      {items.length === 0 ? <p>Your cart is empty.</p> : items.map((item) => (
        <article key={item.cartItemId || item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: 16, borderBottom: '1px solid #ddd' }}>
          <div>
            <strong>{item.productName || item.product?.name || item.name || 'Product'}</strong>
            <div>Quantity: {item.quantity}</div>
          </div>
          <div>
            <div>₹{money(Number(item.unitPrice ?? item.price ?? item.product?.price ?? 0) * Number(item.quantity || 0))}</div>
            <button type="button" onClick={() => handleRemove(item)}>Remove</button>
          </div>
        </article>
      ))}
      <p><strong>Subtotal: ₹{money(subtotal)}</strong></p>
      <Link to="/checkout" aria-disabled={!items.length} style={{ pointerEvents: items.length ? 'auto' : 'none', opacity: items.length ? 1 : 0.5 }}>
        <button type="button" disabled={!items.length}>Proceed to Checkout</button>
      </Link>
    </main>
  );
};

export default Cart;
