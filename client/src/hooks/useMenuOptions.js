import { useEffect, useState } from 'react';
import { fetchMenuOptions } from '../api/restaurantApi.js';

const EMPTY_MENU_OPTIONS = { categories: [], tags: [], allergens: [], maxSpiceLevel: 4 };

export default function useMenuOptions() {
  const [menuOptions, setMenuOptions] = useState(EMPTY_MENU_OPTIONS);

  useEffect(() => {
    let isStillMounted = true;

    fetchMenuOptions()
      .then((loadedOptions) => {
        if (isStillMounted) {
          setMenuOptions(loadedOptions);
        }
      })
      .catch((error) => console.error('Could not load menu options', error));

    return () => {
      isStillMounted = false;
    };
  }, []);

  return menuOptions;
}
