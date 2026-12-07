import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Spinner from 'react-bootstrap/Spinner';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DishForm from '../components/DishForm.jsx';
import useMenuOptions from '../hooks/useMenuOptions.js';
import { fetchDish, readErrorMessage, updateDish } from '../api/restaurantApi.js';

export default function EditDishPage() {
  const { dishId } = useParams();
  const navigate = useNavigate();
  const menuOptions = useMenuOptions();

  const [dish, setDish] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let isStillMounted = true;

    fetchDish(dishId)
      .then((loadedDish) => {
        if (isStillMounted) {
          setDish(loadedDish);
        }
      })
      .catch((error) => {
        if (isStillMounted) {
          setLoadError(readErrorMessage(error));
        }
      });

    return () => {
      isStillMounted = false;
    };
  }, [dishId]);

  async function saveChanges(changes) {
    const savedDish = await updateDish(dishId, changes);
    navigate('/manage', { state: { flash: `Saved your changes to ${savedDish.name}.` } });
  }

  if (loadError) {
    return (
      <div className="empty-state">
        <h1 className="h2">Could not open that dish</h1>
        <Alert variant="danger">{loadError}</Alert>
        <Button as={Link} to="/manage" variant="brand">
          Back to the menu manager
        </Button>
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="loading-state">
        <Spinner animation="border" role="status" />
        <span>Loading dish…</span>
      </div>
    );
  }

  return (
    <div className="narrow-page">
      <Button as={Link} to="/manage" variant="link" className="px-0 mb-2">
        ← Back to the menu manager
      </Button>
      <h1 className="page-title">Edit {dish.name}</h1>
      <Card className="surface-card">
        <Card.Body>
          <DishForm
            key={dish._id}
            menuOptions={menuOptions}
            initialDish={dish}
            submitLabel="Save changes"
            onSaveDish={saveChanges}
            onCancel={() => navigate('/manage')}
          />
        </Card.Body>
      </Card>
    </div>
  );
}
