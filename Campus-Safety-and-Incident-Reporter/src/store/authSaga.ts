import { all, call, put, takeLatest } from 'redux-saga/effects';
import * as auth from '../services/authService';

function* loginSaga(a: any): any {
  try {
    const user = yield call(auth.login, a.email, a.password);
    yield put({ type: 'auth/SUCCESS', user });
  } catch (e: any) {
    yield put({ type: 'auth/FAILURE', message: e.message });
  }
}

function* registerSaga(a: any): any {
  try {
    const needsConfirm = yield call(auth.register, a.email, a.username, a.password);
    yield put({
      type: 'auth/REGISTERED',
      message: needsConfirm ? 'Check your email to confirm your account.' : 'You can now log in.',
    });
  } catch (e: any) {
    yield put({ type: 'auth/REGISTER_FAILURE', message: e.message });
  }
}

function* restoreSaga(): any {
  const user = yield call(auth.getSessionUser);
  if (user) yield put({ type: 'auth/SUCCESS', user });
}

function* logoutSaga() {
  try {
    yield call(auth.logout);
    yield put({ type: 'auth/LOGGED_OUT' });
  } catch (e: any) {
    yield put({ type: 'auth/FAILURE', message: e.message });
  }
}

export default function* authSaga() {
  yield all([
    takeLatest('auth/LOGIN_REQUEST', loginSaga),
    takeLatest('auth/REGISTER_REQUEST', registerSaga),
    takeLatest('auth/RESTORE_REQUEST', restoreSaga),
    takeLatest('auth/LOGOUT_REQUEST', logoutSaga),
  ]);
}