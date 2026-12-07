import { useState } from 'react';

export default function DishImage({ dish }) {
  const [brokenImageUrl, setBrokenImageUrl] = useState('');

  if (!dish.imageUrl || dish.imageUrl === brokenImageUrl) {
    return null;
  }

  return (
    <img
      src={dish.imageUrl}
      alt={dish.name}
      className="dish-image"
      loading="lazy"
      onError={() => setBrokenImageUrl(dish.imageUrl)}
    />
  );
}
