import { SESSION_KEY, USER_KEY } from "@/constants/constants";

// -- session id create + id get from localStorage --
export const getSessionId = () => {
  if (typeof window === "undefined") return null;
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
};

// -- save user --
export const saveUser = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

// -- get user name & id --
export const getUser = () => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};

// -- clear user --
export const clearUser = () => {
  localStorage.removeItem(USER_KEY);
};
