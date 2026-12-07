import Button from 'react-bootstrap/Button';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">🥄</span>
      <h1 className="h2">This page is off the menu</h1>
      <p>The link may be old, or the page has moved.</p>
      <Button as={Link} to="/" variant="brand">
        Back to the menu
      </Button>
    </div>
  );
}
