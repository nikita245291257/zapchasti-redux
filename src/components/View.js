import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, Grid, Card, CardContent, CardActions,
  Chip, CircularProgress, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions, TextField, InputAdornment,
  FormControlLabel, Switch, Snackbar, Alert, IconButton, Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AddShoppingCart as AddShoppingCartIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { loadParts, removePart, editPart } from '../store/slices/partsSlice';
import { addToCart, removeFromCart } from '../store/slices/cartSlice';
import PartFormModal from './PartFormModal';
import CartModal from './CartModal';

const View = () => {
  const dispatch = useDispatch();
  const { items, loading, actionLoading } = useSelector((state) => state.parts);
  const cartItems = useSelector((state) => state.cart.items);

  const [searchQuery, setSearchQuery] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [savedQuantities, setSavedQuantities] = useState({});

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [partToEdit, setPartToEdit] = useState(null);
  const [partToDelete, setPartToDelete] = useState(null);

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const showToast = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  useEffect(() => {
    dispatch(loadParts());
  }, [dispatch]);

  const filteredItems = useMemo(() => {
    return items.filter((part) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        part.name.toLowerCase().includes(q) ||
        part.article.toLowerCase().includes(q);
      const matchesStock = !onlyInStock || part.quantity > 0;
      return matchesSearch && matchesStock;
    });
  }, [items, searchQuery, onlyInStock]);

  const handleToggleStock = async (part) => {
    if (part.quantity > 0) {
      setSavedQuantities((prev) => ({ ...prev, [part.id]: part.quantity }));
      await dispatch(editPart({ ...part, quantity: 0 }));
      dispatch(removeFromCart(part.id));
      showToast(`«${part.name}» убрана из наличия`, 'warning');
    } else {
      const restoredQty = savedQuantities[part.id] || 10;
      await dispatch(editPart({ ...part, quantity: restoredQty }));
      showToast(`«${part.name}» возвращена в наличие (${restoredQty} шт.)`, 'success');
    }
  };

  const handleConfirmDelete = async () => {
    if (!partToDelete) return;
    await dispatch(removePart(partToDelete.id));
    dispatch(removeFromCart(partToDelete.id));
    showToast(`Запчасть «${partToDelete.name}» удалена`, 'info');
    setPartToDelete(null);
  };

  const handleAddToCart = (part) => {
    const inCart = cartItems.find((i) => i.id === part.id);
    if (inCart && inCart.cartQty >= part.quantity) {
      showToast('Достигнут максимальный остаток на складе', 'warning');
      return;
    }
    dispatch(addToCart(part));
    showToast(`«${part.name}» добавлена в корзину`);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" fontWeight={600}>
          Каталог автозапчастей
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setIsAddOpen(true)}>
          Добавить запчасть
        </Button>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Поиск по названию или артикулу..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ minWidth: { xs: '100%', sm: 320 }, bgcolor: 'background.paper' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
            endAdornment: searchQuery && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearchQuery('')}>
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            )
          }}
        />
        <FormControlLabel
          control={<Switch checked={onlyInStock} onChange={(e) => setOnlyInStock(e.target.checked)} />}
          label="Только в наличии"
        />
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', my: 8, gap: 2 }}>
          <CircularProgress size={48} />
          <Typography color="text.secondary">Загрузка деталей...</Typography>
        </Box>
      ) : filteredItems.length === 0 ? (
        <Typography variant="body1" color="text.secondary" align="center" sx={{ my: 8 }}>
          {items.length === 0
            ? 'В каталоге пока нет запчастей.'
            : 'По вашему запросу ничего не найдено.'}
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {filteredItems.map((part) => {
            const inCartQty = cartItems.find((i) => i.id === part.id)?.cartQty || 0;
            const isOutOfStock = part.quantity === 0;

            return (
              <Grid item xs={12} sm={6} md={4} key={part.id}>
                <Card
                  elevation={2}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    opacity: isOutOfStock ? 0.8 : 1
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5, gap: 1 }}>
                      <Typography variant="h6" component="h3" fontWeight={600}>
                        {part.name}
                      </Typography>
                      <Chip label={part.article} size="small" color="primary" variant="outlined" />
                    </Box>
                    <Typography variant="h5" color="success.main" fontWeight={700} sx={{ mb: 1 }}>
                      ${part.price}
                    </Typography>
                    <Typography variant="body2" color={isOutOfStock ? 'error.main' : 'text.secondary'} fontWeight={isOutOfStock ? 600 : 400}>
                      {isOutOfStock ? 'Нет в наличии' : `В наличии: ${part.quantity} шт.`}
                    </Typography>
                  </CardContent>

                  <CardActions sx={{ px: 2, pb: 2, justifyContent: 'space-between' }}>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<AddShoppingCartIcon />}
                      disabled={isOutOfStock || inCartQty >= part.quantity || actionLoading}
                      onClick={() => handleAddToCart(part)}
                    >
                      {inCartQty > 0 ? `В корзине (${inCartQty})` : 'В корзину'}
                    </Button>

                    <Box>
                      <Tooltip title={isOutOfStock ? 'Вернуть в наличие' : 'Убрать из наличия'}>
                        <IconButton
                          size="small"
                          color={isOutOfStock ? 'success' : 'warning'}
                          disabled={actionLoading}
                          onClick={() => handleToggleStock(part)}
                        >
                          {isOutOfStock ? <CheckCircleIcon fontSize="small" /> : <BlockIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Редактировать">
                        <IconButton size="small" color="primary" disabled={actionLoading} onClick={() => setPartToEdit(part)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Удалить">
                        <IconButton size="small" color="error" disabled={actionLoading} onClick={() => setPartToDelete(part)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <PartFormModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <PartFormModal
        open={Boolean(partToEdit)}
        initialData={partToEdit}
        onClose={() => setPartToEdit(null)}
        onSuccess={(msg) => showToast(msg)}
      />

      <CartModal onCheckoutSuccess={(msg) => showToast(msg)} />

      <Dialog
        open={Boolean(partToDelete)}
        onClose={() => !actionLoading && setPartToDelete(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Удалить запчасть?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Вы действительно хотите удалить <strong>{partToDelete?.name}</strong> (артикул: {partToDelete?.article})?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPartToDelete(null)} disabled={actionLoading}>
            Отмена
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained" disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={22} color="inherit" /> : 'Удалить'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default View;
