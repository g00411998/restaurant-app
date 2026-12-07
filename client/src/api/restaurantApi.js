import axios from 'axios';

const restaurantApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api',
});

function toQueryParams(filters) {
  return Object.fromEntries(
    Object.entries(filters)
      .map(([key, value]) => [key, Array.isArray(value) ? value.join(',') : value])
      .filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
}

export function readErrorMessage(error) {
  return error.response?.data?.message ?? 'Could not reach the server. Check that it is running on port 4000.';
}

export async function fetchMenuOptions() {
  const response = await restaurantApi.get('/dishes/options');
  return response.data;
}

export async function fetchDishes(menuFilters = {}) {
  const response = await restaurantApi.get('/dishes', { params: toQueryParams(menuFilters) });
  return response.data;
}

export async function fetchDish(dishId) {
  const response = await restaurantApi.get(`/dishes/${dishId}`);
  return response.data;
}

export async function fetchPopularDishes(limit = 3) {
  const response = await restaurantApi.get('/dishes/popular', { params: { limit } });
  return response.data;
}

export async function createDish(newDish) {
  const response = await restaurantApi.post('/dishes', newDish);
  return response.data;
}

export async function updateDish(dishId, changes) {
  const response = await restaurantApi.patch(`/dishes/${dishId}`, changes);
  return response.data;
}

export async function deleteDish(dishId) {
  const response = await restaurantApi.delete(`/dishes/${dishId}`);
  return response.data;
}

export async function placeOrder(orderDetails) {
  const response = await restaurantApi.post('/orders', orderDetails);
  return response.data;
}

export async function fetchCollectionSlots() {
  const response = await restaurantApi.get('/orders/collection-slots');
  return response.data;
}

export async function fetchOrders(statuses = []) {
  const response = await restaurantApi.get('/orders', { params: toQueryParams({ status: statuses }) });
  return response.data;
}

export async function fetchOrder(orderId) {
  const response = await restaurantApi.get(`/orders/${orderId}`);
  return response.data;
}

export async function fetchOrderSummary() {
  const response = await restaurantApi.get('/orders/summary');
  return response.data;
}

export async function advanceOrder(orderId) {
  const response = await restaurantApi.patch(`/orders/${orderId}/advance`);
  return response.data;
}

export async function cancelOrder(orderId) {
  const response = await restaurantApi.delete(`/orders/${orderId}`);
  return response.data;
}
