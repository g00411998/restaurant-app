import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import { DUE_SOON_MINUTES } from '../constants.js';
import {
  describeDueTime,
  formatCollectionTime,
  formatOrderCode,
  formatPrice,
  minutesUntil,
} from '../utils/formatters.js';

export default function OrderTicket({ order, now, actionLabel, isBusy, onAdvance, onCancel }) {
  const minutesLeft = minutesUntil(order.collectAt, now);
  const isStillCooking = order.status !== 'ready';
  const isRunningLate = isStillCooking && minutesLeft < 0;
  const isDueSoon = isStillCooking && !isRunningLate && minutesLeft <= DUE_SOON_MINUTES;

  const urgencyClass = isRunningLate ? 'order-ticket--late' : isDueSoon ? 'order-ticket--due-soon' : '';

  return (
    <Card className={`order-ticket order-ticket--${order.status} ${urgencyClass}`}>
      <Card.Header className="order-ticket__header">
        <span className="order-ticket__customer">{order.customerName}</span>
        <span className="order-ticket__code">{formatOrderCode(order._id)}</span>
      </Card.Header>
      <Card.Body>
        <p className="order-ticket__collect">
          🛍️ Collect {formatCollectionTime(order.collectAt, now)}
          <span className={`order-ticket__due ${isRunningLate ? 'is-late' : ''}`}>{describeDueTime(minutesLeft)}</span>
        </p>
        <ul className="order-ticket__lines">
          {order.lines.map((line, lineIndex) => (
            <li key={`${line.dish}-${lineIndex}`}>
              <span className="order-ticket__quantity">{line.quantity}×</span> {line.name}
              <span className="order-ticket__category">{line.category}</span>
            </li>
          ))}
        </ul>
        {order.orderNote && <p className="order-ticket__note">“{order.orderNote}”</p>}
        <div className="order-ticket__meta">
          <a href={`tel:${order.phone.replace(/[\s-]/g, '')}`}>📞 {order.phone}</a>
          <span>{formatPrice(order.totalPrice)}</span>
        </div>
      </Card.Body>
      <Card.Footer className="order-ticket__actions">
        <Button variant="brand" className="flex-grow-1" disabled={isBusy} onClick={() => onAdvance(order)}>
          {actionLabel}
        </Button>
        <Button
          variant="outline-danger"
          disabled={isBusy}
          aria-label={`Cancel the order for ${order.customerName}`}
          onClick={() => onCancel(order)}
        >
          Cancel
        </Button>
      </Card.Footer>
    </Card>
  );
}
