import React, { useEffect, useState } from 'react';
import { addToCart, getProducts } from '../../api.js';

const getPayload = (response) => response.data?.data ?? response.data;

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getProducts()
      .then((response) => {
        const payload = getPayload(response);
        const rows = Array.isArray(payload) ? payload : payload?.content || payload?.items || [];
        if (active) setProducts(rows);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || requestError.message || 'Could not load products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const handleAddToCart = async () => {
    try {
      await addToCart({ variantId: 1, quantity: 1 });
      window.alert('Added to cart successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not add this product to cart.');
    }
  };

  if (loading) return <p role="status" style={{ padding: 24 }}>Loading products…</p>;

  return (
    <main style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <h1>Products</h1>
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      {!products.length && !error && <p>No products are currently available.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
        {products.map((product) => {
          const image = product.primaryImageUrl || product.imageUrl || product.images?.[0]?.url;
          const price = product.price ?? product.sellingPrice ?? product.variants?.[0]?.price;
          return (
            <article key={product.id || product.productId} style={{ padding: 16, border: '1px solid #e5e5e5', borderRadius: 12 }}>
              {image ? (
                <img src={image} alt={product.name || 'Product'} style={{ width: '100%', height: 190, objectFit: 'contain' }} />
              ) : (
                <div aria-label="No product image" style={{ height: 190, display: 'grid', placeItems: 'center', background: '#f5f5f5' }}>No image</div>
              )}
              <h2 style={{ fontSize: 18 }}>{product.name || product.title || 'Product'}</h2>
              <p>{price == null ? 'Price unavailable' : `₹${price}`}</p>
              <button type="button" onClick={handleAddToCart}>Add to Cart</button>
            </article>
          );
        })}
      </div>
    </main>
  );
};

export default Products;
