import Button from 'react-bootstrap/Button';
import DishBadges from './DishBadges.jsx';
import DishImage from './DishImage.jsx';
import { ALLERGEN_DETAILS } from '../constants.js';
import { formatPrice } from '../utils/formatters.js';

export default function DishCard({ dish, isPopular = false, quantityInBasket = 0, onAddToBasket }) {
  const allergens = dish.allergens ?? [];

  return (
    <article className={`dish-card ${dish.isAvailable ? '' : 'dish-card--sold-out'}`}>
      <DishImage dish={dish} />
      <div className="dish-card__body">
        <div className="dish-card__heading">
          <h3 className="dish-card__name">{dish.name || 'Untitled dish'}</h3>
          <span className="dish-card__leader" aria-hidden="true" />
          <span className="dish-card__price">{formatPrice(dish.price)}</span>
        </div>
        {(isPopular || !dish.isAvailable) && (
          <p className="dish-card__flags">
            {isPopular && <span className="dish-flag dish-flag--popular">🔥 Popular</span>}
            {!dish.isAvailable && <span className="dish-flag dish-flag--sold-out">Sold out today</span>}
          </p>
        )}
        {dish.description && <p className="dish-card__description">{dish.description}</p>}
        <DishBadges tags={dish.tags} spiceLevel={dish.spiceLevel} />
        <div className="dish-card__footer">
          {allergens.length > 0 ? (
            <p className="dish-card__allergens">
              <span className="dish-card__allergens-label">Contains</span>
              {allergens.map((allergen) => (
                <span key={allergen} className="allergen-tag" title={`Allergen ${ALLERGEN_DETAILS[allergen]?.number}`}>
                  {ALLERGEN_DETAILS[allergen]?.label ?? allergen}
                </span>
              ))}
            </p>
          ) : (
            <span />
          )}
          {onAddToBasket && (
            <Button
              variant="brand"
              size="sm"
              className="dish-card__add"
              disabled={!dish.isAvailable}
              aria-label={`Add ${dish.name} to basket`}
              onClick={() => onAddToBasket(dish)}
            >
              {quantityInBasket > 0 ? `+ Add · ${quantityInBasket} in basket` : '+ Add'}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
