import Button from 'react-bootstrap/Button';
import { MAX_QUANTITY_PER_LINE } from '../constants.js';
import { formatPrice } from '../utils/formatters.js';

export default function BasketLine({ line, onQuantityChange, onRemove }) {
  return (
    <li className="basket-line">
      <div className="basket-line__details">
        <span className="basket-line__name">{line.name}</span>
        <span className="basket-line__unit">
          {line.category && `${line.category} · `}
          {formatPrice(line.price)} each
        </span>
      </div>
      <div className="quantity-stepper" role="group" aria-label={`Quantity of ${line.name}`}>
        <Button
          variant="outline-secondary"
          size="sm"
          aria-label={`One fewer ${line.name}`}
          onClick={() => onQuantityChange(line.dishId, line.quantity - 1)}
        >
          −
        </Button>
        <span className="quantity-stepper__value" aria-live="polite">
          {line.quantity}
        </span>
        <Button
          variant="outline-secondary"
          size="sm"
          aria-label={`One more ${line.name}`}
          disabled={line.quantity >= MAX_QUANTITY_PER_LINE}
          onClick={() => onQuantityChange(line.dishId, line.quantity + 1)}
        >
          +
        </Button>
      </div>
      <span className="basket-line__total">{formatPrice(line.price * line.quantity)}</span>
      <Button variant="link" className="basket-line__remove" onClick={() => onRemove(line.dishId)}>
        Remove
      </Button>
    </li>
  );
}
