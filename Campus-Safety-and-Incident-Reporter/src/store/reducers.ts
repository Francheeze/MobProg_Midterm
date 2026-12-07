import { combineReducers } from '@reduxjs/toolkit';
import {
  AppAction,
  FETCH_INCIDENTS_FAILURE, FETCH_INCIDENTS_REQUEST, FETCH_INCIDENTS_SUCCESS,
  SAVE_INCIDENT_FAILURE, SAVE_INCIDENT_REQUEST, SAVE_INCIDENT_SUCCESS,
  DELETE_INCIDENT_FAILURE, DELETE_INCIDENT_REQUEST, DELETE_INCIDENT_SUCCESS,
  SET_CURRENT_USER,
} from './actions';
import { Incident } from './types';

type IncidentsState = { items: Incident[]; loading: boolean; error: string | null };
const incidentsInitial: IncidentsState = { items: [], loading: false, error: null };

function incidentsReducer(state = incidentsInitial, action: AppAction): IncidentsState {
  switch (action.type) {
    case FETCH_INCIDENTS_REQUEST:
    case SAVE_INCIDENT_REQUEST:
    case DELETE_INCIDENT_REQUEST:
      return { ...state, loading: true, error: null };

    case FETCH_INCIDENTS_SUCCESS:
      return { ...state, loading: false, items: action.payload };

    case SAVE_INCIDENT_SUCCESS: {
      const saved = action.payload;
      const exists = state.items.some(i => i.id === saved.id);
      return {
        ...state,
        loading: false,
        items: exists
          ? state.items.map(i => (i.id === saved.id ? saved : i)) // edited report
          : [saved, ...state.items],                              // new report on top
      };
    }

    case DELETE_INCIDENT_SUCCESS:          // ← added
      return {
        ...state,
        loading: false,
        items: state.items.filter(i => i.id !== action.payload),
      };

    case FETCH_INCIDENTS_FAILURE:
    case SAVE_INCIDENT_FAILURE:
    case DELETE_INCIDENT_FAILURE:
      return { ...state, loading: false, error: action.payload };

    default:
      return state;
  }
}

type AuthState = { currentUser: string | null };

function authReducer(state: AuthState = { currentUser: null }, action: AppAction): AuthState {
  switch (action.type) {
    case SET_CURRENT_USER:
      return { currentUser: action.payload };
    default:
      return state;
  }
}

export const rootReducer = combineReducers({
  incidents: incidentsReducer,
  auth: authReducer,
});

export type RootState = ReturnType<typeof rootReducer>;