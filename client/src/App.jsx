import Container from 'react-bootstrap/Container';
import { Route, Routes } from 'react-router-dom';
import TopNav from './components/TopNav.jsx';
import { SHOP_DETAILS } from './constants.js';
import BasketPage from './pages/BasketPage.jsx';
import EditDishPage from './pages/EditDishPage.jsx';
import KitchenPage from './pages/KitchenPage.jsx';
import ManageMenuPage from './pages/ManageMenuPage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import OrderTrackerPage from './pages/OrderTrackerPage.jsx';

export default function App() {
  return (
    <>
      <TopNav />
      <Container as="main" className="page-shell">
        <Routes>
          <Route path="/" element={<MenuPage />} />
          <Route path="/basket" element={<BasketPage />} />
          <Route path="/track/:orderId" element={<OrderTrackerPage />} />
          <Route path="/kitchen" element={<KitchenPage />} />
          <Route path="/manage" element={<ManageMenuPage />} />
          <Route path="/manage/:dishId/edit" element={<EditDishPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
      <footer className="site-footer">
        <Container>
          <p className="site-footer__brand">SITAR</p>
          <p>
            {SHOP_DETAILS.address} · <a href={SHOP_DETAILS.phoneLink}>{SHOP_DETAILS.phone}</a>
          </p>
          <p>{SHOP_DETAILS.openingHours} · Collection only</p>
          <p className="site-footer__credit">A MERN ordering app for Data Representation &amp; Querying 2026</p>
        </Container>
      </footer>
    </>
  );
}
