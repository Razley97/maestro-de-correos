import { configureStore } from '@reduxjs/toolkit';
import createClaimSlice from './slices/claim-analysis/createClaimSlice';
import serviceOrderSlice from './slices/claim-analysis/serviceOrderSlice';
import updateClaimSlice from './slices/claim-analysis/updateClaimSlice';
import updateSiderSlice from './slices/claim-analysis/updateSiderSlice';
import getUserDataSlice from './slices/claim-analysis/userSlice';

export const store = configureStore({
  reducer: {
    createClaim: createClaimSlice,
    updateClaim: updateClaimSlice,
    updateSider: updateSiderSlice,
    serviceOrder: serviceOrderSlice,
    userData: getUserDataSlice,
  },
});
