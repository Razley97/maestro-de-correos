import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface UserState {
  user: {
    name?: string;
    role?: string;
    email?: string;
  };
}

const initialState: UserState = {
  user: {},
};

export const getUserDataSlice = createSlice({
  name: 'userData',
  initialState,
  reducers: {
    getUser: (state, { payload }: PayloadAction<any>) => {
      state.user = payload.userData;
    },
  },
});

export const { getUser } = getUserDataSlice.actions;

export default getUserDataSlice.reducer;
