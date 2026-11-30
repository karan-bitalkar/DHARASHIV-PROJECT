import React from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App.jsx';
import MobileSplash from './MobileSplash.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId="1046810343322-k7fe0qfk7crimgmpsircl7oa59e1s3eu.apps.googleusercontent.com">
      <App />
      <MobileSplash />
    </GoogleOAuthProvider>
  </React.StrictMode>
);
