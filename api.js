// import axios from 'axios';

// // Base URL jahan aapka backend chal raha hai
// const API = axios.create({
//   baseURL: 'http://localhost:8080/api/v1',
// });

// // Har request ke saath JWT Token automatically bhejne ke liye interceptor
// API.interceptors.request.use((req) => {
//   const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
//   if (token) {
//     req.headers.Authorization = `Bearer ${token}`;
//   }
//   return req;
// });

import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
});

// JWT Token Interceptor
API.interceptors.request.use(
  (config) => {
    const token =
      sessionStorage.getItem('accessToken') ||
      localStorage.getItem('accessToken') ||
      localStorage.getItem('adminToken') ||
      localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);
// ==========================================
// 1. AUTHENTICATION APIs (6)
// ==========================================
export const registerCustomer = (data) => API.post('/auth/register', data);
export const loginCustomer = (data) => API.post('/auth/login', data);
export const loginAdmin = (data) => API.post('/admin/auth/login', data);
export const socialLogin = (data) => API.post('/auth/social-login', data);
export const refreshToken = (data) => API.post('/auth/refresh', data);
export const logoutUser = (data) => API.post('/auth/logout', data);
export const getMyProfile = () => API.get('/customers/me');

// ==========================================
// 2. PRODUCTS & CATEGORIES (7)
// ==========================================
export const getProducts = (params) => API.get('/products', { params });
export const getProductById = (id) => API.get(`/products/${id}`);
export const getCategories = () => API.get('/categories');
export const getProductImages = (id) => API.get(`/products/${id}/images`);

// Admin Product APIs
export const uploadProductImage = (productId, formData) => API.post(`/admin/products/${productId}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const setPrimaryImage = (productId, imageId) => API.patch(`/admin/products/${productId}/images/${imageId}/primary`);
export const deleteProductImage = (productId, imageId) => API.delete(`/admin/products/${productId}/images/${imageId}`);

// ==========================================
// 3. CART & WISHLIST (9)
// ==========================================
export const getCart = () => API.get('/cart');
export const addToCart = (data) => API.post('/cart/items', data);
export const updateCartQuantity = (cartItemId, data) => API.patch(`/cart/items/${cartItemId}`, data);
export const removeFromCart = (cartItemId) => API.delete(`/cart/items/${cartItemId}`);
export const clearCart = () => API.delete('/cart');

export const getWishlist = () => API.get('/wishlist');
export const addToWishlist = (data) => API.post('/wishlist/items', data);
export const removeFromWishlist = (productId) => API.delete(`/wishlist/items/${productId}`);
export const clearWishlist = () => API.delete('/wishlist');

// ==========================================
// 4. ADDRESS & CHECKOUT (5)
// ==========================================
export const getAddresses = () => API.get('/addresses');
export const createAddress = (data) => API.post('/addresses', data);
export const updateAddress = (addressId, data) => API.put(`/addresses/${addressId}`, data);

export const checkoutPreview = (data) => API.post('/checkout/preview', data);
export const placeOrder = (data) => API.post('/checkout/orders', data);

// ==========================================
// 5. ORDERS & TRACKING (5)
// ==========================================
export const getMyOrders = (params) => API.get('/orders', { params });
export const getOrderById = (orderId) => API.get(`/orders/${orderId}`);
export const checkCancellationEligibility = (orderId) => API.get(`/orders/${orderId}/cancellation-eligibility`);
export const cancelOrder = (orderId, data) => API.post(`/orders/${orderId}/cancel`, data);
export const trackOrder = (orderId) => API.get(`/orders/${orderId}/tracking`);

// ==========================================
// 6. REVIEWS (4)
// ==========================================
export const getProductReviews = (productId, params) => API.get(`/products/${productId}/reviews`, { params });
export const submitReview = (productId, formData) => API.post(`/products/${productId}/reviews`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const markHelpful = (reviewId) => API.post(`/reviews/${reviewId}/helpful`);
export const removeHelpful = (reviewId) => API.delete(`/reviews/${reviewId}/helpful`);

// ==========================================
// 7. ADMIN DASHBOARD (4)
// ==========================================
export const getDashboardSummary = () => API.get('/admin/dashboard/summary');
export const getRecentOrders = () => API.get('/admin/dashboard/recent-orders');
export const getTopProducts = () => API.get('/admin/dashboard/top-products');
export const getLowStock = () => API.get('/admin/dashboard/low-stock');

// ==========================================
// 8. ADMIN PRODUCTS (6)
// ==========================================
export const getAllAdminProducts = (params) => API.get('/admin/products', { params });
export const getAdminProductById = (id) => API.get(`/admin/products/${id}`);
export const createProduct = (data) => API.post('/admin/products', data);
export const updateProduct = (id, data) => API.put(`/admin/products/${id}`, data);
export const adjustProductStock = (id, adjustment) => API.patch(`/admin/products/${id}/stock?adjustment=${adjustment}`);
export const deleteProduct = (id) => API.delete(`/admin/products/${id}`);

// ==========================================
// 9. ADMIN CUSTOMERS (4)
// ==========================================
export const getAllCustomers = (params) => API.get('/admin/customers', { params });
export const getCustomerById = (id) => API.get(`/admin/customers/${id}`);
export const createCustomerRecord = (data) => API.post('/admin/customers', data);
export const deactivateCustomer = (id) => API.delete(`/admin/customers/${id}`);

// ==========================================
// 10. ADMIN ORDERS (4)
// ==========================================
export const getAllAdminOrders = (params) => API.get('/admin/orders', { params });
export const getAdminOrderById = (id) => API.get(`/admin/orders/${id}`);
export const updateOrderStatus = (id, data) => API.patch(`/admin/orders/${id}/status`, data);
export const updateTracking = (id, data) => API.patch(`/admin/orders/${id}/tracking`, data);

// ==========================================
// 11. INVENTORY (3)
// ==========================================
export const getInventory = (params) => API.get('/admin/inventory', { params });
export const getLowStockInventory = () => API.get('/admin/inventory/low-stock');
export const adjustInventory = (variantId, data) => API.patch(`/admin/inventory/${variantId}`, data);

// ==========================================
// 12. ANALYTICS (4)
// ==========================================
export const getAnalyticsSummary = () => API.get('/admin/analytics/summary');
export const getSalesByState = () => API.get('/admin/analytics/sales-by-state');
export const getStatusDistribution = () => API.get('/admin/analytics/status-distribution');
export const getPaymentSummary = () => API.get('/admin/analytics/payment-summary');

// ==========================================
// 13. CMS / SETTINGS / BANNERS (6)
// ==========================================
export const getPublicSettings = () => API.get('/settings');
export const updateSettings = (data) => API.put('/admin/settings', data);

export const getAllBanners = () => API.get('/admin/banners');
export const createBanner = (formData) => API.post('/admin/banners', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const updateBanner = (id, formData) => API.patch(`/admin/banners/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const deleteBanner = (id) => API.delete(`/admin/banners/${id}`);