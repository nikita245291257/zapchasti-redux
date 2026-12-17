import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, Box, Container } from '@mui/material';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import LoginForm from './components/LoginForm';
import View from './components/View';
import NotFound from './components/NotFound';

const App = () => (
  <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa', display: 'flex', flexDirection: 'column' }}>
    <CssBaseline />
    <Header />
    <Container maxWidth="lg" sx={{ py: 4, flexGrow: 1 }}>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/view" element={<ProtectedRoute><View /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Container>
  </Box>
);

export default App;
