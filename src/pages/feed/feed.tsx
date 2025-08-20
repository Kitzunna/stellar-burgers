import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { FC, useEffect } from 'react';
import { useDispatch, useSelector } from '../../services/store';
import { fetchFeed } from '../../services/slices/feedSlice';

export const Feed: FC = () => {
  const dispatch = useDispatch();
  const orders = useSelector((s) => s.feed.orders);
  const status = useSelector((s) => s.feed.status);

  const handleGetFeeds = () => dispatch(fetchFeed());

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchFeed());
    }
  }, [dispatch, status]);

  if (status === 'loading' && !orders.length) {
    return <Preloader />;
  }

  return <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />;
};
