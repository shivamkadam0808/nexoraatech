import React, { useState } from 'react';
import { Box, Card, TextField, Button, Typography, MenuItem, Select, FormControl, InputLabel, Alert } from '@mui/material';
import { ShieldCheck, User } from 'lucide-react';
import nestApi from '../api/nestApi';

const Login = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('user'); 
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
  e.preventDefault();
  setError('');
  try {
    const res = await nestApi.post('/auth/login', { email, password, role: selectedRole });

    // With the new Interceptor, res.data is now the clean object containing access_token
    if (res.data && res.data.access_token) {
      localStorage.setItem('token', res.data.access_token);
      onLoginSuccess(res.data.access_token); 
      console.log("Login Success!");
    }
  } catch (err) {
    // Check if error message is also wrapped
    const errMsg = err.response?.data?.message || "Login failed";
    setError(errMsg);
  }
};

  return (
    <Box className="h-screen flex items-center justify-center bg-indigo-50">
      <Card className="p-8 w-96 rounded-3xl shadow-2xl border-b-8 border-indigo-600">
        <Typography variant="h5" className="font-black mb-6 text-center text-indigo-900">SHIVAM PORTAL</Typography>
        <form onSubmit={handleLogin} className="space-y-5">
          {error && <Alert severity="error" className="mb-4">{error}</Alert>}
          <TextField fullWidth label="Email" onChange={(e) => setEmail(e.target.value)} required />
          <TextField fullWidth label="Password" type="password" onChange={(e) => setPassword(e.target.value)} required />
          <FormControl fullWidth>
            <InputLabel>Login As</InputLabel>
            <Select value={selectedRole} label="Login As" onChange={(e) => setSelectedRole(e.target.value)}>
              <MenuItem value="admin"><Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><ShieldCheck size={18}/> Admin</Box></MenuItem>
              <MenuItem value="user"><Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><User size={18}/> Normal User</Box></MenuItem>
            </Select>
          </FormControl>
          <Button fullWidth type="submit" variant="contained" className="bg-indigo-600 py-3 font-bold" sx={{ mt: 2, bgcolor: '#4f46e5' }}>Enter System</Button>
        </form>
      </Card>
    </Box>
  );
};

export default Login;