import { Incident, IncidentDraft } from './types';

export const FETCH_INCIDENTS_REQUEST = 'incidents/FETCH_REQUEST';
export const FETCH_INCIDENTS_SUCCESS = 'incidents/FETCH_SUCCESS';
export const FETCH_INCIDENTS_FAILURE = 'incidents/FETCH_FAILURE';
export const SAVE_INCIDENT_REQUEST = 'incidents/SAVE_REQUEST';
export const SAVE_INCIDENT_SUCCESS = 'incidents/SAVE_SUCCESS';
export const SAVE_INCIDENT_FAILURE = 'incidents/SAVE_FAILURE';
export const SET_CURRENT_USER = 'auth/SET_CURRENT_USER';
export const DELETE_INCIDENT_REQUEST = 'incidents/DELETE_REQUEST';
export const DELETE_INCIDENT_SUCCESS = 'incidents/DELETE_SUCCESS';
export const DELETE_INCIDENT_FAILURE = 'incidents/DELETE_FAILURE';

export const fetchIncidentsRequest = () => ({ type: FETCH_INCIDENTS_REQUEST } as const);
export const fetchIncidentsSuccess = (items: Incident[]) =>
  ({ type: FETCH_INCIDENTS_SUCCESS, payload: items } as const);
export const fetchIncidentsFailure = (message: string) =>
  ({ type: FETCH_INCIDENTS_FAILURE, payload: message } as const);

export const saveIncidentRequest = (draft: IncidentDraft) =>
  ({ type: SAVE_INCIDENT_REQUEST, payload: draft } as const);
export const saveIncidentSuccess = (incident: Incident) =>
  ({ type: SAVE_INCIDENT_SUCCESS, payload: incident } as const);
export const saveIncidentFailure = (message: string) =>
  ({ type: SAVE_INCIDENT_FAILURE, payload: message } as const);

export const setCurrentUser = (username: string | null) =>
  ({ type: SET_CURRENT_USER, payload: username } as const);

export const deleteIncidentRequest = (id: string) =>
  ({ type: DELETE_INCIDENT_REQUEST, payload: id } as const);
export const deleteIncidentSuccess = (id: string) =>
  ({ type: DELETE_INCIDENT_SUCCESS, payload: id } as const);
export const deleteIncidentFailure = (message: string) =>
  ({ type: DELETE_INCIDENT_FAILURE, payload: message } as const);

export type AppAction =
  | ReturnType<typeof fetchIncidentsRequest>
  | ReturnType<typeof fetchIncidentsSuccess>
  | ReturnType<typeof fetchIncidentsFailure>
  | ReturnType<typeof saveIncidentRequest>
  | ReturnType<typeof saveIncidentSuccess>
  | ReturnType<typeof saveIncidentFailure>
  | ReturnType<typeof deleteIncidentRequest>
  | ReturnType<typeof deleteIncidentSuccess>
  | ReturnType<typeof deleteIncidentFailure>
  | ReturnType<typeof setCurrentUser>;