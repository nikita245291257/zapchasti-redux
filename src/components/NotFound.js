import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Typography, Button } from '@mui/material';

const NotFound = () => (
  <Box sx={{ textAlign: 'center', mt: 10 }}>
    <Typography variant="h1" color="primary" fontWeight={700}>
      404
    </Typography>
    <Typography variant="h5" color="text.secondary" sx={{ mb: 3 }}>
      Страница не найдена
    </Typography>
    <Button component={RouterLink} to="/login" variant="contained">
      Вернуться на главную
    </Button>
  </Box>
);

export default NotFound;
