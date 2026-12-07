import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import { getFeeds, selectFeed } from '../../services/slices/orderSlice';
import { useDispatch, useSelector } from '../../services/store';

import type { TOrder } from '@utils-types';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const feed = useSelector(selectFeed);
  const orders: TOrder[] = feed.orders;

  useEffect(() => {
    void dispatch(getFeeds());
  }, [dispatch]);

  const handleGetFeeds = (): void => {
    void dispatch(getFeeds());
  };

  if (feed.isLoading) {
    return <Preloader />;
  }

  if (feed.error) {
    return <p className="text text_type_main-medium">Не удалось загрузить заказы</p>;
  }

  return <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />;
};
