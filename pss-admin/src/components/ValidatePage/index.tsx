import { Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { getUserInfo, getUserPermissions } from '../../requests/am-bff';
import { getUser } from '../../store/slices/claim-analysis/userSlice';
import * as gammaCrypt from '../../utils/cryptr-gamma';
const PWD = process.env.REACT_APP_CRYPT_KEY ?? '';
// const EXPIRATION_TIME = 1000 * 60 * 60 * 1;

export const ValidatePage = () => {
  const navigate = useNavigate();
  const [decryptedData] = useState<string | null>(null);
  const [loading] = useState(true);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const dispatch = useDispatch();

  const getPSSAdminInfo = (data) => {
    for (const org of data) {
      for (const app of org.applications) {
        if (app.application === 'PSS') {
          return {
            organizationId: org.organizationId,
            application: app.application,
            urlToApp: app.urlToApp,
            role: app.role,
            resources: app.resources,
          };
        }
      }
    }
    return null;
  };

  useEffect(() => {
    const validateParams = async () => {
      try {
        const t = queryParams.get('t');
        console.log('t :>> ', t);
        if (t) {
          const decryptedToken = await gammaCrypt.decrypt(PWD, t);
          console.log('decryptedToken :>> ', decryptedToken);
          if (decryptedToken) {
            localStorage.setItem('pss-t', decryptedToken);

            try {
              console.log('getUserPermissions :>> ');
              const { data } = await getUserPermissions(decryptedToken);
              console.log('data :>> ', data);
              const pssAdminInfo = getPSSAdminInfo(data?.organizationsPermissions);
              console.log('pssAdminInfo :>> ', pssAdminInfo);
              if (pssAdminInfo === null) {
                console.warn('No PSS Admin info found');
                return window.location.replace('https://gamaleasing.cl/');
              }
              const userPermissions = pssAdminInfo?.resources.find((item) => item.resource === 'PSS_ANALYSIS');
              console.log('userPermissions :>> ', userPermissions);
              if (data) {
                try {
                  const response = await getUserInfo();

                  const userDataObj = {
                    name: response?.data?.fullname,
                    role: pssAdminInfo?.role,
                    email: response?.data?.email,
                    permissions: userPermissions?.permissions,
                    rut: response?.data?.rut,
                  };
                  console.log('userDataObj :>> ', userDataObj);
                  dispatch(getUser({ userData: userDataObj }));
                  navigate('/');
                  //if ok dispatch to userState
                } catch (error) {
                  console.error(error);
                }
              }
            } catch (error) {
              if (typeof error === 'object' && error !== null && 'status' in error && (error as any).status === 401) {
                console.log('Unauthorized access, redirecting to login');
                localStorage.removeItem('pss-t');
                localStorage.removeItem('pss-r-t');
                return window.location.replace('https://gamaleasing.cl/');
              }
              console.error(error);
            }
          }
        }
      } catch (error) {
        console.warn('validateParams error: ', error);
      } finally {
        navigate('/');
      }
    };
    validateParams();
  }, []);

  if (loading) {
    return <Spin spinning={loading} fullscreen />;
  }

  return (
    <div>
      <div>{decryptedData}</div>
    </div>
  );
};
