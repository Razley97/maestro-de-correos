import { PayloadAction, createSlice } from '@reduxjs/toolkit';

const initialState: any = {
  selectedOS: [
    {
      claimWarranty: '',
      contractSupervisor: '',
      customerIdentityNumber: '',
      customerName: '',
      damageDetails: '',
      deductible: '',
      deviceId: '',
      hasGps: '',
      insuranceCompanyClaimId: '',
      osGroup: '',
      osId: '',
      osStatus: '',
      prime: '',
      typeId: '',
    },
  ],
  osList: [],
};

export const serviceOrderSlice = createSlice({
  name: 'serviceOrder',
  initialState,
  reducers: {
    setServiceOrder: (state, { payload }: PayloadAction<any>) => {
      state.selectedOS = payload;
    },
    setOSList: (state, { payload }: PayloadAction<any>) => {
      state.selectedOS = payload;
    },
    cleanState: (state) => {
      state = initialState;
    },
  },
});

export const { setServiceOrder, setOSList } = serviceOrderSlice.actions;

export default serviceOrderSlice.reducer;
