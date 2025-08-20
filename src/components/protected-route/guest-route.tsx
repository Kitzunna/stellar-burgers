import { FC, PropsWithChildren, useEffect, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from '../../services/store';
import { fetchUser, setAuthChecked } from '../../services/slices/authSlice';
import { getCookie } from '../../utils/cookie';
import { Preloader } from '@ui';

export const GuestRoute: FC<PropsWithChildren> = ({ children }) => {
  const { user, isAuthChecked } = useSelector((s) => s.auth);
  const dispatch = useDispatch();

  const hasToken = useMemo(
    () =>
      Boolean(getCookie('accessToken') || localStorage.getItem('refreshToken')),
    []
  );

  useEffect(() => {
    if (!isAuthChecked && hasToken) {
      dispatch(fetchUser()).finally(() => dispatch(setAuthChecked(true)));
    } else if (!isAuthChecked && !hasToken) {
      dispatch(setAuthChecked(true));
    }
  }, [dispatch, isAuthChecked, hasToken]);

  if (!isAuthChecked && hasToken) {
    return <Preloader />;
  }

  if (user) {
    return <Navigate to='/' replace />;
  }

  return <>{children}</>;
};
