import { FC } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styles from '../ui/app-header/app-header.module.css';
import {
  BurgerIcon,
  ListIcon,
  Logo,
  ProfileIcon
} from '@ya.praktikum/react-developer-burger-ui-components';
import { useSelector } from '../../services/store';

export const AppHeader: FC = () => {
  const userName = useSelector((s) => s.auth.user?.name);
  const { pathname } = useLocation();

  const isMain = pathname === '/' || pathname.startsWith('/ingredients');
  const isFeed = pathname.startsWith('/feed');
  const isProfile = pathname.startsWith('/profile');

  return (
    <header className={styles.header}>
      <nav className={`${styles.menu} p-4`}>
        <div className={styles.menu_part_left}>
          <NavLink
            to='/'
            className={`${styles.link} ${isMain ? styles.link_active : ''}`}
          >
            <BurgerIcon type={isMain ? 'primary' : 'secondary'} />
            <p className='text text_type_main-default ml-2'>Конструктор</p>
          </NavLink>

          <NavLink
            to='/feed'
            className={`${styles.link} ml-10 ${isFeed ? styles.link_active : ''}`}
          >
            <ListIcon type={isFeed ? 'primary' : 'secondary'} />
            <p className='text text_type_main-default ml-2'>Лента заказов</p>
          </NavLink>
        </div>

        <div className={styles.logo}>
          <Logo />
        </div>

        <NavLink
          to='/profile'
          className={`${styles.link} ${styles.link_position_last} ${isProfile ? styles.link_active : ''}`}
        >
          <ProfileIcon type={isProfile ? 'primary' : 'secondary'} />
          <p className='text text_type_main-default ml-2'>
            {userName || 'Личный кабинет'}
          </p>
        </NavLink>
      </nav>
    </header>
  );
};
