import { CloseOutlined } from '@ant-design/icons';
import { Button, Col, Modal, Row } from 'antd';

const UnlinkOsModal = ({ isModalOpen, handleCancel, handleUnLinkOs, loading }) => {
  return (
    <Modal
      style={{ width: '556px' }}
      title={
        <div>
          <Row justify="space-between" align="middle">
            <Col style={{ paddingLeft: '46px', paddingTop: '26px' }}>Liberar OS</Col>
            <Col>
              <Button
                style={{
                  border: 'none',
                  padding: '5px 8px',
                  color: '#FF3200',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 50, 0, 0.06)',
                }}
              >
                <CloseOutlined onClick={handleCancel} />
              </Button>
            </Col>
          </Row>
        </div>
      }
      footer={null}
      closable={false}
      open={isModalOpen}
    >
      <p style={{ paddingLeft: '46px' }}>¿Está seguro de liberar la OS?</p>

      <Row style={{ paddingLeft: '46px', marginTop: '26px' }}>
        <Col style={{ marginRight: '26px' }}>
          <Button
            style={{
              width: '126px',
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
            onClick={handleUnLinkOs}
            disabled={loading}
            loading={loading}
            style={{
              width: '180px',
              borderRadius: '36px',
              backgroundColor: '#FF5F00',
              color: 'white',
              height: '42px',
            }}
          >
            Liberar
          </Button>
        </Col>
      </Row>
    </Modal>
  );
};

export default UnlinkOsModal;
