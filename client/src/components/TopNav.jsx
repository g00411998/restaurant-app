import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { NavLink, useLocation } from 'react-router-dom';
import useBasket from '../hooks/useBasket.js';

export default function TopNav() {
  const location = useLocation();
  const { itemCount } = useBasket();

  return (
    <Navbar expand="md" sticky="top" collapseOnSelect variant="dark" className="top-nav">
      <Container>
        <Navbar.Brand as={NavLink} to="/" className="brand-mark" aria-label="Sitar Indian Take-Away, menu">
          <img src="/favicon.svg" alt="" width="34" height="34" />
          <span className="brand-mark__name">SITAR</span>
          <span className="brand-mark__tagline">Indian Take-Away</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navigation" />
        <Navbar.Collapse id="main-navigation">
          <Nav activeKey={location.pathname} className="ms-auto align-items-md-center gap-md-1">
            <Nav.Link as={NavLink} to="/" end eventKey="/">
              Menu
            </Nav.Link>
            <Nav.Link as={NavLink} to="/basket" eventKey="/basket">
              Basket
              {itemCount > 0 && (
                <span className="basket-count" aria-label={`${itemCount} items`}>
                  {itemCount}
                </span>
              )}
            </Nav.Link>
            <Nav.Link as={NavLink} to="/kitchen" eventKey="/kitchen">
              Kitchen
            </Nav.Link>
            <Nav.Link as={NavLink} to="/manage" eventKey="/manage">
              Manage menu
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
