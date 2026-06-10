import { PayloadAction, Slice, createSlice } from '@reduxjs/toolkit';

const initialState: any = {
  selectedMenu: {
    selected: '/dashboard',
    docURL: null,
    showFilters: true,
  },
};

export const updateSiderSlice = createSlice({
  name: 'updateSider',
  initialState,
  reducers: {
    updateSelected: (state, { payload }: PayloadAction<any>) => {
      state.selectedMenu.selected = payload.selected;
    },
    cleanSelected: (state) => {
      state = initialState;
    },
    getDocUrl: (state, { payload }: PayloadAction<any>) => {
      state.selectedMenu.docURL = payload.docURL;
    },
    isFilterActive: (state, { payload }: PayloadAction<any>) => {
      state.selectedMenu.showFilters = payload.showFilters;
    },
  },
});

export const { updateSelected, getDocUrl, isFilterActive } = updateSiderSlice.actions;

export default updateSiderSlice.reducer;
