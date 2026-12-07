import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import Table from 'react-bootstrap/Table';
import { Link, useLocation } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import DishForm from '../components/DishForm.jsx';
import useMenuOptions from '../hooks/useMenuOptions.js';
import { createDish, deleteDish, fetchDishes, readErrorMessage, updateDish } from '../api/restaurantApi.js';
import { CATEGORY_ICONS } from '../constants.js';
import { formatPrice } from '../utils/formatters.js';

export default function ManageMenuPage() {
  const location = useLocation();
  const menuOptions = useMenuOptions();

  const [dishes, setDishes] = useState([]);
  const [menuVersion, setMenuVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [flashMessage, setFlashMessage] = useState(location.state?.flash ?? '');
  const [dishToRemove, setDishToRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);

  useEffect(() => {
    let isStillMounted = true;

    fetchDishes()
      .then((loadedDishes) => {
        if (isStillMounted) {
          setDishes(loadedDishes);
          setPageError('');
        }
      })
      .catch((error) => {
        if (isStillMounted) {
          setPageError(readErrorMessage(error));
        }
      })
      .finally(() => {
        if (isStillMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isStillMounted = false;
    };
  }, [menuVersion]);

  const reloadMenu = () => setMenuVersion((currentVersion) => currentVersion + 1);

  async function addDishToMenu(newDish) {
    const createdDish = await createDish(newDish);
    setFlashMessage(`${createdDish.name} is now on the menu.`);
    reloadMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function toggleAvailability(dish) {
    try {
      const updatedDish = await updateDish(dish._id, { isAvailable: !dish.isAvailable });
      setDishes((currentDishes) =>
        currentDishes.map((currentDish) => (currentDish._id === updatedDish._id ? updatedDish : currentDish))
      );
    } catch (error) {
      setPageError(readErrorMessage(error));
    }
  }

  async function removeSelectedDish() {
    setIsRemoving(true);

    try {
      await deleteDish(dishToRemove._id);
      setFlashMessage(`${dishToRemove.name} was removed from the menu.`);
      setDishToRemove(null);
      reloadMenu();
    } catch (error) {
      setPageError(readErrorMessage(error));
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <>
      <h1 className="page-title">Manage the menu</h1>

      {flashMessage && (
        <Alert variant="success" dismissible onClose={() => setFlashMessage('')}>
          {flashMessage}
        </Alert>
      )}
      {pageError && (
        <Alert variant="danger" dismissible onClose={() => setPageError('')}>
          {pageError}
        </Alert>
      )}

      <Row className="g-4">
        <Col lg={5}>
          <Card className="surface-card">
            <Card.Body>
              <h2 className="h4 mb-3">Add a dish</h2>
              <DishForm menuOptions={menuOptions} submitLabel="Add to menu" onSaveDish={addDishToMenu} clearAfterSave />
            </Card.Body>
          </Card>
        </Col>
        <Col lg={7}>
          <Card className="surface-card">
            <Card.Body>
              <h2 className="h4 mb-3">
                Current menu <span className="text-secondary fs-6">({dishes.length} dishes)</span>
              </h2>
              {isLoading ? (
                <div className="loading-state">
                  <Spinner animation="border" role="status" />
                  <span>Loading dishes…</span>
                </div>
              ) : (
                <Table responsive hover className="menu-table align-middle">
                  <thead>
                    <tr>
                      <th scope="col">Dish</th>
                      <th scope="col">Price</th>
                      <th scope="col">On today</th>
                      <th scope="col">
                        <span className="visually-hidden">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {dishes.map((dish) => (
                      <tr key={dish._id} className={dish.isAvailable ? '' : 'menu-table__row--off'}>
                        <td>
                          <span className="menu-table__icon" aria-hidden="true">
                            {CATEGORY_ICONS[dish.category] ?? '🍽️'}
                          </span>
                          <span className="menu-table__name">{dish.name}</span>
                          <span className="menu-table__category">{dish.category}</span>
                        </td>
                        <td>{formatPrice(dish.price)}</td>
                        <td>
                          <Form.Check
                            type="switch"
                            id={`available-${dish._id}`}
                            checked={dish.isAvailable}
                            aria-label={`${dish.name} is available today`}
                            onChange={() => toggleAvailability(dish)}
                          />
                        </td>
                        <td className="text-end text-nowrap">
                          <Button as={Link} to={`/manage/${dish._id}/edit`} variant="outline-secondary" size="sm">
                            Edit
                          </Button>{' '}
                          <Button variant="outline-danger" size="sm" onClick={() => setDishToRemove(dish)}>
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <ConfirmDialog
        show={dishToRemove !== null}
        title="Remove this dish?"
        message={dishToRemove ? `${dishToRemove.name} will be deleted from the menu for good.` : ''}
        confirmLabel="Remove dish"
        isWorking={isRemoving}
        onConfirm={removeSelectedDish}
        onClose={() => setDishToRemove(null)}
      />
    </>
  );
}
