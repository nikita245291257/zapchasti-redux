import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, CircularProgress
} from '@mui/material';
import { createPart, editPart } from '../store/slices/partsSlice';
import { updateCartQty, removeFromCart } from '../store/slices/cartSlice';
import { partsAPI } from '../services/api';

const PartFormModal = ({ open, onClose, initialData = null, onSuccess }) => {
  const isEdit = Boolean(initialData);

  const [name, setName] = useState('');
  const [article, setArticle] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [errors, setErrors] = useState({});

  const dispatch = useDispatch();
  const { actionLoading } = useSelector((state) => state.parts);
  const cartItems = useSelector((state) => state.cart.items);

  useEffect(() => {
    if (open) {
      if (initialData) {
        setName(initialData.name);
        setArticle(initialData.article);
        setPrice(String(initialData.price));
        setQuantity(String(initialData.quantity));
      } else {
        setName('');
        setArticle('');
        setPrice('');
        setQuantity('');
      }
      setErrors({});
    }
  }, [open, initialData]);

  const handleClose = () => {
    if (actionLoading) return;
    onClose();
  };

  const validate = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Укажите название детали';
    } else if (name.trim().length < 2) {
      newErrors.name = 'Минимум 2 символа';
    }

    if (!article.trim()) {
      newErrors.article = 'Укажите артикул';
    } else if (!/^[A-Za-z0-9-]+$/.test(article.trim())) {
      newErrors.article = 'Только латинские буквы, цифры и дефис';
    } else if (!partsAPI.isArticleUnique(article, initialData?.id)) {
      newErrors.article = 'Запчасть с таким артикулом уже существует';
    }

    const numPrice = Number(price);
    if (price === '') {
      newErrors.price = 'Укажите цену';
    } else if (isNaN(numPrice) || numPrice <= 0) {
      newErrors.price = 'Цена должна быть больше 0';
    }

    const numQty = Number(quantity);
    if (quantity === '') {
      newErrors.quantity = 'Укажите количество';
    } else if (!Number.isInteger(numQty) || numQty < 0) {
      newErrors.quantity = 'Целое число (0 или больше)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: name.trim(),
      article: article.trim().toUpperCase(),
      price: Number(price),
      quantity: Number(quantity)
    };

    if (isEdit) {
      await dispatch(editPart({ ...payload, id: initialData.id }));

      // Синхронизируем корзину, если остаток уменьшился или стал 0
      const inCart = cartItems.find((i) => i.id === initialData.id);
      if (inCart) {
        if (payload.quantity === 0) {
          dispatch(removeFromCart(initialData.id));
        } else if (inCart.cartQty > payload.quantity) {
          dispatch(updateCartQty({ id: initialData.id, qty: payload.quantity }));
        }
      }

      onSuccess?.(`Запчасть «${payload.name}» обновлена`);
    } else {
      await dispatch(createPart(payload));
      onSuccess?.(`Запчасть «${payload.name}» добавлена в каталог`);
    }

    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle>{isEdit ? 'Редактировать запчасть' : 'Добавить запчасть'}</DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            label="Название детали"
            margin="dense"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={Boolean(errors.name)}
            helperText={errors.name}
            disabled={actionLoading}
          />
          <TextField
            fullWidth
            label="Артикул (например: TR-100)"
            margin="dense"
            value={article}
            onChange={(e) => setArticle(e.target.value)}
            error={Boolean(errors.article)}
            helperText={errors.article}
            disabled={actionLoading}
          />
          <TextField
            fullWidth
            type="number"
            label="Цена ($)"
            margin="dense"
            inputProps={{ min: 0.01, step: 0.01 }}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            error={Boolean(errors.price)}
            helperText={errors.price}
            disabled={actionLoading}
          />
          <TextField
            fullWidth
            type="number"
            label="Количество (шт.)"
            margin="dense"
            inputProps={{ min: 0, step: 1 }}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            error={Boolean(errors.quantity)}
            helperText={errors.quantity}
            disabled={actionLoading}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={actionLoading}>
            Отмена
          </Button>
          <Button type="submit" variant="contained" disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={22} color="inherit" /> : isEdit ? 'Сохранить' : 'Добавить'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default PartFormModal;
