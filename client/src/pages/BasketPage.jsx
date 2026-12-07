import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import { Link, useNavigate } from 'react-router-dom';
import BasketLine from '../components/BasketLine.jsx';
import useBasket from '../hooks/useBasket.js';
import { fetchCollectionSlots, placeOrder, readErrorMessage } from '../api/restaurantApi.js';
import { CUSTOMER_STORAGE_KEY, LAST_ORDER_STORAGE_KEY, SHOP_DETAILS } from '../constants.js';
import { describeDay, formatClockTime, formatPrice, pluralise } from '../utils/formatters.js';

function loadSavedCustomer() {
  try {
    const savedCustomer = JSON.parse(localStorage.getItem(CUSTOMER_STORAGE_KEY));
    return { customerName: savedCustomer?.customerName ?? '', phone: savedCustomer?.phone ?? '' };
  } catch {
    return { customerName: '', phone: '' };
  }
}

function groupSlotsByDay(slots) {
  const slotsByDay = new Map();

  for (const slot of slots) {
    const dayLabel = describeDay(slot);
    slotsByDay.set(dayLabel, [...(slotsByDay.get(dayLabel) ?? []), slot]);
  }

  return [...slotsByDay.entries()];
}

function findCheckoutProblem({ customerName, phone, collectAt }) {
  if (!customerName.trim()) {
    return 'Tell us the name for the order.';
  }

  if (phone.replace(/\D/g, '').length < 7) {
    return 'Add a phone number so we can call you if anything changes.';
  }

  if (!collectAt) {
    return 'Pick a collection time.';
  }

  return '';
}

export default function BasketPage() {
  const navigate = useNavigate();
  const { basketLines, basketTotal, itemCount, changeQuantity, removeDish, removeDishes, clearBasket } = useBasket();

  const [customer, setCustomer] = useState(loadSavedCustomer);
  const [collectionSlots, setCollectionSlots] = useState([]);
  const [slotsVersion, setSlotsVersion] = useState(0);
  const [collectAt, setCollectAt] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');

  const lastOrderId = localStorage.getItem(LAST_ORDER_STORAGE_KEY);

  useEffect(() => {
    let isStillMounted = true;

    fetchCollectionSlots()
      .then((slots) => {
        if (isStillMounted) {
          setCollectionSlots(slots);
          setCollectAt((currentChoice) => (slots.includes(currentChoice) ? currentChoice : (slots[0] ?? '')));
        }
      })
      .catch((error) => {
        if (isStillMounted) {
          setOrderError(readErrorMessage(error));
        }
      });

    return () => {
      isStillMounted = false;
    };
  }, [slotsVersion]);

  const updateCustomer = (field, value) => {
    setCustomer((currentCustomer) => ({ ...currentCustomer, [field]: value }));
  };

  async function sendOrderToKitchen(event) {
    event.preventDefault();

    const problem = findCheckoutProblem({ ...customer, collectAt });
    if (problem) {
      setOrderError(problem);
      return;
    }

    setIsPlacingOrder(true);
    setOrderError('');

    try {
      const placedOrder = await placeOrder({
        customerName: customer.customerName.trim(),
        phone: customer.phone.trim(),
        collectAt,
        orderNote: orderNote.trim(),
        lines: basketLines.map((line) => ({ dishId: line.dishId, quantity: line.quantity })),
      });

      localStorage.setItem(LAST_ORDER_STORAGE_KEY, placedOrder._id);
      localStorage.setItem(
        CUSTOMER_STORAGE_KEY,
        JSON.stringify({ customerName: placedOrder.customerName, phone: placedOrder.phone })
      );
      clearBasket();
      navigate(`/track/${placedOrder._id}`);
    } catch (error) {
      const unavailableDishIds = error.response?.data?.unavailableDishIds ?? [];

      if (unavailableDishIds.length > 0) {
        removeDishes(unavailableDishIds);
        setOrderError(`${readErrorMessage(error)}. We have taken them out of your basket.`);
      } else {
        setOrderError(readErrorMessage(error));
        setSlotsVersion((currentVersion) => currentVersion + 1);
      }
    } finally {
      setIsPlacingOrder(false);
    }
  }

  if (basketLines.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon" aria-hidden="true">🛍️</span>
        <h1 className="h2">Your basket is empty</h1>
        {orderError && <Alert variant="warning">{orderError}</Alert>}
        <p>Pick a few dishes from the menu and they will appear here.</p>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          <Button as={Link} to="/" variant="brand">
            Browse the menu
          </Button>
          {lastOrderId && (
            <Button as={Link} to={`/track/${lastOrderId}`} variant="outline-secondary">
              Track my last order
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <h1 className="page-title">Your basket</h1>
      <Row className="g-4">
        <Col lg={7}>
          <Card className="surface-card">
            <Card.Body>
              <ul className="basket-lines">
                {basketLines.map((line) => (
                  <BasketLine key={line.dishId} line={line} onQuantityChange={changeQuantity} onRemove={removeDish} />
                ))}
              </ul>
              <Button as={Link} to="/" variant="link" className="px-0">
                ← Add more dishes
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={5}>
          <Card className="surface-card checkout-card">
            <Card.Body>
              <h2 className="h4 mb-3">Collection details</h2>
              {orderError && (
                <Alert variant="danger" dismissible onClose={() => setOrderError('')}>
                  {orderError}
                </Alert>
              )}
              <Form noValidate onSubmit={sendOrderToKitchen}>
                <Form.Group className="mb-3" controlId="customer-name">
                  <Form.Label>Name for the order</Form.Label>
                  <Form.Control
                    autoComplete="name"
                    maxLength={40}
                    value={customer.customerName}
                    onChange={(event) => updateCustomer('customerName', event.target.value)}
                  />
                </Form.Group>
                <Form.Group className="mb-3" controlId="customer-phone">
                  <Form.Label>Phone number</Form.Label>
                  <Form.Control
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="087 123 4567"
                    value={customer.phone}
                    onChange={(event) => updateCustomer('phone', event.target.value)}
                  />
                  <Form.Text>We only call if something changes with your order.</Form.Text>
                </Form.Group>
                <Form.Group className="mb-3" controlId="collect-at">
                  <Form.Label>Collection time</Form.Label>
                  <Form.Select
                    value={collectAt}
                    disabled={collectionSlots.length === 0}
                    onChange={(event) => setCollectAt(event.target.value)}
                  >
                    {collectionSlots.length === 0 && <option value="">Loading collection times…</option>}
                    {groupSlotsByDay(collectionSlots).map(([dayLabel, daySlots]) => (
                      <optgroup key={dayLabel} label={dayLabel}>
                        {daySlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot === collectionSlots[0]
                              ? `As soon as possible (about ${formatClockTime(slot)})`
                              : formatClockTime(slot)}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </Form.Select>
                  <Form.Text>Collect from {SHOP_DETAILS.address}.</Form.Text>
                </Form.Group>
                <Form.Group className="mb-3" controlId="order-note">
                  <Form.Label>Note for the kitchen (optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    maxLength={200}
                    placeholder="e.g. Make the Madras extra hot, please. Nut allergy in the house."
                    value={orderNote}
                    onChange={(event) => setOrderNote(event.target.value)}
                  />
                </Form.Group>
                <div className="checkout-total">
                  <span>{pluralise(itemCount, 'item')}</span>
                  <strong>{formatPrice(basketTotal)}</strong>
                </div>
                <Button type="submit" variant="brand" size="lg" className="w-100" disabled={isPlacingOrder}>
                  {isPlacingOrder ? 'Sending…' : 'Place order'}
                </Button>
                <p className="checkout-hint">Pay when you collect. The kitchen checks every price when your order arrives.</p>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}
