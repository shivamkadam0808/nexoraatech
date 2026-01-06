import React, { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { ThemeProvider, createTheme, CssBaseline, Box, CircularProgress } from '@mui/material';
import Login from './components/Login';
import UserAdmin from './components/UserAdmin';

const theme = createTheme({ palette: { primary: { main: '#6366f1' } } });

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setRole(null);
    setLoading(false);
  };

  const processToken = (tokenValue) => {
    try {
      const decoded = jwtDecode(tokenValue);
      console.log("🔓 Decoded Role:", decoded.role);
      setRole(decoded.role || 'user');
    } catch (e) {
      handleLogout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      processToken(token);
    } else {
      setLoading(false);
    }
  }, [token]);

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  if (loading) return <Box sx={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}><CircularProgress /></Box>;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {!token ? (
        <Login onLoginSuccess={handleLoginSuccess} />
      ) : (
        /* Only render UserAdmin if role exists to prevent .toUpperCase() crash */
        role && <UserAdmin token={token} role={role} onLogout={handleLogout} />
      )}
    </ThemeProvider>
  );
}

export default App;