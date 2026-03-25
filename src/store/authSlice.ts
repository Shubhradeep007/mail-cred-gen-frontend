import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  token: string | null;
  role: 'admin' | 'employee' | null;
  employeeId: string | null;
  isFirstLogin: boolean | null;
}

const initialState: AuthState = {
  token: null,
  role: null,
  employeeId: null,
  isFirstLogin: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth: (state, action: PayloadAction<{ token: string; role: 'admin' | 'employee'; employeeId?: string; isFirstLogin?: boolean }>) => {
      state.token = action.payload.token;
      state.role = action.payload.role;
      if (action.payload.employeeId) state.employeeId = action.payload.employeeId;
      if (action.payload.isFirstLogin !== undefined) state.isFirstLogin = action.payload.isFirstLogin;
      
      // Persist to localStorage for client-side hydration
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('role', action.payload.role);
      }
    },
    logout: (state) => {
      state.token = null;
      state.role = null;
      state.employeeId = null;
      state.isFirstLogin = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
      }
    },
    initializeAuth: (state) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role') as 'admin' | 'employee' | null;
        if (token && role) {
          state.token = token;
          state.role = role;
        }
      }
    }
  },
});

export const { setAuth, logout, initializeAuth } = authSlice.actions;
export default authSlice.reducer;
