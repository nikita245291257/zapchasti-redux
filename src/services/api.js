let parts = [
  { id: 1, name: "Тормозные колодки", article: "TR-100", price: 25, quantity: 10 },
  { id: 2, name: "Масляный фильтр", article: "MF-500", price: 8, quantity: 25 },
  { id: 3, name: "Свеча зажигания", article: "SP-123", price: 15, quantity: 50 },
  { id: 4, name: "Амортизатор", article: "AM-700", price: 107, quantity: 8 },
  { id: 5, name: "Ремень ГРМ", article: "TB-200", price: 235, quantity: 15 },
  { id: 6, name: "Аккумулятор", article: "AK-900", price: 340, quantity: 5 },
];

export const partsAPI = {
  fetchParts: () => new Promise((res) => setTimeout(() => res([...parts]), 500)),
  addPart: (part) => new Promise((res) => setTimeout(() => {
    const maxId = parts.length ? Math.max(...parts.map((p) => p.id)) : 0;
    const newPart = { ...part, id: maxId + 1 };
    parts = [...parts, newPart];
    res(newPart);
  }, 400)),
  updatePart: (updatedPart) => new Promise((res) => setTimeout(() => {
    parts = parts.map((p) => (p.id === updatedPart.id ? updatedPart : p));
    res(updatedPart);
  }, 400)),
  deletePart: (id) => new Promise((res) => setTimeout(() => {
    parts = parts.filter((p) => p.id !== id);
    res(id);
  }, 400)),
  checkoutOrder: (cartItems) => new Promise((res) => setTimeout(() => {
    parts = parts.map((p) => {
      const inCart = cartItems.find((item) => item.id === p.id);
      return inCart ? { ...p, quantity: Math.max(0, p.quantity - inCart.cartQty) } : p;
    });
    res([...parts]);
  }, 500)),
  isArticleUnique: (article, excludeId = null) =>
    !parts.some((p) => p.id !== excludeId && p.article.trim().toLowerCase() === article.trim().toLowerCase())
};

export const authAPI = {
  login: (username, password) => new Promise((res, rej) => setTimeout(() => {
    if (username.trim() === 'admin' && password === '1234') res({ name: username.trim() });
    else rej(new Error("Неверный логин или пароль"));
  }, 500))
};
