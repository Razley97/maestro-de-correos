import { ArrowLeftOutlined, DownloadOutlined, FileTextOutlined, SendOutlined, SwapOutlined } from '@ant-design/icons';
import { Col, Row, Spin, Typography } from 'antd';
import { useSelector } from 'react-redux';

const GoBack = ({
  title,
  loadingOnResend,
  setShowForm,
  hadleOpenStatus,
  setModalStatusOpen,
  handleResendEmail,
  handleDownload,
  loadingAnexo,
  showActions = true,
  handleGoBack,
}) => {
  const { Text } = Typography;
  const userData = useSelector((state: any) => state?.userData?.user);

  return (
    <>
      <Row justify={'space-between'}>
        <Row style={{ flexDirection: 'column' }}>
          <Row onClick={handleGoBack}>
            <Row align={'middle'} style={{ marginTop: '32px', marginLeft: '16px' }}>
              <Col>
                <ArrowLeftOutlined style={{ marginRight: '5px', color: 'rgba(255, 95, 0, 1)' }} />
              </Col>
              <Col style={{ cursor: 'pointer' }}>
                <Text style={{ color: 'rgba(255, 95, 0, 1)' }}>Volver atrás</Text>
              </Col>
            </Row>
          </Row>

          <Text
            style={{
              marginLeft: '16px',
              fontSize: '24px',
              fontWeight: '700',
              marginBottom: '8px',
            }}
          >
            {title}
          </Text>
        </Row>
        <Row hidden={!showActions} style={{ marginTop: '80px', visibility: !showActions && 'hidden' }}>
          {loadingAnexo ? (
            <Row style={{ marginRight: '16px' }} align={'middle'}>
              <Spin loading={loadingAnexo} style={{ color: '#FF5F00', fontSize: '15px', marginRight: '6px' }} />
              <Text style={{ fontWeight: '500' }}>Cargando</Text>
            </Row>
          ) : (
            <Row onClick={handleDownload} style={{ marginRight: '16px', cursor: 'pointer' }} align={'middle'}>
              <DownloadOutlined style={{ color: '#FF5F00', fontSize: '15px', marginRight: '6px' }} />
              <Text style={{ fontWeight: '500' }}>Descargar</Text>
            </Row>
          )}
          <Row
            style={{ marginRight: '16px', cursor: loadingOnResend ? '' : 'pointer' }}
            align={'middle'}
            onClick={loadingOnResend ? null : handleResendEmail}
          >
            {loadingOnResend ? (
              <Spin loading={loadingOnResend} style={{ color: '#FF5F00', fontSize: '15px', marginRight: '6px' }} />
            ) : (
              <SendOutlined style={{ color: '#FF5F00', fontSize: '15px', marginRight: '6px' }} />
            )}
            <Text style={{ fontWeight: '500' }}>Reenviar correo</Text>
          </Row>
          <Row onClick={() => setModalStatusOpen(true)} style={{ marginRight: '16px', cursor: 'pointer' }} align={'middle'}>
            <SwapOutlined style={{ color: '#FF5F00', fontSize: '15px', marginRight: '6px' }} />
            <Text style={{ fontWeight: '500' }}>Cambiar estado</Text>
          </Row>
          <Row onClick={() => setShowForm('showBitacora')} style={{ marginRight: '16px', cursor: 'pointer' }} align={'middle'}>
            <FileTextOutlined style={{ color: '#FF5F00', fontSize: '15px', marginRight: '6px' }} />
            <Text style={{ fontWeight: '500' }}>Bitacora</Text>
          </Row>
        </Row>
      </Row>
    </>
  );
};

export default GoBack;
