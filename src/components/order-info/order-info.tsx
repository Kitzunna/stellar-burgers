import { FC, useEffect, useMemo, useState } from 'react';
import { Preloader } from '../ui/preloader';
import { OrderInfoUI } from '../ui/order-info';
import { TIngredient, TOrder } from '@utils-types';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from '../../services/store';
import { fetchOrderByNumber } from '../../services/slices/feedSlice';

type OrderInfoShape = TOrder & {
  ingredientsInfo: { [key: string]: TIngredient & { count: number } };
  date: Date;
  total: number;
};

export const OrderInfo: FC = () => {
  const { number } = useParams();
  const num = Number(number);

  const dispatch = useDispatch();
  const feedOrder = useSelector((s) =>
    s.feed.orders.find((o) => o.number === num)
  );
  const profileOrder = useSelector((s) =>
    s.profileOrders.orders.find((o) => o.number === num)
  );
  const fetchedOrder = useSelector((s) => s.feed.currentOrder);
  const [orderData, setOrderData] = useState<TOrder | null>(null);

  const ingredients: TIngredient[] = useSelector((s) => s.ingredients.items);

  useEffect(() => {
    const candidate = feedOrder || profileOrder || fetchedOrder || null;
    setOrderData(candidate);
    if (!candidate && num) {
      dispatch(fetchOrderByNumber(num));
    }
  }, [dispatch, num, feedOrder, profileOrder, fetchedOrder]);

  const orderInfo = useMemo<OrderInfoShape | null>(() => {
    if (!orderData || !ingredients.length) return null;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc, id) => {
        const ing = ingredients.find((i) => i._id === id);
        if (ing) {
          const prev = acc[ing._id];
          acc[ing._id] = { ...ing, count: (prev?.count ?? 0) + 1 };
        }
        return acc;
      },
      {} as { [key: string]: TIngredient & { count: number } }
    );

    const total = Object.values(ingredientsInfo).reduce(
      (sum, it) => sum + it.price * it.count,
      0
    );
    const date = new Date(orderData.createdAt);

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total
    };
  }, [orderData, ingredients]);

  if (!orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo as any} />;
};
