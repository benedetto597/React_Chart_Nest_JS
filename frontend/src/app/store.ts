import { configureStore, ThunkAction, Action } from '@reduxjs/toolkit';
import catalogReducer from '../features/catalog/catalogSlice';

export function createAppStore() {
  return configureStore({
    reducer: {
      catalog: catalogReducer,
    },
  });
}

export const store = createAppStore();

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;
