import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('fantail_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [currency, setCurrency] = useState('USD'); // USD, BDT, EUR

  const exchangeRates = {
    USD: { rate: 1, symbol: '$', label: 'USD' },
    BDT: { rate: 122, symbol: '৳', label: 'BDT' },
    EUR: { rate: 0.92, symbol: '€', label: 'EUR' }
  };

  const formatPrice = (amount) => {
    const numeric = Number(amount) || 0;
    const { rate, symbol } = exchangeRates[currency] || exchangeRates.USD;
    const converted = numeric * rate;
    if (currency === 'BDT') {
      return `${symbol}${Math.round(converted).toLocaleString()}`;
    }
    return `${symbol}${converted.toFixed(2)}`;
  };

  useEffect(() => {
    try {
      localStorage.setItem('fantail_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  const addToCart = (product, color, size, quantity = 1) => {
    const selectedColor = color || (product.colors && product.colors[0]?.name) || 'Default';
    const selectedSize = size || (product.sizes && product.sizes[0]) || 'M';

    setCart(prev => {
      const existingIndex = prev.findIndex(
        item => item.id === product.id && item.selectedColor === selectedColor && item.selectedSize === selectedSize
      );

      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex].quantity += quantity;
        return next;
      } else {
        return [
          ...prev,
          {
            id: product.id,
            title: product.title,
            price: Number(product.price),
            original_price: product.original_price ? Number(product.original_price) : null,
            image: (product.images && product.images[0]) || '',
            category_name: product.category_name,
            selectedColor,
            selectedSize,
            quantity
          }
        ];
      }
    });

    setIsCartOpen(true);
  };

  const updateQuantity = (id, color, size, newQty) => {
    if (newQty <= 0) {
      removeFromCart(id, color, size);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.id === id && item.selectedColor === color && item.selectedSize === size
          ? { ...item, quantity: newQty }
          : item
      )
    );
  };

  const removeFromCart = (id, color, size) => {
    setCart(prev =>
      prev.filter(
        item => !(item.id === id && item.selectedColor === color && item.selectedSize === size)
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedPromo(null);
  };

  const applyPromo = (code) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'MINIMAL10' || clean === 'FANTAIL10') {
      setAppliedPromo({ code: clean, discountPercent: 10 });
      return { success: true, message: '10% discount applied!' };
    } else if (clean === 'FIRST20') {
      setAppliedPromo({ code: clean, discountPercent: 20 });
      return { success: true, message: '20% special discount applied!' };
    }
    return { success: false, message: 'Invalid promo code. Try MINIMAL10' };
  };

  const removePromo = () => setAppliedPromo(null);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = appliedPromo ? (subtotal * appliedPromo.discountPercent) / 100 : 0;
  const shippingThreshold = 150;
  const shippingFee = subtotal >= shippingThreshold || subtotal === 0 ? 0 : 15;
  const total = Math.max(0, subtotal - discount + shippingFee);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        totalItems,
        subtotal,
        discount,
        shippingFee,
        shippingThreshold,
        total,
        appliedPromo,
        applyPromo,
        removePromo,
        promoCode,
        setPromoCode,
        currency,
        setCurrency,
        formatPrice,
        exchangeRates
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
