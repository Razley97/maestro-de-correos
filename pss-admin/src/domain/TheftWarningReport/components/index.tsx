import { Button, Col, Divider, Input, Radio, Row, Typography } from 'antd';
import { useMediaPredicate } from 'react-media-hook';
import { ReactMultiEmail } from 'react-multi-email';

const { TextArea } = Input;
const { Text } = Typography;

function TheftDetail({ setShowScreen, detailedData }) {
  const biggerThan900 = useMediaPredicate('(min-width: 900px)');
  return (
    <>
      <Row style={{ flexDirection: 'column' }}>
        <Row style={{ padding: '16px 0px 0px 16px' }}>
          <Col onClick={() => setShowScreen('mainView')} style={{ cursor: 'pointer' }}>
            <Text style={{ color: 'rgba(255, 95, 0, 1)' }}>{'<'}Volver atras</Text>
          </Col>
        </Row>
        <Row>
          <Col>
            <Text
              style={{
                fontSize: '24px',
                fontWeight: '700',
                paddingLeft: '16px',
              }}
            >
              Detalle aviso de robo
            </Text>
          </Col>
        </Row>
      </Row>
      <Row
        style={{
          flexDirection: 'column',
          backgroundColor: '#FFFFFF',
          width: '50%',
          marginTop: '16px',
          borderRadius: '10px',
        }}
      >
        <Row style={{ padding: '16px 0px 0px 16px' }}>
          <Col>
            <Typography style={{ fontWeight: '600' }}>Aviso por robo</Typography>
          </Col>
        </Row>
        <Row style={{ padding: '16px 16px 0px 16px' }}>
          <Col>
            <span>Patente</span>
            <Input style={{ backgroundColor: '#F5F5F5' }} readOnly value={detailedData?.deviceId} />
          </Col>
          <Divider />
          <Typography style={{ fontWeight: '600' }}>Datos del informante</Typography>
        </Row>
        <Row justify={'start'} align={'middle'} style={{ padding: '16px 0px 0px 16px' }}>
          <Col span={biggerThan900 ? 9 : 22} style={{ marginRight: '30px' }}>
            <span>Nombre completo</span>
            <Input style={{ marginTop: '8px', backgroundColor: '#F5F5F5' }} readOnly value={detailedData?.fullName} />
          </Col>
          <Col span={biggerThan900 ? 9 : 22}>
            <span>Teléfono</span>
            <Input style={{ marginTop: '8px', backgroundColor: '#F5F5F5' }} readOnly value={detailedData?.phoneNumber} />
          </Col>
        </Row>
        <Row style={{ padding: '16px 0px 0px 16px' }}>
          <Col span={biggerThan900 ? 9 : 22} style={{ marginRight: '50px' }}>
            <span>Correo electrónico</span>
            {detailedData?.emails <= 0 ? (
              <Input />
            ) : (
              detailedData?.emails?.map((item) => {
                return (
                  <Row>
                    <Input style={{ marginTop: '8px', backgroundColor: '#F5F5F5' }} readOnly value={item} />
                  </Row>
                );
              })
            )}
          </Col>
          <Row style={{ flexDirection: 'column' }}>
            <span style={{ marginTop: biggerThan900 ? '0px' : '15px' }}>¿Tiene GPS personal?</span>
            <Radio.Group value={detailedData?.hasGps}>
              <Radio style={{ paddingRight: '38px', marginTop: '8px' }} value={true}>
                Si
              </Radio>
              <Radio value={false}>No</Radio>
            </Radio.Group>
          </Row>
        </Row>
        <Row
          style={{
            padding: '16px 0px 0px 16px',

            marginBottom: '60px',
          }}
        >
          <Col span={biggerThan900 ? 19 : 22}>
            <span>Observaciones</span>
            <TextArea
              style={{
                marginTop: '8px',

                backgroundColor: '#F5F5F5',
              }}
              readOnly
              value={detailedData?.observations}
              rows={4}
            />
          </Col>
        </Row>
        <Row style={{ padding: '16px 16px 0px 16px' }}>
          <Divider />
        </Row>
        <Row style={{ padding: '16px 0px 0px 16px', marginBottom: '32px' }}>
          <Button
            onClick={() => setShowScreen('mainView')}
            style={{
              width: biggerThan900 ? '156px' : '80%',
              borderRadius: '36px',
              color: '#FF5F00',
              borderColor: '#FF5F00',
              height: '38px',
              marginRight: '16px',
              marginBottom: biggerThan900 ? '0px' : '16px',
            }}
          >
            Volver atras
          </Button>
          <Button
            onClick={() => setShowScreen('mainView')}
            style={{
              width: biggerThan900 ? '30%' : '80%',
              borderRadius: '36px',
              backgroundColor: '#FF5F00',
              color: 'white',
              height: '38px',
            }}
          >
            Cerrar
          </Button>
        </Row>
      </Row>
    </>
  );
}

export default TheftDetail;
