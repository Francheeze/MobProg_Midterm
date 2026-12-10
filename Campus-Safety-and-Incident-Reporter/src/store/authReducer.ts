import { SET_CURRENT_USER } from './actions';

type AuthState = {
  currentUser: string | null; userId: string | null;
  error: string | null; registerError: string | null; notice: string | null;
};
const initial: AuthState = {
  currentUser: null, userId: null, error: null, registerError: null, notice: null,
};

export function authReducer(state = initial, action: any): AuthState {
  switch (action.type) {
    case SET_CURRENT_USER:
      return action.payload === null
        ? { ...state, currentUser: null, userId: null }
        : { ...state, currentUser: action.payload };
    case 'auth/SUCCESS':
      return { ...initial, currentUser: action.user.username, userId: action.user.id };
    case 'auth/FAILURE': return { ...state, error: action.message };
    case 'auth/REGISTER_FAILURE': return { ...state, registerError: action.message };
    case 'auth/REGISTERED': return { ...state, notice: action.message };
    case 'auth/CLEAR': return { ...state, error: null, registerError: null, notice: null };
    case 'auth/LOGGED_OUT': return initial;
    default: return state;
  }
}