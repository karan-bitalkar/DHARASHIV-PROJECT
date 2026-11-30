import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getMyOrders } from '../../api.js';

const getPayload = (response) => response.data?.data ?? response.data;

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();

  useEffect(() => {
    getMyOrders()
      .then((response) => {
        const payload = getPayload(response);
        setOrders(Array.isArray(payload) ? payload : payload?.content || payload?.items || []);
      })
      .catch((requestError) => setError(requestError.response?.data?.message || requestError.message || 'Could not load orders.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p role="status" style={{ padding: 24 }}>Loading orders…</p>;

  return (
    <main style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <h1>My Orders</h1>
      {location.state?.successMessage && <p role="status" style={{ color: '#18794e' }}>{location.state.successMessage}</p>}
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      {!orders.length && !error && <p>You have no orders yet.</p>}
      {orders.map((order) => {
        const id = order.orderId || order.id;
        return (
          <article key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: 16, marginBottom: 12, border: '1px solid #ddd', borderRadius: 8 }}>
            <div>
              <strong>Order {order.orderNumber || id}</strong>
              <div>Status: {order.status || 'Unknown'}</div>
              <div>Total: ₹{Number(order.totalAmount ?? order.total ?? 0).toFixed(2)}</div>
            </div>
            <Link to={`/track-order/${id}`}>Track Order</Link>
          </article>
        );
      })}
    </main>
  );
};

export default Orders;
