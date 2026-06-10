import React, { useEffect } from 'react';
import { Button, Col, Form, Input, Modal, Row, Select, Switch, Tag, Typography } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import { MailRecipient, MailRecipientFormValues, NotificationType, RecipientType } from '../types';

const { Text } = Typography;

interface RecipientFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: MailRecipientFormValues) => Promise<void>;
  recipient?: MailRecipient | null;
  notificationTypes: NotificationType[];
  recipientTypes: RecipientType[];
  loading: boolean;
}

const RecipientFormModal: React.FC<RecipientFormModalProps> = ({
  open,
  onClose,
  onSubmit,
  recipient,
  notificationTypes,
  recipientTypes,
  loading,
}) => {
  const [form] = Form.useForm<MailRecipientFormValues>();
  const isEditing = !!recipient;

  useEffect(() => {
    if (open && recipient) {
      form.setFieldsValue({
        fullName: recipient.fullName,
        email: recipient.email,
        phoneNumber: recipient.phoneNumber,
        recipientTypeId: recipient.recipientType?.id,
        notificationTypeIds: recipient.notificationTypes?.map((nt) => nt.id) || [],
        isActive: recipient.isActive,
      });
    } else if (open) {
      form.resetFields();
    }
  }, [open, recipient, form]);

  const handleFinish = async (values: MailRecipientFormValues) => {
    await onSubmit(values);
  };

  const tagRender = (props: any) => {
    const { label, closable, onClose: onTagClose } = props;
    return (
      <Tag
        closable={closable}
        onClose={onTagClose}
        style={{
          backgroundColor: 'rgba(60, 198, 138, 0.08)',
          color: '#3CC68A',
          border: '1px solid #3CC68A',
          borderRadius: '16px',
          padding: '2px 10px',
          margin: '2px',
        }}
      >
        {label}
      </Tag>
    );
  };

  return (
    <Modal
      title={
        <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '24px' }}>
          <Row justify="space-between" align="middle">
            <Col style={{ fontSize: '18px', fontWeight: '700' }}>
              {isEditing ? 'Editar destinatario' : 'Crear nuevo destinatario'}
            </Col>
            <Col>
              <Button
                onClick={onClose}
                style={{
                  border: 'none',
                  padding: '5px 8px',
                  color: '#595959',
                  borderRadius: '6px',
                  backgroundColor: '#F5F5F5',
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
      open={open}
      onCancel={onClose}
      destroyOnClose
    >
      <div style={{ padding: '16px 24px 24px 24px' }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          requiredMark={false}
          initialValues={{
            isActive: true,
          }}
        >
          <Form.Item
            label={<Text strong>Nombre</Text>}
            name="fullName"
            rules={[{ required: true, message: 'Ingrese el nombre del destinatario' }]}
          >
            <Input placeholder="Nombre del destinatario" />
          </Form.Item>

          <Form.Item
            label={<Text strong>Correo electrónico</Text>}
            name="email"
            rules={[
              { required: true, message: 'Ingrese el correo electrónico' },
              { type: 'email', message: 'Ingrese un correo electrónico válido' },
            ]}
          >
            <Input placeholder="ejemplo@correo.com" />
          </Form.Item>

          <Form.Item
            label={<Text strong>Teléfono</Text>}
            name="phoneNumber"
          >
            <Input addonBefore="+56" placeholder="9 1234 5678" maxLength={11} />
          </Form.Item>

          <Form.Item
            label={<Text strong>Tipo de destinatario</Text>}
            name="recipientTypeId"
            rules={[{ required: true, message: 'Seleccione el tipo de destinatario' }]}
          >
            <Select placeholder="Seleccione tipo de destinatario">
              {recipientTypes.map((type) => (
                <Select.Option key={type.id} value={type.id}>
                  {type.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label={<Text strong>Tipo de notificación</Text>}
            name="notificationTypeIds"
            rules={[{ required: true, message: 'Seleccione al menos un tipo de notificación' }]}
          >
            <Select
              mode="multiple"
              placeholder="Seleccione tipos de notificación"
              tagRender={tagRender}
              optionFilterProp="children"
            >
              {notificationTypes.map((type) => (
                <Select.Option key={type.id} value={type.id}>
                  {type.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          {isEditing && (
            <Form.Item
              label={<Text strong>Usuario activo</Text>}
              name="isActive"
              valuePropName="checked"
            >
              <Switch
                checkedChildren="Activo"
                unCheckedChildren="Inactivo"
              />
            </Form.Item>
          )}

          <Row style={{ marginTop: '24px' }} gutter={16} justify="end">
            <Col>
              <Button
                onClick={onClose}
                style={{
                  width: '168px',
                  borderRadius: '36px',
                  color: '#3CC68A',
                  borderColor: '#3CC68A',
                  height: '42px',
                }}
              >
                Cancelar
              </Button>
            </Col>
            <Col>
              <Button
                htmlType="submit"
                loading={loading}
                style={{
                  width: '168px',
                  borderRadius: '36px',
                  backgroundColor: '#3CC68A',
                  color: 'white',
                  height: '42px',
                  border: 'none',
                }}
              >
                {isEditing ? 'Actualizar' : 'Crear'}
              </Button>
            </Col>
          </Row>
        </Form>
      </div>
    </Modal>
  );
};

export default RecipientFormModal;
