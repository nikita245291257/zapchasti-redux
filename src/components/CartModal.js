import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Typography, Button, Box, IconButton, Divider, CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  ShoppingCartCheckout as ShoppingCartCheckoutIcon
} from '@mui/icons-material';
import { toggleCart, updateCartQty, removeFromCart, clearCart } from '../store/slices/cartSlice';
import { checkoutParts } from '../store/slices/partsSlice';

const CartModal = ({ onCheckoutSuccess }) => {
  const dispatch = useDispatch();
  const { items, isOpen } = useSelector((state) => state.cart);
  const { actionLoading } = useSelector((state) => state.parts);

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.cartQty, 0);
  const totalCount = items.reduce((sum, item) => sum + item.cartQty, 0);

  const handleClose = () => {
    if (actionLoading) return;
    dispatch(toggleCart(false));
  };

  const handleCheckout = async () => {
    await dispatch(checkoutParts(items));
    dispatch(clearCart());
    dispatch(toggleCart(false));
    onCheckoutSuccess?.(`Заказ на сумму $${totalAmount} успешно оформлен!`);
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Корзина покупок {totalCount > 0 ? `(${totalCount} шт.)` : ''}</span>
        {items.length > 0 && (
          <Button
            size="small"
            color="error"
            disabled={actionLoading}
            onClick={() => dispatch(clearCart())}
          >
            Очистить
          </Button>
        )}
      </DialogTitle>
      <DialogContent dividers>
        {items.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            Корзина пуста. Добавьте детали из каталога.
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {items.map((item) => (
              <Box key={item.id}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {item.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Артикул: {item.article} • Цена: ${item.price} / шт.
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <IconButton
                      size="small"
                      disabled={actionLoading}
                      onClick={() => dispatch(updateCartQty({ id: item.id, qty: item.cartQty - 1 }))}
                    >
                      <RemoveIcon fontSize="small" />
                    </IconButton>
                    <Typography sx={{ minWidth: 24, textAlign: 'center', fontWeight: 600 }}>
                      {item.cartQty}
                    </Typography>
                    <IconButton
                      size="small"
                      disabled={actionLoading || item.cartQty >= item.maxQuantity}
                      onClick={() => dispatch(updateCartQty({ id: item.id, qty: item.cartQty + 1 }))}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <Typography variant="subtitle1" fontWeight={700} sx={{ minWidth: 65, textAlign: 'right' }}>
                    ${item.price * item.cartQty}
                  </Typography>

                  <IconButton
                    color="error"
                    size="small"
                    disabled={actionLoading}
                    onClick={() => dispatch(removeFromCart(item.id))}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
                <Divider sx={{ mt: 1.5 }} />
              </Box>
            ))}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
              <Typography variant="h6">Итого к оплате:</Typography>
              <Typography variant="h5" color="success.main" fontWeight={700}>
                ${totalAmount}
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={actionLoading}>
          Закрыть
        </Button>
        {items.length > 0 && (
          <Button
            variant="contained"
            color="success"
            startIcon={!actionLoading && <ShoppingCartCheckoutIcon />}
            onClick={handleCheckout}
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={22} color="inherit" /> : 'Оформить заказ'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default CartModal;
