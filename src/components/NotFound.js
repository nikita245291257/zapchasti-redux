import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Box, Typography, Button } from '@mui/material';

const NotFound = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <Box sx={{ textAlign: 'center', mt: 10 }}>
      <Typography variant="h1" color="primary" fontWeight={700}>
        404
      </Typography>
      <Typography variant="h5" color="text.secondary" sx={{ mb: 3 }}>
        Страница не найдена
      </Typography>
      <Button component={RouterLink} to={user ? '/view' : '/login'} variant="contained">
        {user ? 'Вернуться в каталог' : 'Перейти ко входу'}
      </Button>
    </Box>
  );
};

export default NotFound;
