import { FC, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { TConstructorIngredient } from '@utils-types';
import { BurgerConstructorUI } from '@ui';
import { useDispatch, useSelector } from '../../services/store';
import { clearConstructor } from '../../services/slices/constructorSlice';
import { placeOrder, clearOrder } from '../../services/slices/orderSlice';

export const BurgerConstructor: FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const constructorItems = useSelector((s) => s.burgerConstructor);
  const orderRequest = useSelector((s) => s.order.orderRequest);
  const orderModalData = useSelector((s) => s.order.orderModalData);
  const isAuth = Boolean(useSelector((s) => s.auth.user));

  const itemsList = constructorItems?.ingredients ?? [];
  const bun = constructorItems?.bun ?? null;

  const price = useMemo(
    () =>
      (bun ? bun.price * 2 : 0) +
      itemsList.reduce(
        (s: number, v: TConstructorIngredient) => s + v.price,
        0
      ),
    [bun, itemsList]
  );

  const onOrderClick = () => {
    if (!isAuth) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!bun) return;

    const ids = [
      bun._id,
      ...itemsList.map((i: TConstructorIngredient) => i._id),
      bun._id
    ];

    dispatch(placeOrder(ids));
  };

  const closeOrderModal = () => {
    dispatch(clearOrder());
    dispatch(clearConstructor());
  };

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={{ bun, ingredients: itemsList }}
      orderModalData={orderModalData}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModal}
    />
  );
};
