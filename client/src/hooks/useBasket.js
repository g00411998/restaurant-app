import { useContext } from 'react';
import BasketContext from '../context/BasketContext.js';

export default function useBasket() {
  const basket = useContext(BasketContext);

  if (!basket) {
    throw new Error('useBasket must be used inside BasketProvider');
  }

  return basket;
}
