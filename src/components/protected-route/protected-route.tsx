import { FC, PropsWithChildren, useEffect, useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from '../../services/store';
import { fetchUser, setAuthChecked } from '../../services/slices/authSlice';
import { getCookie } from '../../utils/cookie';
import { Preloader } from '@ui';

export const ProtectedRoute: FC<PropsWithChildren> = ({ children }) => {
  const { user, isAuthChecked } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const location = useLocation();

  const hasToken = useMemo(
    () =>
      Boolean(getCookie('accessToken') || localStorage.getItem('refreshToken')),
    []
  );

  useEffect(() => {
    if (!isAuthChecked) {
      if (hasToken) {
        dispatch(fetchUser()).finally(() => dispatch(setAuthChecked(true)));
      } else {
        dispatch(setAuthChecked(true));
      }
    }
  }, [dispatch, isAuthChecked, hasToken]);

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (!user) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
