import { MAX_SPICE_LEVEL, TAG_LABELS } from '../constants.js';

export default function DishBadges({ tags = [], spiceLevel = 0 }) {
  if (tags.length === 0 && spiceLevel === 0) {
    return null;
  }

  return (
    <ul className="dish-badges" aria-label="About this dish">
      {tags.map((tag) => (
        <li key={tag} className={`dish-badge dish-badge--${tag}`}>
          {TAG_LABELS[tag] ?? tag}
        </li>
      ))}
      {spiceLevel > 0 && (
        <li className="dish-badge dish-badge--spice" title={`Spice level ${spiceLevel} of ${MAX_SPICE_LEVEL}`}>
          <span aria-hidden="true">{'🌶️'.repeat(spiceLevel)}</span>
          <span className="visually-hidden">
            Spice level {spiceLevel} of {MAX_SPICE_LEVEL}
          </span>
        </li>
      )}
    </ul>
  );
}
