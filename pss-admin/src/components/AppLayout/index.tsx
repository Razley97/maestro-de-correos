import React, { ReactNode } from 'react';
import { Col, Dropdown, Layout, Menu, Row, Spin, Typography } from 'antd';

import Header from '../Header';
import LayoutSider from '../Sider';

const { Content } = Layout;
const { Text } = Typography;

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <Layout>
      <Header />
      <div style={{ display: 'flex' }}>
        <LayoutSider />
        <Row style={{ width: '100%' }}>
          <Col style={{ width: '100%' }}>
            <Layout>
              <Content>{children}</Content>
            </Layout>
          </Col>
        </Row>
      </div>
    </Layout>
  );
}
