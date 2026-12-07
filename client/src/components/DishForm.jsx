import { useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import DishCard from './DishCard.jsx';
import { readErrorMessage } from '../api/restaurantApi.js';
import { ALLERGEN_DETAILS, MAX_SPICE_LEVEL, TAG_LABELS } from '../constants.js';

const DESCRIPTION_LIMIT = 300;
const SPICE_LEVELS = Array.from({ length: MAX_SPICE_LEVEL + 1 }, (unused, level) => level);

const BLANK_DISH = {
  name: '',
  description: '',
  category: '',
  price: '',
  tags: [],
  spiceLevel: 0,
  allergens: [],
  imageUrl: '',
  isAvailable: true,
};

function toFormValues(dish = {}) {
  return {
    name: dish.name ?? BLANK_DISH.name,
    description: dish.description ?? BLANK_DISH.description,
    category: dish.category ?? BLANK_DISH.category,
    price: dish.price === undefined ? BLANK_DISH.price : String(dish.price),
    tags: dish.tags ?? BLANK_DISH.tags,
    spiceLevel: dish.spiceLevel ?? BLANK_DISH.spiceLevel,
    allergens: dish.allergens ?? BLANK_DISH.allergens,
    imageUrl: dish.imageUrl ?? BLANK_DISH.imageUrl,
    isAvailable: dish.isAvailable ?? BLANK_DISH.isAvailable,
  };
}

function findProblem(formValues) {
  if (!formValues.name.trim()) {
    return 'Give the dish a name.';
  }

  if (!formValues.category) {
    return 'Pick a menu section.';
  }

  if (!(Number(formValues.price) >= 0.5)) {
    return 'Enter a price of at least €0.50.';
  }

  return '';
}

export default function DishForm({ menuOptions, initialDish, submitLabel, onSaveDish, onCancel, clearAfterSave = false }) {
  const [formValues, setFormValues] = useState(() => toFormValues(initialDish));
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const updateField = (field, value) => {
    setFormValues((currentValues) => ({ ...currentValues, [field]: value }));
  };

  const toggleListValue = (field, value) => {
    setFormValues((currentValues) => {
      const currentList = currentValues[field];
      const updatedList = currentList.includes(value)
        ? currentList.filter((item) => item !== value)
        : [...currentList, value];
      return { ...currentValues, [field]: updatedList };
    });
  };

  async function saveDish(event) {
    event.preventDefault();

    const problem = findProblem(formValues);
    if (problem) {
      setFormError(problem);
      return;
    }

    setIsSaving(true);
    setFormError('');

    try {
      await onSaveDish({
        ...formValues,
        name: formValues.name.trim(),
        description: formValues.description.trim(),
        imageUrl: formValues.imageUrl.trim(),
        price: Number(formValues.price),
      });

      if (clearAfterSave) {
        setFormValues(toFormValues());
      }
    } catch (error) {
      setFormError(readErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  const previewDish = { ...formValues, price: Number(formValues.price) || 0 };

  return (
    <Form noValidate onSubmit={saveDish} className="dish-form">
      {formError && (
        <Alert variant="danger" onClose={() => setFormError('')} dismissible>
          {formError}
        </Alert>
      )}

      <Form.Group className="mb-3" controlId="dish-name">
        <Form.Label>Dish name</Form.Label>
        <Form.Control
          value={formValues.name}
          maxLength={60}
          placeholder="e.g. Chicken Tikka Masala"
          onChange={(event) => updateField('name', event.target.value)}
        />
      </Form.Group>

      <div className="row g-3 mb-3">
        <Form.Group className="col-sm-7" controlId="dish-category">
          <Form.Label>Menu section</Form.Label>
          <Form.Select value={formValues.category} onChange={(event) => updateField('category', event.target.value)}>
            <option value="">Choose a section</option>
            {menuOptions.categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        <Form.Group className="col-sm-5" controlId="dish-price">
          <Form.Label>Price</Form.Label>
          <InputGroup>
            <InputGroup.Text>€</InputGroup.Text>
            <Form.Control
              type="number"
              inputMode="decimal"
              min="0.5"
              step="0.05"
              value={formValues.price}
              placeholder="12.95"
              onChange={(event) => updateField('price', event.target.value)}
            />
          </InputGroup>
        </Form.Group>
      </div>

      <Form.Group className="mb-3" controlId="dish-description">
        <Form.Label>Description</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          maxLength={DESCRIPTION_LIMIT}
          value={formValues.description}
          placeholder="How is it cooked, and what is in it?"
          onChange={(event) => updateField('description', event.target.value)}
        />
        <Form.Text>{DESCRIPTION_LIMIT - formValues.description.length} characters left</Form.Text>
      </Form.Group>

      <fieldset className="mb-3">
        <legend className="form-label fs-6">Labels</legend>
        {menuOptions.tags.map((tag) => (
          <Form.Check
            key={tag}
            inline
            type="checkbox"
            id={`dish-tag-${tag}`}
            label={TAG_LABELS[tag] ?? tag}
            checked={formValues.tags.includes(tag)}
            onChange={() => toggleListValue('tags', tag)}
          />
        ))}
      </fieldset>

      <Form.Group className="mb-3" controlId="dish-spice-level">
        <Form.Label>Spice level</Form.Label>
        <Form.Select
          value={formValues.spiceLevel}
          onChange={(event) => updateField('spiceLevel', Number(event.target.value))}
        >
          {SPICE_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level === 0 ? 'Not spicy' : `${'🌶️'.repeat(level)} ${level} of ${MAX_SPICE_LEVEL}`}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      <fieldset className="mb-3">
        <legend className="form-label fs-6">Contains allergens</legend>
        {menuOptions.allergens.map((allergen) => (
          <Form.Check
            key={allergen}
            inline
            type="checkbox"
            id={`dish-allergen-${allergen}`}
            label={ALLERGEN_DETAILS[allergen]?.label ?? allergen}
            checked={formValues.allergens.includes(allergen)}
            onChange={() => toggleListValue('allergens', allergen)}
          />
        ))}
      </fieldset>

      <Form.Group className="mb-3" controlId="dish-image-url">
        <Form.Label>Photo URL (optional)</Form.Label>
        <Form.Control
          type="url"
          value={formValues.imageUrl}
          placeholder="https://…"
          onChange={(event) => updateField('imageUrl', event.target.value)}
        />
        <Form.Text>Leave blank to show the dish without a photo, like the printed menu.</Form.Text>
      </Form.Group>

      <Form.Check
        type="switch"
        id="dish-available"
        className="mb-4"
        label="Available to order today"
        checked={formValues.isAvailable}
        onChange={(event) => updateField('isAvailable', event.target.checked)}
      />

      <div className="dish-form__preview">
        <p className="dish-form__preview-label">Live preview</p>
        <DishCard dish={previewDish} />
      </div>

      <div className="d-flex gap-2 mt-4">
        <Button type="submit" variant="brand" disabled={isSaving}>
          {isSaving ? 'Saving…' : submitLabel}
        </Button>
        {onCancel && (
          <Button variant="outline-secondary" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
        )}
      </div>
    </Form>
  );
}
