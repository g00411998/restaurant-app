import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';
import { Link, useLocation } from 'react-router-dom';
import DishCard from '../components/DishCard.jsx';
import MenuFilters from '../components/MenuFilters.jsx';
import PopularDishes from '../components/PopularDishes.jsx';
import useBasket from '../hooks/useBasket.js';
import useMenuOptions from '../hooks/useMenuOptions.js';
import { fetchDishes, fetchPopularDishes, readErrorMessage } from '../api/restaurantApi.js';
import { CATEGORY_ICONS, EMPTY_MENU_FILTERS, SHOP_DETAILS } from '../constants.js';
import { formatPrice, pluralise } from '../utils/formatters.js';

const SEARCH_DELAY_MS = 250;

export default function MenuPage() {
  const location = useLocation();
  const menuOptions = useMenuOptions();
  const { basketLines, addDish, itemCount, basketTotal } = useBasket();

  const [menuFilters, setMenuFilters] = useState(EMPTY_MENU_FILTERS);
  const [dishes, setDishes] = useState([]);
  const [popularDishes, setPopularDishes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [flashMessage, setFlashMessage] = useState(location.state?.flash ?? '');

  useEffect(() => {
    let isLatestRequest = true;

    const requestTimer = setTimeout(async () => {
      try {
        const matchingDishes = await fetchDishes(menuFilters);
        if (isLatestRequest) {
          setDishes(matchingDishes);
          setLoadError('');
        }
      } catch (error) {
        if (isLatestRequest) {
          setLoadError(readErrorMessage(error));
        }
      } finally {
        if (isLatestRequest) {
          setIsLoading(false);
        }
      }
    }, menuFilters.search ? SEARCH_DELAY_MS : 0);

    return () => {
      isLatestRequest = false;
      clearTimeout(requestTimer);
    };
  }, [menuFilters]);

  useEffect(() => {
    fetchPopularDishes(3)
      .then(setPopularDishes)
      .catch(() => setPopularDishes([]));
  }, []);

  const popularDishIds = useMemo(
    () => new Set(popularDishes.map((popularDish) => popularDish.dishId)),
    [popularDishes]
  );

  const quantitiesInBasket = useMemo(
    () => new Map(basketLines.map((line) => [line.dishId, line.quantity])),
    [basketLines]
  );

  const menuSections = useMemo(() => {
    const categoryOrder =
      menuOptions.categories.length > 0 ? menuOptions.categories : [...new Set(dishes.map((dish) => dish.category))];

    return categoryOrder
      .map((category) => ({ category, dishes: dishes.filter((dish) => dish.category === category) }))
      .filter((section) => section.dishes.length > 0);
  }, [dishes, menuOptions.categories]);

  return (
    <>
      <header className="menu-hero">
        <div className="menu-hero__text">
          <p className="eyebrow eyebrow--gold">Kilcolgan, Co. Galway · Collection only</p>
          <h1 className="menu-hero__title">
            Authentic Indian flavours, <em>freshly cooked every day</em>
          </h1>
          <p className="menu-hero__lead">
            Order online, pick a collection time and follow your order live until it is ready to collect from{' '}
            {SHOP_DETAILS.address.split(',').slice(0, 2).join(',')}.
          </p>
          <p className="menu-hero__hours">
            <span>🕓 {SHOP_DETAILS.openingHours}</span>
            <a href={SHOP_DETAILS.phoneLink}>📞 {SHOP_DETAILS.phone}</a>
          </p>
        </div>
        <PopularDishes popularDishes={popularDishes} />
      </header>

      {flashMessage && (
        <Alert variant="success" dismissible onClose={() => setFlashMessage('')}>
          {flashMessage}
        </Alert>
      )}

      <MenuFilters menuOptions={menuOptions} menuFilters={menuFilters} onFiltersChange={setMenuFilters} />

      {loadError && <Alert variant="danger">{loadError}</Alert>}

      {isLoading && (
        <div className="loading-state">
          <Spinner animation="border" role="status" />
          <span>Loading the menu…</span>
        </div>
      )}

      {!isLoading && !loadError && menuSections.length === 0 && (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">🍽️</span>
          <h2>No dishes match those filters</h2>
          <p>
            Try removing a filter. Can&apos;t see what you want? Call us on{' '}
            <a href={SHOP_DETAILS.phoneLink}>{SHOP_DETAILS.phone}</a> and our chefs will be happy to make it for you.
          </p>
        </div>
      )}

      {menuSections.map((section) => (
        <section key={section.category} className="menu-section" aria-labelledby={`menu-section-${section.category}`}>
          <h2 id={`menu-section-${section.category}`} className="menu-section__title">
            <span aria-hidden="true">{CATEGORY_ICONS[section.category] ?? '🍽️'}</span> {section.category}
            <span className="menu-section__count">{section.dishes.length}</span>
          </h2>
          <div className="menu-items">
            {section.dishes.map((dish) => (
              <DishCard
                key={dish._id}
                dish={dish}
                isPopular={popularDishIds.has(dish._id)}
                quantityInBasket={quantitiesInBasket.get(dish._id) ?? 0}
                onAddToBasket={addDish}
              />
            ))}
          </div>
        </section>
      ))}

      <aside className="allergy-note">
        <h2 className="h5">Allergy information</h2>
        <p>
          Allergens are listed under each dish. If you have an allergy, please add it to your order note or call us
          on <a href={SHOP_DETAILS.phoneLink}>{SHOP_DETAILS.phone}</a> before you order.
        </p>
      </aside>

      {itemCount > 0 && (
        <Link to="/basket" className="basket-bar">
          <span>View basket · {pluralise(itemCount, 'item')}</span>
          <strong>{formatPrice(basketTotal)}</strong>
        </Link>
      )}
    </>
  );
}
