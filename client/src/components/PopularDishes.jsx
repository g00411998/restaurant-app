import { CATEGORY_ICONS } from '../constants.js';

export default function PopularDishes({ popularDishes }) {
  return (
    <aside className="popular-dishes" aria-labelledby="popular-dishes-title">
      <h2 id="popular-dishes-title" className="popular-dishes__title">
        Most ordered
      </h2>
      {popularDishes.length === 0 ? (
        <p className="popular-dishes__empty">No orders yet. Be the first to start a trend.</p>
      ) : (
        <ol className="popular-dishes__list">
          {popularDishes.map((popularDish, rankIndex) => (
            <li key={popularDish.dishId} className="popular-dishes__item">
              <span className="popular-dishes__rank">{rankIndex + 1}</span>
              <span className="popular-dishes__icon" aria-hidden="true">
                {CATEGORY_ICONS[popularDish.category] ?? '🍽️'}
              </span>
              <span className="popular-dishes__name">{popularDish.name}</span>
              <span className="popular-dishes__count">{popularDish.portionsSold} sold</span>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
