import { ArrowLeftOutlined, CloseOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Col, Divider, Form, Input, Modal, Pagination, Row, Typography } from 'antd';
import moment from 'moment';
import React, { useState } from 'react';
import Notifications from '../../../../components/Notifications';
import { createBlogEntry } from '../../../../requests/claims';

const BitacoraScreen = ({
  blogEntry,
  setShowForm,
  bitacoraData,
  claimId,
  onClose,
  onCreatedBlog,
  putClaim,
  handleGoBack,
  blogTotal,
  handleBlogPageChange,
}) => {
  const { Text } = Typography;
  const { Search, TextArea } = Input;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const onSubmit = async (values) => {
    const entryObject = {
      observation: values?.blogComment,
      claimId,
    };
    try {
      const { data } = await createBlogEntry(entryObject);
      Notifications.success('Observación creada', `Se ha creado con exito.`);
      handleCancel();
      form.resetFields();
      onCreatedBlog(data.id);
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

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <Row>
        <Row align={'middle'} style={{ marginTop: '32px', marginLeft: '16px' }}>
          <Col>
            <ArrowLeftOutlined style={{ marginRight: '5px', color: 'rgba(255, 95, 0, 1)' }} />
          </Col>
          <Col onClick={handleGoBack} style={{ cursor: 'pointer' }}>
            <Text style={{ color: 'rgba(255, 95, 0, 1)' }}>Volver atras</Text>
          </Col>
        </Row>
      </Row>
      <Text style={{ marginLeft: '16px', fontSize: '24px', fontWeight: '700' }}>Bitácora</Text>
      <Row
        style={{
          backgroundColor: '#FFFFFF',
          padding: '16px 16px 16px 16px',
          marginLeft: '16px',
          marginRight: '16px',
          borderRadius: '10px',
          borderBottomRightRadius: '0px',
          borderBottomLeftRadius: '0px',
        }}
      >
        <Text style={{ fontWeight: '700' }}>
          ID: {bitacoraData?.shortId?.toUpperCase()} - Patente: {bitacoraData?.vehicle?.deviceId}
        </Text>
      </Row>
      <Row
        justify={'space-between'}
        style={{
          backgroundColor: '#FFFFFF',
          padding: '16px 16px 16px 16px',
          marginLeft: '16px',
          marginRight: '16px',
          borderRadius: '10px',
          borderTopRightRadius: '0px',
          borderTopLeftRadius: '0px',
          borderBottomRightRadius: '0px',
          borderBottomLeftRadius: '0px',
        }}
      >
        <Col>
          <Search placeholder="Buscar palabra clave" />
        </Col>
        <Col>
          <Button
            onClick={showModal}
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
      <Row
        justify={'space-between'}
        style={{
          backgroundColor: '#FFFFFF',
          padding: '16px 16px 16px 16px',
          marginLeft: '16px',
          marginRight: '16px',
          borderRadius: '10px',
          borderTopRightRadius: '0px',
          borderTopLeftRadius: '0px',
          overflow: 'scroll',
          maxHeight: '800px',
          overflowX: 'hidden',
        }}
      >
        {blogEntry?.map((item: any) => {
          return (
            <>
              <Row style={{ width: '100%' }} justify={'space-between'}>
                {item.username === 'system' ? (
                  <Col>
                    <strong>Modificación del siniestro</strong>
                  </Col>
                ) : (
                  <Col>
                    Observación por: <strong>{item.username}</strong>
                  </Col>
                )}
                <Col style={{ color: '#BFBFBF' }}>{moment(item?.createdAt).format('DD/MM/YYYY - HH:mm:ss') + 'hrs'}</Col>
              </Row>
              <Col
                style={{
                  backgroundColor: '#F5F5F5',

                  minWidth: '100%',
                  padding: '16px 16px 16px 16px',
                  borderRadius: '10px',
                  marginTop: '10px',
                }}
              >
                <div key={item.id} dangerouslySetInnerHTML={{ __html: item.html }} />
              </Col>
              <Divider />
            </>
          );
        })}
      </Row>
      <Row justify={'center'} style={{ marginTop: '32px' }}>
        <Pagination defaultCurrent={1} onChange={handleBlogPageChange} total={blogTotal} showSizeChanger={false} />
      </Row>

      <Modal
        title={
          <div>
            <Row justify="space-between" align="middle">
              <Col style={{ fontSize: '18px', fontWeight: '700' }}>Nueva observación</Col>
              <Col>
                <Button
                  onClick={handleCancel}
                  style={{
                    border: 'none',
                    padding: '5px 8px',
                    color: '#FF3200',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255, 50, 0, 0.06)',
                  }}
                >
                  <CloseOutlined />
                </Button>
              </Col>
            </Row>
          </div>
        }
        width={449}
        footer={null}
        closable={false}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form
          onFinish={onSubmit}
          style={{ width: '95%' }}
          form={form}
          name="blogScreenEntry"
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
        <Row style={{ marginTop: '26px' }}>
          <Col style={{ marginRight: '26px' }}>
            <Button
              style={{
                width: '168px',
                borderRadius: '36px',
                color: '#FF5F00',
                borderColor: '#FF5F00',
                height: '42px',
              }}
              onClick={handleCancel}
            >
              Cancelar
            </Button>
          </Col>
          <Col>
            <Button
              icon={<EditOutlined />}
              onClick={() => form.submit()}
              style={{
                width: '168px',
                borderRadius: '36px',
                backgroundColor: '#FF5F00',
                color: 'white',
                height: '42px',
              }}
            >
              Añadir
            </Button>
          </Col>
        </Row>
      </Modal>
    </>
  );
};

export default BitacoraScreen;
