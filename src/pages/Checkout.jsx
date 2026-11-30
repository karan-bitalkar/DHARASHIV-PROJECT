import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkoutPreview, createAddress, getAddresses, placeOrder } from '../../api.js';

const getPayload = (response) => response.data?.data ?? response.data;
const money = (value) => Number(value || 0).toFixed(2);
const emptyAddress = { fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', postalCode: '' };

const Checkout = () => {
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState('');
  const [form, setForm] = useState(emptyAddress);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getAddresses()
      .then((response) => {
        const payload = getPayload(response);
        const rows = Array.isArray(payload) ? payload : payload?.content || payload?.items || [];
        setAddresses(rows);
        if (rows.length) setAddressId(String(rows[0].addressId || rows[0].id));
      })
      .catch((requestError) => setError(requestError.response?.data?.message || requestError.message || 'Could not load addresses.'))
      .finally(() => setLoading(false));
  }, []);

  const handleAddressChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleCreateAddress = async (event) => {
    event.preventDefault();
    setError('');
    setSavingAddress(true);
    try {
      const response = await createAddress(form);
      const created = getPayload(response);
      const id = created.addressId || created.id;
      const nextAddress = { ...created, ...form, addressId: id };
      setAddresses((current) => [...current, nextAddress]);
      setAddressId(String(id));
      setForm(emptyAddress);
      setPreview(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not save this address.');
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePreview = async () => {
    if (!addressId) {
      setError('Select or add a delivery address first.');
      return;
    }
    setError('');
    setPreview(null);
    try {
      const response = await checkoutPreview({ addressId });
      setPreview(getPayload(response));
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not calculate checkout total.');
    }
  };

  const handlePlaceOrder = async () => {
    setError('');
    setPlacingOrder(true);
    try {
      await placeOrder({ addressId });
      navigate('/orders', { replace: true, state: { successMessage: 'Your order was placed successfully.' } });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not place your order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) return <p role="status" style={{ padding: 24 }}>Loading checkout…</p>;
  const breakdown = preview?.priceBreakdown || preview || {};

  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: 24 }}>
      <h1>Checkout</h1>
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      <section>
        <h2>Delivery address</h2>
        {addresses.map((address) => {
          const id = String(address.addressId || address.id);
          return (
            <label key={id} style={{ display: 'block', padding: 12, marginBottom: 8, border: '1px solid #ddd', borderRadius: 8 }}>
              <input type="radio" name="address" value={id} checked={addressId === id} onChange={() => { setAddressId(id); setPreview(null); }} />
              {' '}{address.fullName || address.name} — {[address.addressLine1, address.city, address.state, address.postalCode].filter(Boolean).join(', ')}
            </label>
          );
        })}
        <form onSubmit={handleCreateAddress} style={{ display: 'grid', gap: 10, marginTop: 18 }}>
          <h3>Add a new address</h3>
          {[
            ['fullName', 'Full name'],
            ['phone', 'Phone'],
            ['addressLine1', 'Address line 1'],
            ['addressLine2', 'Address line 2 (optional)'],
            ['city', 'City'],
            ['state', 'State'],
            ['postalCode', 'Postal code']
          ].map(([name, label]) => (
            <input
              key={name}
              name={name}
              aria-label={label}
              placeholder={label}
              required={!['addressLine2'].includes(name)}
              value={form[name]}
              onChange={handleAddressChange}
            />
          ))}
          <button type="submit" disabled={savingAddress}>{savingAddress ? 'Saving…' : 'Save Address'}</button>
        </form>
      </section>
      <section style={{ marginTop: 24 }}>
        <button type="button" onClick={handlePreview} disabled={!addressId}>Place Order / Preview Total</button>
        {preview && (
          <div style={{ marginTop: 18, padding: 16, background: '#f7f7f7', borderRadius: 8 }}>
            <h2>Price breakdown</h2>
            <p>CGST: ₹{money(breakdown.cgst ?? breakdown.cgstAmount)}</p>
            <p>SGST: ₹{money(breakdown.sgst ?? breakdown.sgstAmount)}</p>
            <p>Delivery: ₹{money(breakdown.deliveryCharge ?? breakdown.deliveryAmount)}</p>
            <p><strong>Total: ₹{money(breakdown.total ?? breakdown.grandTotal ?? preview.totalAmount)}</strong></p>
            <button type="button" onClick={handlePlaceOrder} disabled={placingOrder}>
              {placingOrder ? 'Placing order…' : 'Confirm & Place Order'}
            </button>
          </div>
        )}
      </section>
    </main>
  );
};

export default Checkout;
