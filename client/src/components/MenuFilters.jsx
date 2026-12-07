import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import { ALLERGEN_DETAILS, EMPTY_MENU_FILTERS, SPICE_FILTER_OPTIONS, TAG_LABELS } from '../constants.js';

function toggleInList(list, value) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function FilterChip({ label, isActive, variant = 'include', onToggle }) {
  return (
    <button
      type="button"
      className={`filter-chip filter-chip--${variant} ${isActive ? 'is-active' : ''}`}
      aria-pressed={isActive}
      onClick={onToggle}
    >
      {label}
    </button>
  );
}

export default function MenuFilters({ menuOptions, menuFilters, onFiltersChange }) {
  const updateFilter = (field, value) => onFiltersChange({ ...menuFilters, [field]: value });

  const hasActiveFilters =
    menuFilters.search !== '' ||
    menuFilters.category !== '' ||
    menuFilters.maxSpice !== '' ||
    menuFilters.tag.length > 0 ||
    menuFilters.avoid.length > 0;

  return (
    <section className="menu-filters" aria-label="Filter the menu">
      <div className="menu-filters__top">
        <InputGroup className="menu-filters__search">
          <InputGroup.Text aria-hidden="true">🔍</InputGroup.Text>
          <Form.Control
            type="search"
            placeholder="Search dishes, e.g. korma or prawn"
            aria-label="Search dishes"
            value={menuFilters.search}
            onChange={(event) => updateFilter('search', event.target.value)}
          />
        </InputGroup>
        {hasActiveFilters && (
          <Button variant="link" className="filter-row__clear" onClick={() => onFiltersChange(EMPTY_MENU_FILTERS)}>
            Clear filters
          </Button>
        )}
      </div>

      <div className="filter-row filter-row--sections" role="group" aria-label="Menu section">
        {['', ...menuOptions.categories].map((category) => (
          <FilterChip
            key={category || 'all'}
            label={category || 'Full menu'}
            isActive={menuFilters.category === category}
            onToggle={() => updateFilter('category', category)}
          />
        ))}
      </div>

      <div className="filter-row" role="group" aria-label="Show only">
        <span className="filter-row__label">Show only</span>
        {menuOptions.tags.map((tag) => (
          <FilterChip
            key={tag}
            label={TAG_LABELS[tag] ?? tag}
            isActive={menuFilters.tag.includes(tag)}
            onToggle={() => updateFilter('tag', toggleInList(menuFilters.tag, tag))}
          />
        ))}
      </div>

      <div className="filter-row" role="group" aria-label="How hot">
        <span className="filter-row__label">How hot</span>
        {SPICE_FILTER_OPTIONS.map((option) => (
          <FilterChip
            key={option.value || 'any'}
            label={option.label}
            isActive={menuFilters.maxSpice === option.value}
            onToggle={() => updateFilter('maxSpice', option.value)}
          />
        ))}
      </div>

      <div className="filter-row" role="group" aria-label="Allergens to leave out">
        <span className="filter-row__label">Leave out</span>
        {menuOptions.allergens.map((allergen) => {
          const isAvoided = menuFilters.avoid.includes(allergen);
          const label = ALLERGEN_DETAILS[allergen]?.label ?? allergen;

          return (
            <FilterChip
              key={allergen}
              label={isAvoided ? `✕ ${label}` : label}
              variant="avoid"
              isActive={isAvoided}
              onToggle={() => updateFilter('avoid', toggleInList(menuFilters.avoid, allergen))}
            />
          );
        })}
      </div>
    </section>
  );
}
