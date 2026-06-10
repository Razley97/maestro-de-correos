import React, { memo } from 'react';
import { CloseOutlined, EditOutlined, EyeOutlined, FileDoneOutlined } from '@ant-design/icons';
import { Button, Col, Divider, Drawer, Form, Input, Row, Typography } from 'antd';
import moment from 'moment';
import { useMediaPredicate } from 'react-media-hook';
import { createBlogEntry } from '../../../../requests/claims';
import Notifications from '../../../../components/Notifications';

const MainDrawerView = memo(({ onClose, open, blogEntry, setShowForm, blogRecord, bitacoraData, onCreatedBlog, putClaim }) => {
  const [form] = Form.useForm();
  const onSubmit = async (values) => {
    const entryObject = {
      observation: values?.blogComment,
      claimId: bitacoraData?.id,
    };
    try {
      const { data } = await createBlogEntry(entryObject);
      Notifications.success('Observación creada', `Se ha creado con exito.`);
      form.resetFields();
      onCreatedBlog(data.id);
      onClose();
    } catch (error) {
      if (error?.status === 401) {
        Notifications.error('Error al crear', 'No tienes los permisos suficientes para realizar esta acción.');
      } else {
        Notifications.error(
          'Error al crear',
          ' Ha ocurrido un error al procesar tu solicitud, si el incidente continua por favor comunicarse con el equipo de soporte Gama.'
        );
      }
      console.error(error);
    }
  };

  const { Text } = Typography;
  const { TextArea } = Input;
  const biggerThan900 = useMediaPredicate('(min-width: 900px)');
  return (
    <Drawer
      title={
        <div>
          <Row align="middle" justify="space-between">
            <span
              style={{
                fontWeight: '600',
                fontSize: biggerThan900 ? '20px' : '15px',
              }}
            >
              Bitácora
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
      width={480}
      closable={false}
      placement="right"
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
            ID: {blogRecord?.shortId || 'No disponible'}
          </Text>
          <div style={{ display: 'flex' }}>
            <Text
              style={{
                margin: '0',
                marginRight: '5px',
              }}
            >
              Patente: {bitacoraData?.vehicle?.deviceId || 'No disponible'}
            </Text>
          </div>
        </div>
      </div>
      <Divider />
      {blogEntry
        ?.filter((item) => item.username !== 'system')
        ?.slice(0, 3)
        ?.map((item: any) => {
          return (
            <>
              <Row>
                <Col>
                  Observación por: <strong>{item.username}</strong>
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
                  <div key={item.id} dangerouslySetInnerHTML={{ __html: item.html }} />
                </Col>
              </Row>
              <Row justify={'end'} style={{ marginBottom: '16px' }}>
                <Col>
                  <Text style={{ color: 'rgba(191, 191, 191, 1)' }}>{moment(item?.createdAt).format('DD/MM/YYYY - HH:mm:ss') + 'hrs'}</Text>
                </Col>
              </Row>
            </>
          );
        })}
      <Divider style={{ margin: '0', marginBottom: '16px' }} />
      <Row align={'middle'}>
        <Col>
          <EyeOutlined
            style={{
              color: 'rgba(255, 95, 0, 1)',
              marginRight: '6px',
            }}
          />
        </Col>
        <Col onClick={() => setShowForm('showBitacora')} style={{ cursor: 'pointer' }}>
          <Text
            style={{
              fontWeight: '600',
              color: 'rgba(255, 95, 0, 1)',
              fontSize: '16px',
            }}
          >
            Ver registros
          </Text>
        </Col>
      </Row>
      <Row>
        <Col style={{ marginTop: '16px' }} span={24}>
          <Text>Observación</Text>
        </Col>
        <Col span={24} style={{ marginTop: '16px' }}>
          <Form
            onFinish={onSubmit}
            style={{ width: '95%' }}
            form={form}
            name="blogEntry"
            labelCol={{
              span: 24,
            }}
            layout="horizontal"
          >
            <Form.Item
              rules={[
                {
                  max: 300,
                  message: 'Debe tener máximo 300 caracteres',
                },
                {
                  pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.,:ñ-]+$/,
                  message: 'No puede incluir caracteres especiales.',
                },
              ]}
              name="blogComment"
            >
              <TextArea placeholder="Ingrese nota interna del siniestro (no más de 300 caracteres)" rows={4} />
            </Form.Item>
          </Form>
        </Col>
      </Row>

      <Row style={{ marginTop: '26px' }}>
        <Col style={{ marginRight: '16px' }}>
          <Button
            style={{
              width: '152px',
              borderRadius: '36px',
              color: '#FF5F00',
              borderColor: '#FF5F00',
              height: '38px',
            }}
            onClick={onClose}
          >
            Cancelar
          </Button>
        </Col>
        <Col>
          <Button
            // onClick={handleCreateNewEntry}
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
            Asignar observación
          </Button>
        </Col>
      </Row>
    </Drawer>
  );
});

export default MainDrawerView;
