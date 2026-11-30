import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import FacebookLogin from 'react-facebook-login';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import { socialLogin } from '../services/api.js';

const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID || '2244688383061905';

const buttonStyle = {
  width: '100%',
  minHeight: 44,
  marginTop: 0,
  padding: '10px 16px',
  border: '1px solid #1877f2',
  borderRadius: 8,
  background: '#1877f2',
  color: '#fff',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer'
};

const getApiResult = (response) => response.data?.data ?? response.data;

const SocialLoginButtons = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSocialLogin = async (userData, provider) => {
    setError('');
    setLoading(true);
    try {
      const response = await socialLogin({
        provider,
        email: userData.email,
        name: userData.name,
        providerToken: userData.providerToken,
        providerUserId: userData.providerUserId
      });
      const result = getApiResult(response);
      const accessToken = result?.accessToken || result?.token;
      const role = result?.role || result?.user?.role;

      if (!accessToken) {
        throw new Error('Social login response did not contain an access token.');
      }

      localStorage.setItem('accessToken', accessToken);
      if (role) localStorage.setItem('role', role);
      else localStorage.removeItem('role');
      navigate('/products', { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Social login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = (credentialResponse) => {
    try {
      if (!credentialResponse.credential) {
        throw new Error('Google did not return a credential.');
      }
      const claims = jwtDecode(credentialResponse.credential);
      const name = [claims.given_name, claims.family_name].filter(Boolean).join(' ').trim() || claims.name;
      if (!claims.email || !name) {
        throw new Error('Google account did not provide an email and name.');
      }
      handleSocialLogin({
        email: claims.email,
        name,
        providerUserId: claims.sub,
        providerToken: credentialResponse.credential
      }, 'GOOGLE');
    } catch (decodeError) {
      setError(decodeError.message || 'Could not read the Google account details.');
    }
  };

  const onFacebookSuccess = (response) => {
    if (response?.error || !response?.accessToken || !response?.email) {
      setError(response?.error?.message || 'Facebook login did not return a verified account.');
      return;
    }
    handleSocialLogin({
      email: response.email,
      name: response.name,
      providerUserId: response.userID,
      providerToken: response.accessToken
    }, 'FACEBOOK');
  };

  return (
    <section aria-label="Social login" style={{ width: '100%', marginTop: 16 }}>
      <div style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', opacity: loading ? 0.6 : 1, pointerEvents: loading ? 'none' : 'auto' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google login was cancelled or failed.')}
            text="continue_with"
            size="large"
            width="360"
            useOneTap={false}
          />
        </div>

        <div style={{ width: '100%', opacity: loading ? 0.6 : 1, pointerEvents: loading ? 'none' : 'auto' }}>
          <FacebookLogin
            appId={facebookAppId}
            autoLoad={false}
            fields="name,email,picture"
            scope="email"
            callback={onFacebookSuccess}
            icon="fa-facebook"
            textButton=" Continue with Facebook"
            cssClass="my-facebook-button-class"
            tag="button"
            isDisabled={loading}
            buttonStyle={buttonStyle}
          />
        </div>
      </div>
      {loading && <p role="status" style={{ marginBottom: 0, textAlign: 'center' }}>Signing in…</p>}
      {error && <p role="alert" style={{ color: '#b42318', fontSize: 13 }}>{error}</p>}
    </section>
  );
};

export default SocialLoginButtons;
