export const loginRequest = (email: string, password: string) =>
  ({ type: 'auth/LOGIN_REQUEST', email, password });
export const registerRequest = (email: string, username: string, password: string) =>
  ({ type: 'auth/REGISTER_REQUEST', email, username, password });
export const restoreRequest = () => ({ type: 'auth/RESTORE_REQUEST' });
export const logoutRequest = () => ({ type: 'auth/LOGOUT_REQUEST' });