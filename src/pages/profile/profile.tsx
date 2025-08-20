import { ProfileUI } from '@ui-pages';
import {
  FC,
  SyntheticEvent,
  useEffect,
  useState,
  ChangeEvent,
  useRef
} from 'react';
import { useDispatch, useSelector } from '../../services/store';
import {
  fetchUser,
  updateUser,
  logout,
  logoutLocal
} from '../../services/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { deleteCookie } from '../../utils/cookie';

export const Profile: FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user) || { name: '', email: '' };

  const [formValue, setFormValue] = useState({
    name: user.name,
    email: user.email,
    password: ''
  });

  useEffect(() => {
    if (!user?.email) dispatch(fetchUser());
  }, [dispatch]);

  useEffect(() => {
    setFormValue((prev) => ({ ...prev, name: user.name, email: user.email }));
  }, [user]);

  const isFormChanged =
    formValue.name !== user.name ||
    formValue.email !== user.email ||
    formValue.password !== '';

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
    const payload: Partial<typeof formValue> = {};
    if (formValue.name !== user.name) payload.name = formValue.name;
    if (formValue.email !== user.email) payload.email = formValue.email;
    if (formValue.password) payload.password = formValue.password;
    if (Object.keys(payload).length) {
      dispatch(updateUser(payload as any));
    }
  };

  const handleCancel = (e: SyntheticEvent) => {
    e.preventDefault();
    setFormValue({
      name: user.name,
      email: user.email,
      password: ''
    });
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValue((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogout = () => {
    deleteCookie('accessToken');
    localStorage.removeItem('refreshToken');
    dispatch(logoutLocal());
    navigate('/login', { replace: true });
    dispatch(logout());
  };

  const wrapperRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const text = (target.textContent || '').trim();
      if (!text) return;
      if (text.includes('История заказов')) {
        e.preventDefault();
        navigate('/profile/orders');
      } else if (text.includes('Выход')) {
        e.preventDefault();
        handleLogout();
      }
    };
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  }, [navigate]);

  return (
    <div ref={wrapperRef}>
      <ProfileUI
        formValue={formValue}
        isFormChanged={isFormChanged}
        handleCancel={handleCancel}
        handleSubmit={handleSubmit}
        handleInputChange={handleInputChange}
      />
    </div>
  );
};
