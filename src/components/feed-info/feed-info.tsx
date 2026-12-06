import { FeedInfoUI } from '@ui';

import {
  selectOrders,
  selectOrdersLoading,
  selectOrderError,
} from '../../services/slices/orderSlice';
import { useSelector } from '../../services/store';

import type { TOrder } from '@utils-types';

const getOrders = (orders: TOrder[], status: string): number[] =>
  orders
    .filter((item) => item.status === status)
    .map((item) => item.number)
    .slice(0, 20);

export const FeedInfo = (): React.JSX.Element => {
  const orders: TOrder[] = useSelector(selectOrders);
  const isLoading = useSelector(selectOrdersLoading);
  const error = useSelector(selectOrderError);

  const today = new Date().toDateString();

  const feed = {
    orders,
    total: orders.length,
    totalToday: orders.filter(
      (item) => new Date(item.createdAt).toDateString() === today
    ).length,
    isLoading,
    error,
  };

  const readyOrders = getOrders(orders, 'done');

  const pendingOrders = getOrders(orders, 'pending');

  return (
    <FeedInfoUI readyOrders={readyOrders} pendingOrders={pendingOrders} feed={feed} />
  );
};
