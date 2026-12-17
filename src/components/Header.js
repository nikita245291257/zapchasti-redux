import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Badge } from '@mui/material';
import {
  BuildCircle as BuildCircleIcon,
  Logout as LogoutIcon,
  ShoppingCart as ShoppingCartIcon
} from '@mui/icons-material';
import { logout } from '../store/slices/authSlice';
import { toggleCart, clearCart } from '../store/slices/cartSlice';

const Header = () => {
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items);
  const dispatch = useDispatch();

  const totalCount = cartItems.reduce((sum, item) => sum + item.cartQty, 0);

  const handleLogout = () => {
    dispatch(clearCart());
    dispatch(logout());
  };

  return (
    <AppBar position="static" elevation={2}>
      <Toolbar>
        <BuildCircleIcon sx={{ mr: 1.5, fontSize: 30 }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
          ДеталиПрофи
        </Typography>
        {user && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton color="inherit" onClick={() => dispatch(toggleCart(true))} aria-label="Корзина">
              <Badge badgeContent={totalCount} color="error">
                <ShoppingCartIcon />
              </Badge>
            </IconButton>
            <Typography variant="body1" sx={{ display: { xs: 'none', sm: 'block' } }}>
              Пользователь: <strong>{user.name}</strong>
            </Typography>
            <Button
              color="inherit"
              variant="outlined"
              size="small"
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
            >
              Выйти
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
