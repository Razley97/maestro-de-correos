import { Avatar, Button, Divider, Dropdown, Menu, Space, Typography } from 'antd';
import type { MenuProps } from 'antd';
import React from 'react';
import GMobility from '../../assets/icons/GMobility.png';
import { useMediaPredicate } from 'react-media-hook';

import { AntDesignOutlined, BellOutlined, DownOutlined, QuestionCircleOutlined, SmileOutlined, VerticalLeftOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LogoutIcon from '../../assets/icons/logout.png';

const { Text } = Typography;

export default function Header() {
  const biggerThan900 = useMediaPredicate('(min-width: 900px)');

  const userData = useSelector((state: any) => state?.userData?.user);

  const handleLogout = () => {
    localStorage.removeItem('pss-t');
    localStorage.removeItem('pss-r-t');
    window.location.replace(process.env.REACT_APP_MAIN_LOGIN_URL ?? '');
  };

  const emptyMenu = <Menu />;

  const menuStyle: React.CSSProperties = {
    boxShadow: 'none',
  };

  const items: MenuProps['items'] = [
    // {
    //   key: '1',
    //   label: (
    //     <div>
    //       <div style={{ color: 'black', fontWeight: '700' }}>{userData?.name}</div>
    //       <div style={{ color: 'black', fontWeight: '700' }}>{userData?.role}</div>
    //     </div>
    //   ),
    // },
    // {
    //   key: '2',
    //   label: (
    //     <a style={{ color: 'black' }} target="_blank" rel="noopener noreferrer" href="https://www.aliyun.com">
    //       2nd menu item (disabled)
    //     </a>
    //   ),
    //   icon: <SmileOutlined />,
    //   disabled: true,
    // },
  ];

  return (
    <div>
      <div
        style={{
          backgroundColor: 'black',
          height: '90px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', marginLeft: '21px' }}>
          <Link to="/">
            <img alt="main-icon-gama-mobility" style={{ width: '149px', height: '38px', marginRight: '15px' }} src={GMobility} />
          </Link>
          <Divider style={{ backgroundColor: 'white', height: '50px' }} type="vertical" />
          <Text style={{ color: 'white', fontSize: '16px', marginLeft: '15px' }}>PORTAL DE SEGUROS Y SINIESTROS</Text>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '15px',
          }}
        >
          <div style={{ display: 'flex' }}>
            <Text
              style={{
                fontSize: '14px',
                fontWeight: '400',
                marginRight: '5px',

                color: 'white',
              }}
            >
              Notificaciones
            </Text>
            <BellOutlined style={{ marginRight: '32px', fontSize: '22px', color: 'white' }} />
          </div>
          <div style={{ display: 'flex' }}>
            <Text
              style={{
                fontSize: '14px',
                fontWeight: '400',
                marginRight: '5px',

                color: 'white',
              }}
            >
              Centro de ayuda
            </Text>
            <QuestionCircleOutlined style={{ marginRight: '32px', fontSize: '22px', color: 'white' }} />
          </div>
          <Dropdown
            dropdownRender={(menu) => (
              <div style={{ backgroundColor: 'white', borderRadius: '5px', width: '250px', border: '1px solid rgba(0, 0, 0, 0.15)' }}>
                {React.cloneElement(menu as React.ReactElement, { style: menuStyle })}
                <div style={{}}>
                  <div style={{ fontWeight: '700', paddingLeft: '20px', paddingTop: '15px' }}>{userData?.name}</div>
                  <div style={{ paddingLeft: '20px', paddingBottom: '-15px' }}>
                    {userData?.role === 'PSS_ADMIN'
                      ? 'Administrador'
                      : userData?.role === 'PSS_ANALYSTS_CLAIMS'
                        ? 'Analista'
                        : userData?.role === 'PSS_VISITOR'
                          ? 'Visita'
                          : ''}
                  </div>
                  <div style={{ color: 'rgba(140, 140, 140, 1)', paddingLeft: '20px', paddingTop: '15px', paddingBottom: '5px' }}>
                    {userData?.email}
                  </div>
                  <Divider style={{ margin: 0 }} />
                  <div onClick={handleLogout} style={{ display: 'flex', paddingLeft: '20px', paddingTop: '15px', cursor: 'pointer' }}>
                    <div>
                      <img style={{ color: 'black', fontSize: '18px', marginRight: '6px', marginTop: '3px' }} src={LogoutIcon} />
                    </div>
                    <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '15px' }}>Cerrar sesión</div>
                  </div>
                </div>
              </div>
            )}
            trigger={['click']}
            overlay={emptyMenu}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                marginRight: '15px',
              }}
            >
              <Avatar
                size={{ xs: 40 }}
                icon={<AntDesignOutlined style={{ color: 'black' }} />}
                style={{ marginRight: '5px', backgroundColor: 'white' }}
              />
              <Text
                style={{
                  marginRight: '5px',
                  fontSize: '14px',
                  color: 'white',
                }}
              >
                {userData?.name}
              </Text>
              <a onClick={(e) => e.preventDefault()}>
                <DownOutlined style={{ fontSize: '10px', color: 'white' }} />
              </a>
            </div>
          </Dropdown>
        </div>
      </div>
    </div>
  );
}
