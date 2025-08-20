import { setCookie, getCookie } from './cookie';
import { TIngredient, TOrder, TOrdersData, TUser } from './types';

const URL =
  process.env.BURGER_API_URL ?? 'https://norma.nomoreparties.space/api';

const checkResponse = <T>(res: Response): Promise<T> =>
  res.ok ? res.json() : res.json().then((err) => Promise.reject(err));

type TServerResponse<T> = {
  success: boolean;
} & T;

type TRefreshResponse = TServerResponse<{
  refreshToken: string;
  accessToken: string;
}>;

export const refreshToken = (): Promise<TRefreshResponse> =>
  fetch(`${URL}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
    body: JSON.stringify({ token: localStorage.getItem('refreshToken') })
  })
    .then((res) => checkResponse<TRefreshResponse>(res))
    .then((refreshData) => {
      if (!refreshData.success) return Promise.reject(refreshData);
      localStorage.setItem('refreshToken', refreshData.refreshToken);
      const pure = refreshData.accessToken.replace(/^Bearer\s+/i, '');
      setCookie('accessToken', pure);
      return refreshData;
    });

export const fetchWithRefresh = async <T>(
  url: RequestInfo,
  options: RequestInit = {}
): Promise<T> => {
  const doRequest = async () => {
    const token = getCookie('accessToken');
    const headers: HeadersInit = {
      'Content-Type': 'application/json;charset=utf-8',
      ...(options.headers as HeadersInit),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
    const res = await fetch(url, { ...options, headers });
    return checkResponse<T>(res);
  };

  try {
    return await doRequest();
  } catch (err: any) {
    const msg = err?.message;
    const isExpired =
      msg === 'jwt expired' ||
      err?.status === 401 ||
      err?.data?.message === 'jwt expired';
    if (isExpired) {
      await refreshToken();
      return doRequest();
    }
    return Promise.reject(err);
  }
};

type TIngredientsResponse = TServerResponse<{ data: TIngredient[] }>;

type TFeedsResponse = TServerResponse<{
  orders: TOrder[];
  total: number;
  totalToday: number;
}>;

type TOrdersResponse = TServerResponse<{ data: TOrder[] }>;

export const getIngredientsApi = () =>
  fetch(`${URL}/ingredients`)
    .then((res) => checkResponse<TIngredientsResponse>(res))
    .then((data) => (data?.success ? data.data : Promise.reject(data)));

export const getFeedsApi = () =>
  fetch(`${URL}/orders/all`)
    .then((res) => checkResponse<TFeedsResponse>(res))
    .then((data) => (data?.success ? data : Promise.reject(data)));

export const getOrdersApi = () =>
  fetchWithRefresh<TFeedsResponse>(`${URL}/orders`, {
    method: 'GET'
  }).then((data) => (data?.success ? data.orders : Promise.reject(data)));

type TNewOrderResponse = TServerResponse<{ order: TOrder; name: string }>;

export const orderBurgerApi = (ingredients: string[]) =>
  fetchWithRefresh<TNewOrderResponse>(`${URL}/orders`, {
    method: 'POST',
    body: JSON.stringify({ ingredients })
  }).then((data) => (data?.success ? data : Promise.reject(data)));

type TOrderResponse = TServerResponse<{ orders: TOrder[] }>;

export const getOrderByNumberApi = (number: number) =>
  fetch(`${URL}/orders/${number}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  }).then((res) => checkResponse<TOrderResponse>(res));

export type TRegisterData = { email: string; name: string; password: string };

type TAuthResponse = TServerResponse<{
  refreshToken: string;
  accessToken: string;
  user: TUser;
}>;

export const registerUserApi = (data: TRegisterData) =>
  fetch(`${URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
    body: JSON.stringify(data)
  })
    .then((res) => checkResponse<TAuthResponse>(res))
    .then((resp) => {
      if (!resp?.success) return Promise.reject(resp);
      const pure = resp.accessToken.replace(/^Bearer\s+/i, '');
      setCookie('accessToken', pure);
      localStorage.setItem('refreshToken', resp.refreshToken);
      return resp;
    });

export type TLoginData = { email: string; password: string };

export const loginUserApi = (data: TLoginData) =>
  fetch(`${URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
    body: JSON.stringify(data)
  })
    .then((res) => checkResponse<TAuthResponse>(res))
    .then((resp) => {
      if (!resp?.success) return Promise.reject(resp);
      const pure = resp.accessToken.replace(/^Bearer\s+/i, '');
      setCookie('accessToken', pure);
      localStorage.setItem('refreshToken', resp.refreshToken);
      return resp;
    });

export const forgotPasswordApi = (data: { email: string }) =>
  fetch(`${URL}/password-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
    body: JSON.stringify(data)
  })
    .then((res) => checkResponse<TServerResponse<{}>>(res))
    .then((data) => (data?.success ? data : Promise.reject(data)));

export const resetPasswordApi = (data: { password: string; token: string }) =>
  fetch(`${URL}/password-reset/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
    body: JSON.stringify(data)
  })
    .then((res) => checkResponse<TServerResponse<{}>>(res))
    .then((data) => (data?.success ? data : Promise.reject(data)));

type TUserResponse = TServerResponse<{ user: TUser }>;

export const getUserApi = () =>
  fetchWithRefresh<TUserResponse>(`${URL}/auth/user`);

export const updateUserApi = (user: Partial<TRegisterData>) =>
  fetchWithRefresh<TUserResponse>(`${URL}/auth/user`, {
    method: 'PATCH',
    body: JSON.stringify(user)
  });

export const logoutApi = () =>
  fetch(`${URL}/auth/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
    body: JSON.stringify({ token: localStorage.getItem('refreshToken') })
  }).then((res) => checkResponse<TServerResponse<{}>>(res));
