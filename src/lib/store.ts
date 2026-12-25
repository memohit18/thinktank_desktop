import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { apiSlice } from './services/apiSlice';
import { watchForNewDay } from './services/refreshOnNewDay';
import './services/authApi';
import './services/codeApi';
import './services/problemsApi';
import './services/profileApi';
import './services/userProgressApi';
import './services/roadmapsApi';
import './services/fitnessApi';
import './services/transformationApi';
import './services/foodApi';
import './services/nutritionPreferencesApi';
import './services/dietApi';
import './services/mealApi';
import './services/progressApi';
import './services/careerApi';
import './services/designApi';
import './services/todosApi';
import './services/permissionsApi';
import './services/imagesApi';

export function makeStore() {
  const store = configureStore({
    reducer: {
      [apiSlice.reducerPath]: apiSlice.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(apiSlice.middleware),
  });

  setupListeners(store.dispatch, (dispatch, { onOnline, onOffline }) => {
    if (typeof window === 'undefined' || !window.addEventListener) {
      return () => {};
    }

    const handleOnline = () => dispatch(onOnline());
    const handleOffline = () => dispatch(onOffline());

    window.addEventListener('online', handleOnline, false);
    window.addEventListener('offline', handleOffline, false);
    const stopWatching = watchForNewDay(() =>
      dispatch(
        apiSlice.util.invalidateTags([
          'MealPlan',
          'Diet',
          'Checkin',
          'Hydration',
          'Workout',
          'Progress',
          'Dashboard',
          'Todo',
        ]),
      ),
    );

    return () => {
      window.removeEventListener('online', handleOnline, false);
      window.removeEventListener('offline', handleOffline, false);
      stopWatching();
    };
  });

  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
