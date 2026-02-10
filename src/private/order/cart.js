import React, { useEffect, useState } from 'react';

const useCart = () => {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const savedItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    setCartItems(savedItems);
  }, []);

  const saveCartItems = (items) => {
    localStorage.setItem('cartItems', JSON.stringify(items));
  };

  const addToCart = (product, saleQuantity, price) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.product.product_id === product.product_id);
      if (existingItem) {
        existingItem.quantity += saleQuantity;
        existingItem.price = price;
      } else {
        prevItems.push({ product, quantity: saleQuantity, price });
      }
      saveCartItems(prevItems);
      return [...prevItems];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => {
      const updatedItems = prevItems.filter((item) => item.product.product_id !== productId);
      saveCartItems(updatedItems);
      return updatedItems;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    saveCartItems([]);
  };

  // Nouvelle méthode pour calculer le prix total
  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  return {
    cartItems,
    addToCart,
    removeFromCart,
    clearCart,
    getTotalPrice, // Exporte la fonction getTotalPrice
  };
};

export default useCart;
