import { ExclamationCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Col, Form, Input, Row, Select, Spin, Typography } from 'antd';
import { useEffect, useState } from 'react';

const VehicleInformation = ({ formData, showCreateServiceOrder, serviceOrderData, handleOsChange, setGetOsId, filteredOs, loadingSelector }) => {
  const { Text } = Typography;
  const [editSinister, setEditSinister] = useState(true);
  useEffect(() => {
    if (formData?.claimStatus?.name === 'INGRESADO' || formData?.claimStatus?.name === 'EN PROCESO') {
      setEditSinister(false);
    } else {
      setEditSinister(true);
    }
  }, [formData]);
  return (
    <>
      <Text style={{ fontWeight: '700' }}>Identificación del vehículo siniestrado</Text>
      <Row justify={'space-between'} align={'middle'}>
        {serviceOrderData && serviceOrderData.length > 0 ? (
          <Col
            style={{
              display: 'flex',
              flexDirection: 'row',
              marginTop: '8px',
            }}
          >
            <Col span={14}>Orden de servicio</Col>
            <Col span={24}>
              <Form.Item name="osServiceId" style={{ marginBottom: '0px' }}>
                <Select
                  onChange={handleOsChange}
                  placeholder="Seleccionar"
                  style={{ width: '100%' }}
                  loading={!(serviceOrderData && serviceOrderData.length > 0)}
                  disabled={!(serviceOrderData && serviceOrderData.length > 0) || editSinister}
                >
                  {serviceOrderData &&
                    serviceOrderData.length > 0 &&
                    serviceOrderData?.map((item) => {
                      if (item) {
                        return <Select.Option value={item.osId}>{item.osId}</Select.Option>;
                      }
                    })}
                </Select>
              </Form.Item>
            </Col>
          </Col>
        ) : (
          <Row
            style={{
              border: formData?.serviceOrder?.osId ? '' : '1px solid #FF5F00',
              borderRadius: '6px',
              backgroundColor: 'rgba(255, 95, 0, 0.02)',
              padding: '5px 9px 5px 9px',
              marginTop: '6px',
            }}
            align={'middle'}
          >
            {loadingSelector ? (
              <Row>
                <Col style={{ marginRight: '6px' }}>Cargando ordenes de servicio para este siniestro.</Col>
                <Spin />
              </Row>
            ) : formData?.serviceOrder?.osId === null ? (
              <Row>
                <Col>
                  <ExclamationCircleOutlined
                    style={{
                      fontSize: '16px',
                      color: '#FF5F00',
                      marginRight: '10px',
                    }}
                  />
                </Col>
                <Col>No existe orden de servicio creada para este siniestro.</Col>
              </Row>
            ) : (
              <Col
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  marginTop: '8px',
                }}
              >
                <Col span={14}>Orden de servicio</Col>
                <Col span={24}>
                  <Form.Item name="osServiceId" style={{ marginBottom: '0px' }}>
                    <Select
                      onChange={handleOsChange}
                      placeholder="Seleccionar"
                      style={{ width: '100%' }}
                      loading={loadingSelector}
                      disabled={loadingSelector || editSinister}
                    >
                      {serviceOrderData &&
                        serviceOrderData.length > 0 &&
                        serviceOrderData?.map((item) => {
                          if (item) {
                            return <Select.Option value={item.osId}>{item.osId}</Select.Option>;
                          }
                        })}
                    </Select>
                  </Form.Item>
                </Col>
              </Col>
            )}
          </Row>
        )}
        {formData?.claimStatus?.name === 'INGRESADO' ? (
          <Row onClick={showCreateServiceOrder} align={'middle'} style={{ cursor: 'pointer' }}>
            <span>
              <PlusCircleOutlined style={{ color: '#FF5F00', fontSize: '16px' }} />
            </span>
            <span
              style={{
                border: '0',
                color: '#FF5F00',
                fontWeight: '700',
                width: '225px',
                marginLeft: '8px',
              }}
            >
              Crear orden de servicio
            </span>
          </Row>
        ) : null}
      </Row>
      <Row style={{ marginTop: '16px' }}>
        <Form.Item name="shortId" style={{ width: '20%' }} label="ID">
          <Input disabled style={{ width: '75%' }} />
        </Form.Item>
        <Form.Item name="deviceId" style={{ width: '20%' }} label="Patente">
          <Input disabled style={{ width: '75%' }} />
        </Form.Item>
        <Form.Item name="brand" style={{ width: '20%' }} label="Marca">
          <Input disabled style={{ width: '75%' }} />
        </Form.Item>
        <Form.Item name="model" style={{ width: '20%' }} label="Modelo">
          <Input disabled style={{ width: '75%' }} />
        </Form.Item>
        <Form.Item style={{ width: '20%' }} label="Año" name="year">
          <Input disabled style={{ width: '75%' }} />
        </Form.Item>
        <Form.Item name="policyNumber" style={{ width: '20%', visibility: 'hidden', maxHeight: '1px' }} label="N° Póliza">
          <Input disabled style={{ width: '75%' }} />
        </Form.Item>
        <Form.Item style={{ width: '20%', visibility: 'hidden', maxHeight: '1px' }} label="Prima" name="prime">
          <Input disabled style={{ width: '75%' }} />
        </Form.Item>
        <Form.Item style={{ width: '20%', visibility: 'hidden', maxHeight: '1px' }} label="Deducible" name="deductible">
          <Input disabled style={{ width: '75%' }} />
        </Form.Item>
        <Form.Item style={{ width: '20%', visibility: 'hidden', maxHeight: '1px' }} label="Seg. Cia">
          <Input disabled defaultValue="por definir" style={{ width: '75%' }} />
        </Form.Item>
      </Row>
    </>
  );
};

export default VehicleInformation;
