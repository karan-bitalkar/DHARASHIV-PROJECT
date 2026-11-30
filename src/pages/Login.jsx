import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loginCustomer } from '../../api.js';
import SocialLoginButtons from '../components/SocialLoginButtons.jsx';

const pageStyle = {
  minHeight: '70vh',
  display: 'grid',
  placeItems: 'center',
  padding: 24,
  background: '#faf5ee'
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await loginCustomer({ email, password });
      const result = response.data?.data ?? response.data;
      const accessToken = result?.accessToken || result?.token;
      const role = result?.role || result?.user?.role;

      if (!accessToken) {
        throw new Error('Login response did not contain an access token.');
      }

      localStorage.setItem('accessToken', accessToken);
      if (role) localStorage.setItem('role', role);
      else localStorage.removeItem('role');

      if (role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(location.state?.from?.pathname || '/products', { replace: true });
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Unable to log in. Please check your credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={pageStyle}>
      <div style={{ width: '100%', maxWidth: 420, padding: 28, borderRadius: 16, background: '#fff', boxShadow: '0 8px 30px #00000012' }}>
        <form onSubmit={handleSubmit}>
          <h1 style={{ marginTop: 0 }}>Login</h1>
          <label style={{ display: 'block', marginBottom: 14 }}>
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              style={{ display: 'block', boxSizing: 'border-box', width: '100%', padding: 12, marginTop: 6 }}
            />
          </label>
          <label style={{ display: 'block', marginBottom: 18 }}>
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              style={{ display: 'block', boxSizing: 'border-box', width: '100%', padding: 12, marginTop: 6 }}
            />
          </label>
          {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
          <button type="submit" disabled={loading} style={{ width: '100%', padding: 12, cursor: loading ? 'wait' : 'pointer' }}>
            {loading ? 'Logging in…' : 'Login'}
          </button>
        </form>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0 8px', color: '#667085', fontSize: 13 }}>
          <span style={{ height: 1, flex: 1, background: '#e4e7ec' }} />
          <span>Or continue with</span>
          <span style={{ height: 1, flex: 1, background: '#e4e7ec' }} />
        </div>
        <SocialLoginButtons />
      </div>
    </main>
  );
};

export default Login;
