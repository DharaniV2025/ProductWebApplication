import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type AuthenticationStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated";

export interface AuthenticationState {
  status: AuthenticationStatus;
  email: string | null;
}

const initialState: AuthenticationState = {
  status: "loading",
  email: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthenticated(state, action: PayloadAction<string>) {
      state.status = "authenticated";
      state.email = action.payload;
    },
    setUnauthenticated(state) {
      state.status = "unauthenticated";
      state.email = null;
    },
  },
});

export const { setAuthenticated, setUnauthenticated } = authSlice.actions;
export default authSlice.reducer;
