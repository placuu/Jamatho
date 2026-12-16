const TOKEN_KEY = 'token';
const USER_KEY = 'user';

export const getToken = () =>
  localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
export const hasSession = () => Boolean(getToken());

const activeStorage = () => (localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage);

export const clearSession = () => {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem(TOKEN_KEY);
    storage.removeItem(USER_KEY);
  }
};

/** remember = true → localStorage ("Zapamiętaj mnie"), false → sessionStorage */
export const saveToken = (token: string, remember = true) => {
  clearSession();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
};

export const saveUser = (user: unknown) =>
  activeStorage().setItem(USER_KEY, JSON.stringify(user));

export const getStoredUser = <T>(): T | null => {
  const saved = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as T;
  } catch {
    return null;
  }
};

export const updateStoredUser = (patch: object) => {
  const storage = activeStorage();
  const saved = storage.getItem(USER_KEY);
  if (!saved) return;
  try {
    storage.setItem(USER_KEY, JSON.stringify({ ...JSON.parse(saved), ...patch }));
  } catch {
    // uszkodzony wpis – pomijamy
  }
};