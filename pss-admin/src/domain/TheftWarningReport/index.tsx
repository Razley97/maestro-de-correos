import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import { Button, Col, DatePicker, Divider, Drawer, Dropdown, Input, Menu, Modal, Row, Select, Table, Typography } from 'antd';
import { useMediaPredicate } from 'react-media-hook';
import moment, { Moment } from 'moment';
import TheftDetail from './components';
import useTableQuery from '../../Hooks/useTableQuery';
import { activeDeactiveTheftToClaim, findTheftById, getAllTheft, getSupervisor } from '../../requests/theft';
import { CloseOutlined, EllipsisOutlined, FileDoneOutlined } from '@ant-design/icons';
import Notifications from '../../components/Notifications';

const { Search } = Input;
const { RangePicker } = DatePicker;
const { Text } = Typography;

function TheftWarningReport() {
  const biggerThan900 = useMediaPredicate('(min-width: 900px)');
  const [showScreen, setShowScreen] = useState('mainView');
  const [filters, setFilters] = useState({});
  const [thefts, setThefts] = useState();
  const [total, setTotal] = useState();
  const [loading, setLoading] = useState(false);
  const [detailedData, setDetailedData] = useState();
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [selectedDateRange, setSelectedDateRange] = useState<Moment[]>([]);
  const [supervisors, setSupervisor] = useState();
  const [reloadThefts, setReloadThefts] = useState(false);
  const [openTheft, setOpenTheft] = useState(false);
  const [theftRecord, setTheftRecord] = useState(false);

  interface ColumnType {
    title: string;
    dataIndex: string;
    key: string;
    sorter?: {
      compare: (a: any, b: any) => any;
    };
    align?: 'left' | 'right' | 'center';
    render?: (text: any, record: any) => React.ReactNode;
  }
  const handleSearch = (value: string): void => {
    setCurrentPage(1);
    handleFilters('search', inputValue ?? value);
  };

  const handleClearFilters = () => {
    setFilters({});
    setInputValue('');
    setSelectedDateRange([]);
  };

  const handleSupervisor = (value: string): void => {
    console.log(value, 'VALUE');
    setCurrentPage(1);
    handleFilters('contractSupervisorName', value);
  };

  const handleDateRangeChange = (dates: Moment[], dateStrings: [string, string]) => {
    console.log(dates, 'dates');
    setCurrentPage(1);
    setSelectedDateRange(dates);
    handleFilters('startDate', dates?.[0]?.toISOString());
    handleFilters('endDate', dates?.[1]?.toISOString());
  };

  const renderMenu = (record: any) => (
    <Menu className="ant-table-dropdown-menu">
      <Menu.Item key={'4'} onClick={() => handleOpenDeactiveTheft(record)}>
        {record?.isActive ? 'Desactivar' : 'Activar'}
      </Menu.Item>
    </Menu>
  );

  const closeTheft = () => {
    setOpenTheft(false);
  };

  const handleOpenDeactiveTheft = (record) => {
    setTheftRecord(record);
    setOpenTheft(true);
  };

  const handleDeactiveTheft = async () => {
    setReloadThefts(true);
    const dataActiveDeactive = {
      theftId: theftRecord?.id,
      isActive: theftRecord?.isActive ? false : true,
    };

    console.log(dataActiveDeactive, 'dataActiveDeactive');
    try {
      const { data } = await activeDeactiveTheftToClaim(dataActiveDeactive);
      Notifications.success(
        `Aviso ${theftRecord?.isActive ? 'Desactivado' : 'Activado'}`,
        `Se ha ${theftRecord?.isActive ? 'desactivado' : 'activado'} aviso de robo para el [ID-${theftRecord?.shortId}] exitosamente`
      );
      closeTheft();
      setReloadThefts(false);
    } catch (error) {
      if (error.status === 401) {
        Notifications.error('Error al cambiar', 'No tienes los permisos suficientes para realizar esta acción.');
      }
      console.error(error);
    }
  };

  const columns: ColumnType[] = [
    {
      title: 'ID de robo',
      dataIndex: 'shortId',
      key: 'shortId',
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span style={{ textDecorationLine: record?.isActive ? '' : 'line-through', color: record?.isActive ? 'black' : '#8C8C8C' }}>
          {record?.shortId}
        </span>
      ),
    },
    {
      title: 'Fecha de notificación',
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span style={{ textDecorationLine: record?.isActive ? '' : 'line-through', color: record?.isActive ? 'black' : '#8C8C8C' }}>
          {moment(record?.createdAt).format('DD/MM/YYYY HH:mm:ss')}
        </span>
      ),
    },
    {
      title: 'ID siniestro',
      dataIndex: 'claim.id',
      key: 'claim.shortId',
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span style={{ textDecorationLine: record?.isActive ? '' : 'line-through', color: record?.isActive ? 'black' : '#8C8C8C' }}>
          {record?.claim === null ? '-' : record?.claim?.shortId}
        </span>
      ),
    },
    {
      title: 'Patente',
      dataIndex: 'deviceId',
      key: 'deviceId',
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span style={{ textDecorationLine: record?.isActive ? '' : 'line-through', color: record?.isActive ? 'black' : '#8C8C8C' }}>
          {record?.deviceId}
        </span>
      ),
    },
    {
      title: 'RUT cliente',
      dataIndex: 'customerIdentityNumber',
      key: 'customerIdentityNumber',
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span style={{ textDecorationLine: record?.isActive ? '' : 'line-through', color: record?.isActive ? 'black' : '#8C8C8C' }}>
          {record?.customerIdentityNumber}
        </span>
      ),
    },
    {
      title: 'Razón social',
      dataIndex: 'customerName',
      key: 'customerName',
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span style={{ textDecorationLine: record?.isActive ? '' : 'line-through', color: record?.isActive ? 'black' : '#8C8C8C' }}>
          {record?.customerName}
        </span>
      ),
    },
    {
      title: 'Supervisor de contrato',
      dataIndex: 'claimType',
      key: 'contractSupervisor',
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span style={{ textDecorationLine: record?.isActive ? '' : 'line-through', color: record?.isActive ? 'black' : '#8C8C8C' }}>
          {record?.contractSupervisor}
        </span>
      ),
    },
    {
      title: 'Observaciones',
      dataIndex: 'action',
      key: 'Accion',
      align: 'center',
      render: (text, record) => {
        return (
          <span
            onClick={() => (record?.isActive ? showDrawer(record) : {})}
            style={{
              color: record?.isActive ? 'rgba(255, 95, 0, 1)' : '#8C8C8C',
              textDecorationLine: record?.isActive ? 'underline' : 'line-through',
              cursor: record?.isActive ? 'pointer' : '',
            }}
          >
            Ver Observacion
          </span>
        );
      },
    },
    {
      title: 'Acción',
      dataIndex: 'action',
      key: 'Accion',
      align: 'center',
      render: (text, record) => {
        return (
          <Dropdown overlay={renderMenu(record)} placement="bottomLeft">
            <Button
              style={{
                border: '1px solid rgba(255, 95, 0, 1)',
                borderRadius: '100%',
                padding: 0,
                width: '30px',
                height: '30px',
                backgroundColor: 'rgba(255, 95, 0, 0.08)',
              }}
            >
              <EllipsisOutlined style={{ color: 'rgba(255, 95, 0, 1)' }} />
            </Button>
          </Dropdown>
        );
      },
    },
  ];

  const handleDoubleClick = async (record: any) => {
    setShowScreen('detail');
    if (detailedData && record?.id === detailedData.id) {
      return;
    } else {
      try {
        const { data } = await findTheftById(record?.id);
        console.log(data, 'data');
        setDetailedData(data);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handleFilters = (key: string, value: any): void => {
    setFilters((prevValue: { [key: string]: any }) => ({
      ...prevValue,
      [key]: value,
    }));
  };

  const showDrawer = async (record) => {
    setOpen(true);
    if (detailedData && record?.id === detailedData.id) {
      return;
    } else {
      try {
        const { data } = await findTheftById(record?.id);
        console.log(data, 'data');
        setDetailedData(data);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const onClose = () => {
    setOpen(false);
  };

  const { currentPage, pageSize, handlePaginationChange, onSearch, query, setCurrentPage } = useTableQuery();

  useEffect(() => {
    const getTheft = async () => {
      setLoading(true);
      try {
        const { data } = await getAllTheft(query, filters);
        setThefts(data?.items);
        setTotal(data?.count);
        console.log(data, 'DATA FROM CLAIMS');
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };

    const getSupervisors = async () => {
      try {
        const { data } = await getSupervisor(query, filters);
        setSupervisor(data);
      } catch (error) {
        console.error(error);
      }
    };

    getSupervisors();
    getTheft();
  }, [query, filters, reloadThefts]);

  return (
    <AppLayout>
      {showScreen === 'mainView' ? (
        <>
          <Typography
            style={{
              marginLeft: '16px',
              fontWeight: '700',
              fontSize: '24px',
              marginTop: '16px',
            }}
          >
            Seguros y siniestros {'>'} Informe aviso de robo
          </Typography>
          <Typography
            style={{
              marginLeft: '16px',
              marginTop: '16px',
            }}
          >
            Rango de fecha de aviso de robo
          </Typography>
          <RangePicker
            onChange={handleDateRangeChange}
            value={selectedDateRange}
            style={{
              marginLeft: '16px',
            }}
            format="DD-MM-YYYY"
          />
          <Row
            align="middle"
            style={{
              backgroundColor: '#FFFFFF',
              margin: '16px 16px 0px 16px',
              borderTopLeftRadius: '10px',
              borderTopRightRadius: '10px',
              padding: '24px 24px 24px 24px',
            }}
          >
            <Col
              span={24}
              style={{
                width: biggerThan900 ? '60%' : '100%',
                display: 'flex',
                flexDirection: biggerThan900 ? 'row' : 'column',
                alignItems: biggerThan900 ? 'center' : '',
              }}
            >
              <Col span={biggerThan900 ? 4 : 24}>
                <Search
                  value={inputValue}
                  placeholder="Buscar"
                  onSearch={handleSearch}
                  onChange={(e) => setInputValue(e.target.value)}
                  style={{ width: '100%' }}
                />
              </Col>
              {biggerThan900 ? <Divider style={{ height: '25px' }} type="vertical" /> : null}

              <Col span={biggerThan900 ? 4 : 24}>
                <Select
                  value={filters?.contractSupervisorName || undefined}
                  onChange={handleSupervisor}
                  placeholder="Supervisor de contrato"
                  style={{
                    width: '100%',
                    marginTop: biggerThan900 ? '' : '16px',
                    marginLeft: biggerThan900 ? '8px' : '',
                  }}
                >
                  {supervisors?.map((item) => {
                    return <Select.Option value={item}>{item}</Select.Option>;
                  })}
                </Select>
              </Col>
              {biggerThan900 ? (
                <Col
                  onClick={handleClearFilters}
                  style={{
                    textDecoration: 'underline',
                    color: '#FF5F00',
                    cursor: 'pointer',
                    marginLeft: '16px',
                  }}
                  span={2}
                >
                  Limpiar
                </Col>
              ) : (
                <Button
                  onClick={handleClearFilters}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '36px',
                    color: '#FF5F00',
                    border: '1px solid #FF5F00',
                    marginTop: '16px',
                    marginBottom: '16px',
                    width: biggerThan900 ? '197px' : '100%',
                    height: '38px',
                  }}
                  type="primary"
                >
                  Limpiar filtros
                </Button>
              )}
            </Col>
          </Row>
          <Row>
            <Row style={{ width: '100%' }}>
              <Col span={24}>
                <Table
                  onRow={(record, rowIndex) => {
                    return {
                      onClick: (event) => {
                        if (event.detail === 2) handleDoubleClick(record);
                      }, // click row
                    };
                  }}
                  pagination={{
                    current: currentPage,
                    pageSize,
                    position: ['bottomCenter'],
                    total,
                    showSizeChanger: false,
                  }}
                  onChange={handlePaginationChange}
                  style={{ marginRight: '16px', marginLeft: '16px' }}
                  dataSource={thefts}
                  columns={columns}
                  scroll={{ x: 'max-content' }}
                  loading={loading}
                />
              </Col>
            </Row>
          </Row>
        </>
      ) : null}
      {showScreen === 'detail' ? <TheftDetail detailedData={detailedData} setShowScreen={setShowScreen} /> : null}

      <Drawer
        closable={false}
        title={
          <div>
            <Row align="middle" justify="space-between">
              <span
                style={{
                  fontWeight: '600',
                  fontSize: biggerThan900 ? '20px' : '15px',
                }}
              >
                Observaciones
              </span>
              <span>
                <CloseOutlined
                  onClick={onClose}
                  style={{
                    color: '#FF3200',
                    backgroundColor: 'rgba(255, 50, 0, 0.06)',
                    padding: '7px 7px 7px 7px',
                    marginRight: '15px',
                    fontSize: '16px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                />
              </span>
            </Row>
          </div>
        }
        onClose={onClose}
        open={open}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <FileDoneOutlined
            style={{
              color: 'rgba(255, 95, 0, 1)',
              backgroundColor: 'rgba(255, 95, 0, 0.06)',
              padding: '7px 7px 7px 7px',
              marginRight: '15px',
              fontSize: '26px',
            }}
          />
          <div style={{ lineHeight: '10px' }}>
            <Text strong style={{ margin: '0' }}>
              ID: {detailedData?.shortId}
            </Text>
            <div style={{ display: 'flex' }}>
              <Text
                style={{
                  margin: '0',
                  marginRight: '5px',
                }}
              >
                Patente: {detailedData?.deviceId}
              </Text>
            </div>
          </div>
        </div>
        <Divider />
        <>
          <Row>
            <Col>
              <strong>Observación del informante</strong>
            </Col>
            <Col
              style={{
                backgroundColor: 'rgba(245, 245, 245, 1)',
                padding: '15px 15px 15px 15px',
                borderRadius: '10px',
                marginTop: '10px',
                minWidth: '100%',
              }}
            >
              <Text>{detailedData?.observations}</Text>
            </Col>
          </Row>
          <Row justify={'end'} style={{ marginBottom: '16px' }}>
            <Col>
              <Text style={{ color: 'rgba(191, 191, 191, 1)' }}>{moment(detailedData?.createdAt).format('DD/MM/YYYY - HH:mm:ss') + 'hrs'}</Text>
            </Col>
          </Row>
        </>
      </Drawer>

      <Modal
        title={
          <div style={{ paddingLeft: '60px', paddingRight: '25px', paddingTop: '32px' }}>
            <Row justify="space-between" align="middle">
              <Col style={{ fontSize: '18px', fontWeight: '700' }}>
                ¿Estás seguro de {theftRecord?.isActive ? 'Desactivar' : 'Activar'} aviso de robo?
              </Col>
              <Col>
                <Button
                  onClick={closeTheft}
                  style={{
                    border: 'none',
                    padding: '5px 8px',
                    color: '#FF3200',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255, 50, 0, 0.06)',
                    paddingTop: '-50px',
                  }}
                >
                  <CloseOutlined />
                </Button>
              </Col>
            </Row>
          </div>
        }
        width={576}
        footer={null}
        closable={false}
        open={openTheft}
        onCancel={closeTheft}
      >
        <div style={{ paddingLeft: '60px', paddingRight: '80px' }}>
          <p style={{ margin: 0 }}> </p>
          <p style={{ margin: 0 }}>
            Una vez seleccionada se {theftRecord?.isActive ? 'desactivarán' : 'activarán'} todos los avisos de robo del ID asociado.
          </p>

          <Row style={{ marginTop: '26px', marginBottom: '20px' }}>
            <Col style={{ marginRight: '26px' }}>
              <Button
                style={{
                  width: '168px',
                  borderRadius: '36px',
                  color: '#FF5F00',
                  borderColor: '#FF5F00',
                  height: '42px',
                }}
                onClick={closeTheft}
              >
                Cancelar
              </Button>
            </Col>
            <Col>
              <Button
                onClick={handleDeactiveTheft}
                style={{
                  width: '168px',
                  borderRadius: '36px',
                  backgroundColor: '#FF5F00',
                  color: 'white',
                  height: '42px',
                }}
              >
                {theftRecord?.isActive ? 'Desactivar' : 'Activar'}
              </Button>
            </Col>
          </Row>
        </div>
      </Modal>
    </AppLayout>
  );
}

export default TheftWarningReport;
