import React, { useEffect, useState } from 'react';
import { getDashboardSummary, getLowStock, getRecentOrders } from '../../api.js';

const getPayload = (response) => response.data?.data ?? response.data;
const money = (value) => `₹${Number(value || 0).toFixed(2)}`;

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getDashboardSummary(), getRecentOrders(), getLowStock()])
      .then(([summaryResponse, ordersResponse, stockResponse]) => {
        const ordersPayload = getPayload(ordersResponse);
        const stockPayload = getPayload(stockResponse);
        setSummary(getPayload(summaryResponse));
        setRecentOrders(Array.isArray(ordersPayload) ? ordersPayload : ordersPayload?.content || ordersPayload?.items || []);
        setLowStock(Array.isArray(stockPayload) ? stockPayload : stockPayload?.content || stockPayload?.items || []);
      })
      .catch((requestError) => setError(requestError.response?.data?.message || requestError.message || 'Could not load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p role="status" style={{ padding: 24 }}>Loading dashboard…</p>;

  const cards = [
    ['Total Revenue', money(summary?.totalRevenue ?? summary?.revenue)],
    ['Orders', summary?.totalOrders ?? summary?.orderCount ?? 0],
    ['Customers', summary?.totalCustomers ?? summary?.customerCount ?? 0],
    ['Products', summary?.totalProducts ?? summary?.productCount ?? 0]
  ];

  return (
    <main style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <h1>Admin Dashboard</h1>
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        {cards.map(([label, value]) => (
          <article key={label} style={{ padding: 18, border: '1px solid #ddd', borderRadius: 10 }}>
            <div>{label}</div><strong style={{ fontSize: 24 }}>{value}</strong>
          </article>
        ))}
      </section>
      <section style={{ marginTop: 28, overflowX: 'auto' }}>
        <h2>Recent Orders</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>{['Order', 'Customer', 'Status', 'Total'].map((heading) => <th key={heading} style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #ddd' }}>{heading}</th>)}</tr></thead>
          <tbody>
            {recentOrders.map((order) => (
              <tr key={order.orderId || order.id}>
                <td style={{ padding: 10 }}>{order.orderNumber || order.orderId || order.id}</td>
                <td style={{ padding: 10 }}>{order.customerName || order.customer?.name || '—'}</td>
                <td style={{ padding: 10 }}>{order.status || '—'}</td>
                <td style={{ padding: 10 }}>{money(order.totalAmount ?? order.total)}</td>
              </tr>
            ))}
            {!recentOrders.length && <tr><td colSpan="4" style={{ padding: 10 }}>No recent orders.</td></tr>}
          </tbody>
        </table>
      </section>
      <section style={{ marginTop: 28, overflowX: 'auto' }}>
        <h2>Low Stock</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>{['Product', 'Variant', 'Stock'].map((heading) => <th key={heading} style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #ddd' }}>{heading}</th>)}</tr></thead>
          <tbody>
            {lowStock.map((item) => (
              <tr key={item.variantId || item.productId || item.id}>
                <td style={{ padding: 10 }}>{item.productName || item.name || '—'}</td>
                <td style={{ padding: 10 }}>{item.variantName || item.variant?.name || '—'}</td>
                <td style={{ padding: 10 }}>{item.availableStock ?? item.stock ?? item.quantity ?? '—'}</td>
              </tr>
            ))}
            {!lowStock.length && <tr><td colSpan="3" style={{ padding: 10 }}>No low-stock products.</td></tr>}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AdminDashboard;
