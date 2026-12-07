import { useCallback, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import KitchenStats from '../components/KitchenStats.jsx';
import OrderTicket from '../components/OrderTicket.jsx';
import usePolling from '../hooks/usePolling.js';
import {
  advanceOrder,
  cancelOrder,
  fetchOrderSummary,
  fetchOrders,
  readErrorMessage,
} from '../api/restaurantApi.js';
import { KITCHEN_COLUMNS, REFRESH_INTERVAL_MS } from '../constants.js';
import { formatClockTime, formatOrderCode } from '../utils/formatters.js';

const ACTIVE_STATUSES = KITCHEN_COLUMNS.map((column) => column.status);

export default function KitchenPage() {
  const [activeOrders, setActiveOrders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const [boardError, setBoardError] = useState('');
  const [busyOrderId, setBusyOrderId] = useState('');
  const [orderToCancel, setOrderToCancel] = useState(null);

  const refreshBoard = useCallback(async () => {
    try {
      const [orders, todaysSummary] = await Promise.all([fetchOrders(ACTIVE_STATUSES), fetchOrderSummary()]);
      setActiveOrders(orders);
      setSummary(todaysSummary);
      setLastUpdatedAt(new Date());
      setBoardError('');
    } catch (error) {
      setBoardError(readErrorMessage(error));
    } finally {
      setNow(Date.now());
    }
  }, []);

  usePolling(refreshBoard, REFRESH_INTERVAL_MS);

  async function moveOrderForward(order) {
    setBusyOrderId(order._id);

    try {
      await advanceOrder(order._id);
      await refreshBoard();
    } catch (error) {
      setBoardError(readErrorMessage(error));
    } finally {
      setBusyOrderId('');
    }
  }

  async function confirmCancellation() {
    setBusyOrderId(orderToCancel._id);

    try {
      await cancelOrder(orderToCancel._id);
      setOrderToCancel(null);
      await refreshBoard();
    } catch (error) {
      setBoardError(readErrorMessage(error));
    } finally {
      setBusyOrderId('');
    }
  }

  return (
    <>
      <header className="kitchen-header">
        <div>
          <p className="eyebrow">
            Live board <span className="live-dot" aria-hidden="true" />
          </p>
          <h1 className="page-title mb-0">Kitchen board</h1>
        </div>
        <p className="kitchen-header__updated">
          {lastUpdatedAt ? `Updated ${formatClockTime(lastUpdatedAt)} · refreshes every 5 seconds` : 'Connecting…'}
        </p>
      </header>

      <KitchenStats summary={summary} activeOrderCount={activeOrders.length} />

      {boardError && <Alert variant="danger">{boardError}</Alert>}

      <Row className="g-4">
        {KITCHEN_COLUMNS.map((column) => {
          const columnOrders = activeOrders.filter((order) => order.status === column.status);

          return (
            <Col key={column.status} lg={4}>
              <section className={`kitchen-column kitchen-column--${column.status}`} aria-label={column.title}>
                <h2 className="kitchen-column__title">
                  {column.title}
                  <span className="kitchen-column__count">{columnOrders.length}</span>
                </h2>
                {columnOrders.length === 0 ? (
                  <p className="kitchen-column__empty">Nothing here right now.</p>
                ) : (
                  columnOrders.map((order) => (
                    <OrderTicket
                      key={order._id}
                      order={order}
                      now={now}
                      actionLabel={column.actionLabel}
                      isBusy={busyOrderId === order._id}
                      onAdvance={moveOrderForward}
                      onCancel={setOrderToCancel}
                    />
                  ))
                )}
              </section>
            </Col>
          );
        })}
      </Row>

      <ConfirmDialog
        show={orderToCancel !== null}
        title="Cancel this order?"
        message={
          orderToCancel
            ? `Order ${formatOrderCode(orderToCancel._id)} for ${orderToCancel.customerName} will be removed. Call them on ${orderToCancel.phone} to let them know.`
            : ''
        }
        confirmLabel="Cancel order"
        isWorking={orderToCancel !== null && busyOrderId === orderToCancel._id}
        onConfirm={confirmCancellation}
        onClose={() => setOrderToCancel(null)}
      />
    </>
  );
}
