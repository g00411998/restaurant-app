import { formatPrice } from '../utils/formatters.js';

export default function KitchenStats({ summary, activeOrderCount }) {
  const stats = [
    { label: 'Orders today', value: summary?.ordersToday ?? '–' },
    { label: 'Takings today', value: summary ? formatPrice(summary.takingsToday) : '–' },
    { label: 'Average order', value: summary ? formatPrice(summary.averageOrderValue) : '–' },
    { label: 'Orders in progress', value: activeOrderCount },
  ];

  return (
    <dl className="kitchen-stats">
      {stats.map((stat) => (
        <div key={stat.label} className="kitchen-stats__item">
          <dt>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
