import { useEffect, useMemo, useState } from 'react';
import BasketContext from './BasketContext.js';
import { BASKET_STORAGE_KEY, MAX_QUANTITY_PER_LINE } from '../constants.js';

function loadSavedBasket() {
  try {
    const savedLines = JSON.parse(localStorage.getItem(BASKET_STORAGE_KEY));
    return Array.isArray(savedLines) ? savedLines : [];
  } catch {
    return [];
  }
}

export default function BasketProvider({ children }) {
  const [basketLines, setBasketLines] = useState(loadSavedBasket);

  useEffect(() => {
    localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(basketLines));
  }, [basketLines]);

  const basket = useMemo(() => {
    function addDish(dish) {
      setBasketLines((currentLines) => {
        const existingLine = currentLines.find((line) => line.dishId === dish._id);

        if (!existingLine) {
          return [
            ...currentLines,
            { dishId: dish._id, name: dish.name, category: dish.category, price: dish.price, quantity: 1 },
          ];
        }

        return currentLines.map((line) =>
          line.dishId === dish._id
            ? { ...line, quantity: Math.min(line.quantity + 1, MAX_QUANTITY_PER_LINE) }
            : line
        );
      });
    }

    function changeQuantity(dishId, newQuantity) {
      setBasketLines((currentLines) =>
        currentLines
          .map((line) =>
            line.dishId === dishId
              ? { ...line, quantity: Math.min(newQuantity, MAX_QUANTITY_PER_LINE) }
              : line
          )
          .filter((line) => line.quantity > 0)
      );
    }

    function removeDishes(dishIds) {
      setBasketLines((currentLines) => currentLines.filter((line) => !dishIds.includes(line.dishId)));
    }

    function clearBasket() {
      setBasketLines([]);
    }

    return {
      basketLines,
      itemCount: basketLines.reduce((count, line) => count + line.quantity, 0),
      basketTotal: basketLines.reduce((total, line) => total + line.price * line.quantity, 0),
      addDish,
      changeQuantity,
      removeDish: (dishId) => removeDishes([dishId]),
      removeDishes,
      clearBasket,
    };
  }, [basketLines]);

  return <BasketContext.Provider value={basket}>{children}</BasketContext.Provider>;
}
