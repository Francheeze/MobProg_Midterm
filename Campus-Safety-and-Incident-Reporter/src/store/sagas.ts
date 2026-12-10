import { all, call, put, select, takeEvery, takeLatest } from 'redux-saga/effects';
import { deleteIncident, getIncidents, saveIncident } from '../services/incidentService';
import {
  DELETE_INCIDENT_REQUEST,
  deleteIncidentFailure, deleteIncidentRequest, deleteIncidentSuccess,
  FETCH_INCIDENTS_REQUEST,
  fetchIncidentsFailure, fetchIncidentsSuccess,
  SAVE_INCIDENT_REQUEST,
  saveIncidentFailure, saveIncidentRequest, saveIncidentSuccess,
} from './actions';
import authSaga from './authSaga';
import { RootState } from './reducers';
import { Incident } from './types';

function* fetchIncidentsSaga() {
  try {
    const items: Incident[] = yield call(getIncidents);
    yield put(fetchIncidentsSuccess(items));
  } catch (e: any) {
    yield put(fetchIncidentsFailure(e?.message ?? 'Failed to load reports.'));
  }
}

function* saveIncidentSaga(action: ReturnType<typeof saveIncidentRequest>) {
  try {
    const draft = action.payload;
    const author: string | null = yield select((s: RootState) => s.auth.userId);
    let toSave = draft;
    if (!draft.id) {
      if (!author) {
        yield put(saveIncidentFailure('Sign in before submitting a report.'));
        return;
      }
      toSave = { ...draft, author };
    }

    const saved: Incident = yield call(saveIncident, toSave);
    yield put(saveIncidentSuccess(saved));
  } catch (e: any) {
    yield put(saveIncidentFailure(e?.message ?? 'Failed to save report.'));
  }
}

function* deleteIncidentSaga(action: ReturnType<typeof deleteIncidentRequest>) {
  try {
    yield call(deleteIncident, action.payload);
    yield put(deleteIncidentSuccess(action.payload));
  } catch (e: any) {
    yield put(deleteIncidentFailure(e?.message ?? 'Failed to delete report.'));
  }
}

export default function* rootSaga() {
  yield all([
    authSaga(),
    takeLatest(FETCH_INCIDENTS_REQUEST, fetchIncidentsSaga),
    takeEvery(SAVE_INCIDENT_REQUEST, saveIncidentSaga),
    takeEvery(DELETE_INCIDENT_REQUEST, deleteIncidentSaga),
  ]);
}
