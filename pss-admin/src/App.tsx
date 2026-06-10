import { ConfigProvider } from 'antd';
import './App.css';
import RoutesWrapper from './routes/index.tsx';

import es_ES from 'antd/locale/es_ES';
import { useEffect } from 'react';
import { getUserInfo, getUserPermissions } from './requests/am-bff/index.ts';
import { useDispatch } from 'react-redux';
import { getUser } from './store/slices/claim-analysis/userSlice.ts';

function App() {
  const token = localStorage.getItem('pss-t');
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
    const getUserInformation = async () => {
      try {
        const { data } = await getUserPermissions();
        console.log('data :>> ', data);
        const pssAdminInfo = getPSSAdminInfo(data?.organizationsPermissions);
        console.log('pssAdminInfo :>> ', pssAdminInfo);
        const userPermissions = pssAdminInfo?.resources.find((item) => item.resource === 'PSS_ANALYSIS');
        console.log('userPermissions :>> ', userPermissions);
        if (data) {
          try {
            const response = await getUserInfo();

            console.log(response, 'response from user info');

            const userDataObj = {
              name: response?.data?.fullname,
              role: pssAdminInfo?.role,
              email: response?.data?.email,
              permissions: userPermissions?.permissions,
              rut: response?.data?.rut,
            };

            dispatch(getUser({ userData: userDataObj }));
            //if ok dispatch to userState
          } catch (error) {
            console.error(error);
          }
        }
      } catch (error) {
        console.error(error);
      }
    };
    getUserInformation();
  }, [token]);

  return (
    <div>
      <ConfigProvider
        locale={es_ES}
        theme={{
          token: {
            colorPrimary: '#3CC68A',
          },
          components: {
            Menu: {
              itemHoverBg: 'rgba(60, 198, 138, 0.3)',
              itemHoverColor: 'white',
              itemSelectedBg: 'rgba(60, 198, 138, 0.3)',
              itemSelectedColor: '#3CC68A',
            },
            Checkbox: {
              // colorBorder: "white",
              colorPrimaryHover: '#3CC68A',
            },
            Radio: {
              buttonBg: 'black',
              buttonSolidCheckedActiveBg: 'pink',
            },
          },
        }}
      >
        <RoutesWrapper />
      </ConfigProvider>
    </div>
  );
}

export default App;
