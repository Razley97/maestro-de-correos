import React, { useEffect, useState } from 'react';
import type { MenuProps } from 'antd';
import { Layout, Menu } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { updateSelected } from '../../store/slices/claim-analysis/updateSiderSlice';

type MenuItem = Required<MenuProps>['items'][number];

const { Sider } = Layout;

function getItem(label: React.ReactNode, key: React.Key, icon?: React.ReactNode, children?: MenuItem[], type?: 'group'): MenuItem {
  return {
    key,
    icon,
    children,
    label,
    type,
  } as MenuItem;
}

const items: MenuProps['items'] = [
  getItem('Seguros y siniestros', 'sub1', null, [
    getItem('Análisis de siniestros', '/dashboard'),
    // getItem("Gestión PT", "/gestion"),
    // getItem("Apropiaciones indebidas", "/apropiaciones-indebidas"),
    getItem('Informe aviso de robo', '/informe-de-robo'),
    // getItem("Reclamo de terceros", "/reclamos-terceros"),
    // getItem("Causas legales", "/causas-legales"),
    // getItem("Recupero de gastos", "/recupero-de-gastos"),
    // getItem(
    //   "Recupero de vehículos (corrales y comisarías)",
    //   "/recupero-de-vehiculos"
    // ),
    // getItem("Gestión de facturación", "/gestion-facturacion"),
  ]),

  getItem('Gestión de reportería', 'sub2', null, []),

  getItem('Otros', 'sub3', null, [
    getItem('Mantenedor de correos', '/maestro-de-correos'),
  ]),
  getItem('Administración de roles y perfiles', 'sub4', null, []),
];

const LayoutSider: React.FC = () => {
  const siderSelector = useSelector((state) => state.updateSider.selectedMenu.selected);
  const dispatch = useDispatch();

  const navigate = useNavigate();
  const redirect = (route) => navigate(route);
  const [selected, setSelected] = useState<string>('');

  const onClick = (e) => {
    dispatch(updateSelected({ selected: e.key }));
    setSelected(e.key);
    console.log(e, 'click event');
    redirect(e.key);
  };

  const renderItem = (item) => {
    if (item.key.startsWith('sub')) {
      return (
        <Menu.SubMenu key={item.key} title={item.label}>
          {item.children.map((child) => (
            <Menu.Item key={child.key}>{child.label}</Menu.Item>
          ))}
        </Menu.SubMenu>
      );
    }
    return (
      <Menu.Item key={item.key} onClick={() => redirect(item.key)}>
        {item.label}
      </Menu.Item>
    );
  };

  return (
    <div style={{ display: 'flex' }}>
      <Menu
        onClick={onClick}
        style={{
          width: 256,
          minHeight: '130vh',
          backgroundColor: '#1F1F1F',
          color: 'white',
          marginLeft: '15px',
          borderRadius: '12px',
          marginTop: '24px',
          marginRight: '16px',
        }}
        selectedKeys={[siderSelector]}
        defaultOpenKeys={['sub1']}
        mode="inline"
        forceSubMenuRender={true}
      >
        {items?.map((item) => renderItem(item))}
      </Menu>
    </div>
  );
};

export default LayoutSider;
