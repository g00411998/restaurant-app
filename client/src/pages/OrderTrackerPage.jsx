import { useCallback, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Spinner from 'react-bootstrap/Spinner';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import StatusTimeline from '../components/StatusTimeline.jsx';
import usePolling from '../hooks/usePolling.js';
import { cancelOrder, fetchOrder, readErrorMessage } from '../api/restaurantApi.js';
import { LAST_ORDER_STORAGE_KEY, REFRESH_INTERVAL_MS, SHOP_DETAILS } from '../constants.js';
import { formatCollectionTime, formatOrderCode, formatPrice } from '../utils/formatters.js';

const STATUS_HEADLINES = {
  received: 'We have your order',
  preparing: 'Your food is cooking',
  ready: 'Ready to collect',
  collected: 'Enjoy your meal',
};

export default function OrderTrackerPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const refreshOrder = useCallback(async () => {
    try {
      setOrder(await fetchOrder(orderId));
      setTrackingError('');
    } catch (error) {
      setTrackingError(readErrorMessage(error));
      if (error.response?.status === 404) {
        setOrder(null);
      }
    }
  }, [orderId]);

  usePolling(refreshOrder, REFRESH_INTERVAL_MS, order?.status !== 'collected');

  async function confirmCancellation() {
    setIsCancelling(true);

    try {
      await cancelOrder(orderId);
      localStorage.removeItem(LAST_ORDER_STORAGE_KEY);
      navigate('/', { state: { flash: 'Your order was cancelled.' } });
    } catch (error) {
      setTrackingError(readErrorMessage(error));
      setIsConfirmingCancel(false);
      setIsCancelling(false);
    }
  }

  if (!order) {
    return trackingError ? (
      <div className="empty-state">
        <span className="empty-state__icon" aria-hidden="true">🔎</span>
        <h1 className="h2">Order not found</h1>
        <p>{trackingError}</p>
        <Button as={Link} to="/" variant="brand">
          Back to the menu
        </Button>
      </div>
    ) : (
      <div className="loading-state">
        <Spinner animation="border" role="status" />
        <span>Finding your order…</span>
      </div>
    );
  }

  return (
    <div className="tracker">
      <header className="tracker__header">
        <p className="eyebrow">
          {order.status === 'collected' ? 'Thank you' : 'Live order tracking'}
          {order.status !== 'collected' && <span className="live-dot" aria-hidden="true" />}
        </p>
        <h1 className="page-title mb-1">{STATUS_HEADLINES[order.status]}</h1>
        <p className="text-secondary">
          Order {formatOrderCode(order._id)} for {order.customerName}. This page updates by itself, so there is no
          need to refresh.
        </p>
      </header>

      <Card className={`collection-card collection-card--${order.status}`}>
        <Card.Body>
          <p className="collection-card__label">Collect</p>
          <p className="collection-card__time">{formatCollectionTime(order.collectAt)}</p>
          <p className="collection-card__address">{SHOP_DETAILS.address}</p>
          <p className="collection-card__help">
            Running late or need to change something? Call <a href={SHOP_DETAILS.phoneLink}>{SHOP_DETAILS.phone}</a>.
          </p>
        </Card.Body>
      </Card>

      {trackingError && <Alert variant="warning">{trackingError}</Alert>}

      <StatusTimeline status={order.status} statusHistory={order.statusHistory} />

      <Card className="surface-card tracker__summary">
        <Card.Body>
          <h2 className="h5">What you ordered</h2>
          <ul className="tracker__lines">
            {order.lines.map((line, lineIndex) => (
              <li key={`${line.dish}-${lineIndex}`}>
                <span>
                  {line.quantity}× {line.name} <span className="tracker__category">{line.category}</span>
                </span>
                <span>{formatPrice(line.unitPrice * line.quantity)}</span>
              </li>
            ))}
          </ul>
          {order.orderNote && <p className="tracker__note">Your note: “{order.orderNote}”</p>}
          <div className="checkout-total">
            <span>Total to pay on collection</span>
            <strong>{formatPrice(order.totalPrice)}</strong>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <Button as={Link} to="/" variant="outline-secondary">
              Order something else
            </Button>
            {order.status === 'received' && (
              <Button variant="outline-danger" onClick={() => setIsConfirmingCancel(true)}>
                Cancel order
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>

      <ConfirmDialog
        show={isConfirmingCancel}
        title="Cancel this order?"
        message="The kitchen has not started on it yet, so you can still cancel."
        confirmLabel="Cancel order"
        isWorking={isCancelling}
        onConfirm={confirmCancellation}
        onClose={() => setIsConfirmingCancel(false)}
      />
    </div>
  );
}
