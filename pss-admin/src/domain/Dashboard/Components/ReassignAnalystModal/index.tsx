import { CloseOutlined } from '@ant-design/icons';
import { Button, Col, Modal, Row, Select } from 'antd';

const ReassignAnalystModal = ({ isModalOpen, handleCancel, handleAnalystChange, assignAnalist, reassing, analysts }) => {
  return (
    <Modal
      style={{ width: '556px' }}
      title={
        <div>
          <Row justify="space-between" align="middle">
            <Col style={{ paddingLeft: '46px', paddingTop: '26px' }}>
              Reasignar analista al ID-
              {reassing?.shortId?.toUpperCase()}
            </Col>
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
      <p style={{ paddingLeft: '46px' }}>Analista</p>
      <Select
        onChange={(value) => handleAnalystChange(value)}
        placeholder="Analista"
        defaultValue={reassing?.analyst?.fullname}
        style={{ width: '80%', paddingLeft: '46px' }}
      >
        {analysts
          ?.filter((analyst) => analyst.id !== reassing?.user?.id)
          ?.map((item, index) => {
            return (
              <Select.Option key={index} value={item.id}>
                {item.fullname}
              </Select.Option>
            );
          })}
      </Select>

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
            onClick={assignAnalist}
            style={{
              width: '180px',
              borderRadius: '36px',
              backgroundColor: '#FF5F00',
              color: 'white',
              height: '42px',
            }}
          >
            Asignar
          </Button>
        </Col>
      </Row>
    </Modal>
  );
};

export default ReassignAnalystModal;
