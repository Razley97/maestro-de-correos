import { CloseOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Spin, Typography } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect } from 'react';
import { useMediaPredicate } from 'react-media-hook';
import { useSelector } from 'react-redux';

const CreateServiceOrderDrawer = ({
  clean,
  openCreate,
  handleCancel,
  handleCreateOS,
  guarantee,
  handleGuarantee,
  vehicleData,
  loading,
  setOpenCreate,
}) => {
  const [form] = useForm();
  const { Text } = Typography;
  const { TextArea } = Input;
  const userData = useSelector((state: any) => state?.userData?.user);

  const biggerThan900 = useMediaPredicate('(min-width: 900px)');
  const closeCreateServiceOrder = () => {
    form.setFieldsValue({ comments: null, guarantee: null });
    if (loading) {
      return;
    } else {
      setOpenCreate(false);
    }
  };

  useEffect(() => {
    console.log(vehicleData);
    if (vehicleData) {
      form.setFieldsValue({
        osDeviceId: vehicleData?.deviceId,
        osGroup: 'SIN',
      });
    }
  }, [vehicleData]);

  useEffect(() => {
    console.log(clean);
    if (clean) {
      form.setFieldsValue({ comments: null, guarantee: null });
    }
  }, [clean]);

  return (
    <Drawer
      maskClosable={false}
      title={
        <div>
          <Row align="middle" justify="space-between">
            <span
              style={{
                fontWeight: '600',
                fontSize: biggerThan900 ? '20px' : '15px',
              }}
            >
              Crear orden de servicio
            </span>
            <span>
              <CloseOutlined
                onClick={closeCreateServiceOrder}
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
      width={480}
      closable={false}
      placement="right"
      onClose={closeCreateServiceOrder}
      open={openCreate}
    >
      <Spin spinning={loading} fullscreen />
      <Form
        layout="horizontal"
        labelCol={{
          span: 24,
        }}
        form={form}
        onFinish={handleCreateOS}
      >
        <Text>Para crear la nueva orden de servicio deberás escoger la reclamación asociada al vehículo siniestrado.</Text>
        <Form.Item name="osDeviceId" label="Patente" style={{ marginTop: '16px' }}>
          <Input disabled value={vehicleData?.deviceId} />
        </Form.Item>
        <Form.Item name="osGroup" label="Tipo de OS">
          <Input disabled value="Siniestro" />
        </Form.Item>
        <Form.Item name="guarantee" rules={[{ required: true, message: 'Debe seleccionar una reclamación' }]} label="Reclamación">
          <Select disabled={loading} placeholder="Seleccionar" onChange={handleGuarantee}>
            {guarantee.length > 0 &&
              guarantee?.map((item) => {
                return (
                  <Select.Option key={Math.random()} value={item}>
                    {item}
                  </Select.Option>
                );
              })}
          </Select>
        </Form.Item>
        <Form.Item
          name="comments"
          label="Descripción de daños"
          rules={[
            {
              max: 200,
              message: 'Debe tener máximo 200 caracteres',
            },
            {
              pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.,:ñ-]+$/,
              message: 'No puede incluir caracteres especiales.',
            },
          ]}
        >
          <TextArea placeholder="La cantidad máxima es de 200 caracteres" disabled={loading} rows={4} />
        </Form.Item>
      </Form>
      <Row style={{ marginTop: '26px' }}>
        <Col style={{ marginRight: '16px' }}>
          <Button
            disabled={loading}
            style={{
              width: '152px',
              borderRadius: '36px',
              color: '#FF5F00',
              borderColor: '#FF5F00',
              height: '38px',
            }}
            onClick={closeCreateServiceOrder}
          >
            Cancelar
          </Button>
        </Col>
        <Col>
          {userData?.role === 'PSS_ADMIN' || userData?.role === 'PSS_ANALYSTS_CLAIMS' ? (
            <Button
              disabled={loading}
              loading={loading}
              onClick={() => form.submit()}
              icon={<EditOutlined />}
              style={{
                width: '245px',
                borderRadius: '36px',
                backgroundColor: '#FF5F00',
                color: 'white',
                height: '38px',
              }}
            >
              Crear OS
            </Button>
          ) : null}
        </Col>
      </Row>
    </Drawer>
  );
};

export default CreateServiceOrderDrawer;
