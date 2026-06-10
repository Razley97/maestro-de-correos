import React from 'react';
import { Button, Col, Modal, Row } from 'antd';
import { CloseOutlined } from '@ant-design/icons';

interface ConfirmActionModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText: string;
  loading?: boolean;
}

const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText,
  loading = false,
}) => {
  return (
    <Modal
      title={
        <div style={{ paddingLeft: '60px', paddingRight: '25px', paddingTop: '32px' }}>
          <Row justify="space-between" align="middle">
            <Col style={{ fontSize: '18px', fontWeight: '700' }}>
              {title}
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
    >
      <div style={{ paddingLeft: '60px', paddingRight: '80px' }}>
        <p style={{ margin: '8px 0 0 0' }}>{description}</p>

        <Row style={{ marginTop: '26px', marginBottom: '20px' }}>
          <Col style={{ marginRight: '26px' }}>
            <Button
              style={{
                width: '168px',
                borderRadius: '36px',
                color: '#3CC68A',
                borderColor: '#3CC68A',
                height: '42px',
              }}
              onClick={onClose}
            >
              Cancelar
            </Button>
          </Col>
          <Col>
            <Button
              onClick={onConfirm}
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
              {confirmText}
            </Button>
          </Col>
        </Row>
      </div>
    </Modal>
  );
};

export default ConfirmActionModal;
