import React, { useState, useEffect } from 'react';
import { 
  Card, Button, Typography, TextField, Chip, Snackbar, Alert, Box, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton 
} from '@mui/material';
import { Trash2, ShieldCheck, UserPlus, User, Edit3, X } from 'lucide-react';
import { io } from 'socket.io-client'; // Run: npm install socket.io-client
import nestApi from '../api/nestApi';

const UserAdmin = ({ token, role, onLogout }) => {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const isAdmin = role?.toLowerCase() === 'admin';

  useEffect(() => {
    if (isAdmin && token) {
      fetchUsers();
      
      // 🚀 Phase 13: Connect to Real-Time Updates
      const socket = io('http://localhost:3000'); 
      socket.on('user_list_changed', () => {
        fetchUsers(); // Auto-refresh when someone else makes a change!
      });
      return () => socket.disconnect();
    }
  }, [isAdmin, token]);

  const fetchUsers = async () => {
  try {
    const res = await nestApi.get('/users', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    // Because nestApi interceptor unwrapped it, 
    // res.data is now directly the array of users!
    setUsers(res.data || []); 
  } catch (err) {
    console.error("Fetch failed", err);
  }
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      if (editingId) {
        await nestApi.patch(`/users/${editingId}`, formData, config);
        setToast({ open: true, message: 'User Updated!', severity: 'success' });
      } else {
        await nestApi.post('/users', { ...formData, role: 'user' }, config);
        setToast({ open: true, message: 'User Created!', severity: 'success' });
      }
      resetForm();
      fetchUsers();
    } catch (err) {
      setToast({ open: true, message: 'Action Failed', severity: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Delete this user?")) return;
    try {
      await nestApi.delete(`/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setToast({ open: true, message: 'User Deleted', severity: 'info' });
      fetchUsers();
    } catch (err) {
      setToast({ open: true, message: 'Delete failed', severity: 'error' });
    }
  };

  const startEdit = (user) => {
    setEditingId(user._id);
    setFormData({ name: user.name, email: user.email, password: '' });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ name: '', email: '', password: '' });
  };

  return (
    <Box className="min-h-screen bg-slate-50">
      <nav className="bg-indigo-600 p-4 flex justify-between items-center shadow-lg text-white">
        <Typography variant="h6" className="font-bold flex items-center gap-2">
          <ShieldCheck /> {isAdmin ? "LIVE ADMIN PANEL" : "USER DASHBOARD"}
        </Typography>
        <Box className="flex items-center gap-4">
          <Chip label={role?.toUpperCase()} sx={{ bgcolor: 'white', fontWeight: 'bold' }} />
          <Button onClick={onLogout} color="inherit" variant="outlined">Logout</Button>
        </Box>
      </nav>

      <Box className="p-8">
        {isAdmin ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Card className="p-6 h-fit lg:col-span-1 shadow-md border-t-4 border-indigo-500">
              <Box className="flex justify-between items-center mb-4">
                <Typography variant="h6" className="flex items-center gap-2">
                  {editingId ? <Edit3 size={18}/> : <UserPlus size={18}/>} 
                  {editingId ? "Edit" : "New User"}
                </Typography>
                {editingId && <IconButton size="small" onClick={resetForm}><X size={16}/></IconButton>}
              </Box>
              <form onSubmit={handleSubmit} className="space-y-4">
                <TextField fullWidth label="Name" size="small" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                <TextField fullWidth label="Email" size="small" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                <TextField fullWidth label="Password" size="small" type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                <Button fullWidth variant="contained" type="submit" sx={{ bgcolor: '#4f46e5' }}>
                  {editingId ? "Update" : "Save"}
                </Button>
              </form>
            </Card>

            <TableContainer component={Paper} className="lg:col-span-3">
              <Table>
                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                  <TableRow>
                    <TableCell><b>NAME</b></TableCell>
                    <TableCell><b>EMAIL</b></TableCell>
                    <TableCell align="right"><b>ACTIONS</b></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u._id} hover>
                      <TableCell>{u.name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell align="right">
                        <IconButton color="primary" onClick={() => startEdit(u)}><Edit3 size={18}/></IconButton>
                        <IconButton color="error" onClick={() => handleDelete(u._id)}><Trash2 size={18}/></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        ) : (
          <Card className="p-10 text-center mx-auto max-w-lg shadow-xl mt-10 border-t-4 border-indigo-500">
            <User size={64} className="mx-auto text-indigo-400 mb-4" />
            <Typography variant="h4" className="font-bold">Welcome!</Typography>
          </Card>
        )}
      </Box>

      <Snackbar open={toast.open} autoHideDuration={3000} onClose={() => setToast({...toast, open: false})}>
        <Alert severity={toast.severity} variant="filled">{toast.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default UserAdmin;