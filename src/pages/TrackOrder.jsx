import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { trackOrder } from '../../api.js';

const getPayload = (response) => response.data?.data ?? response.data;

const TrackOrder = () => {
  const { orderId } = useParams();
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    trackOrder(orderId)
      .then((response) => {
        if (active) setTracking(getPayload(response));
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load tracking details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [orderId]);

  if (loading) return <p role="status" style={{ padding: 24 }}>Loading tracking…</p>;

  const timeline = tracking?.timeline || tracking?.statusHistory || tracking?.history || [];

  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: 24 }}>
      <Link to="/orders">← My Orders</Link>
      <h1>Track Order {tracking?.orderNumber || orderId}</h1>
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      {tracking && (
        <>
          <p>Current status: <strong>{tracking.status || 'Unknown'}</strong></p>
          {timeline.length ? (
            <ol style={{ paddingLeft: 24 }}>
              {timeline.map((entry, index) => (
                <li key={entry.id || `${entry.status}-${entry.changedAt || index}`} style={{ margin: '16px 0' }}>
                  <strong>{entry.status || entry.title || 'Status update'}</strong>
                  {entry.description && <div>{entry.description}</div>}
                  {(entry.changedAt || entry.timestamp || entry.createdAt) && (
                    <time>{new Date(entry.changedAt || entry.timestamp || entry.createdAt).toLocaleString()}</time>
                  )}
                </li>
              ))}
            </ol>
          ) : <p>No tracking updates are available yet.</p>}
        </>
      )}
    </main>
  );
};

export default TrackOrder;
