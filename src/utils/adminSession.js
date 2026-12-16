/**
 * When an admin opens a user's dashboard, the admin's own login is kept in this tab
 * and restored by "back to admin". The server never gives an admin login to a user session.
 */
const KEY = "adminSession";

export const saveAdminSession = (auth) => {
  const { token, userId, role, data } = auth;
  sessionStorage.setItem(KEY, JSON.stringify({ token, userId, role, data }));
};

export const takeAdminSession = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  } finally {
    sessionStorage.removeItem(KEY);
  }
};
