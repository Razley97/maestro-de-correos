import { Col, Divider, Typography } from 'antd';

const StepsComponent = ({ setShowForm, showForm }) => {
  const { Text } = Typography;
  return (
    <Col
      span={1}
      style={{
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        justifyContent: 'start',
        marginLeft: '6px',
        marginTop: '12px',
      }}
    >
      <Col
        onClick={() => setShowForm('firstStep')}
        style={{
          cursor: 'pointer',

          textAlign: 'center',
          width: '26px',
          height: '26px',
          borderRadius: '100%',
          border: showForm === 'firstStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
          backgroundColor: showForm === 'firstStep' ? '#FF5F00' : '',
        }}
      >
        <Text style={{ color: showForm === 'firstStep' ? 'white' : '#D9D9D9' }}>1</Text>
      </Col>
      <Divider style={{ height: '50px', marginTop: '8px', marginBottom: '8px' }} type="vertical" />
      <Col
        onClick={() => setShowForm('secondStep')}
        style={{
          cursor: 'pointer',

          textAlign: 'center',
          width: '26px',
          height: '26px',
          borderRadius: '100%',
          border: showForm === 'secondStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
          backgroundColor: showForm === 'secondStep' ? '#FF5F00' : '',
        }}
      >
        <Text style={{ color: showForm === 'secondStep' ? 'white' : '#D9D9D9' }}>2</Text>
      </Col>
      <Divider style={{ height: '50px', marginTop: '8px', marginBottom: '8px' }} type="vertical" />
      <Col
        onClick={() => setShowForm('thirdStep')}
        style={{
          cursor: 'pointer',
          textAlign: 'center',
          width: '26px',
          height: '26px',
          borderRadius: '100%',
          border: showForm === 'thirdStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
          backgroundColor: showForm === 'thirdStep' ? '#FF5F00' : '',
        }}
      >
        <Text style={{ color: showForm === 'thirdStep' ? 'white' : '#D9D9D9' }}>3</Text>
      </Col>
      <Divider style={{ height: '50px', marginTop: '8px', marginBottom: '8px' }} type="vertical" />
      <Col
        onClick={() => setShowForm('fourthStep')}
        style={{
          cursor: 'pointer',

          textAlign: 'center',
          width: '26px',
          height: '26px',
          borderRadius: '100%',
          border: showForm === 'fourthStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
          backgroundColor: showForm === 'fourthStep' ? '#FF5F00' : '',
        }}
      >
        <Text style={{ color: showForm === 'fourthStep' ? 'white' : '#D9D9D9' }}>4</Text>
      </Col>
      <Divider style={{ height: '50px', marginTop: '8px', marginBottom: '8px' }} type="vertical" />
      <Col
        onClick={() => setShowForm('fifthStep')}
        style={{
          cursor: 'pointer',

          textAlign: 'center',
          width: '26px',
          height: '26px',
          borderRadius: '100%',
          border: showForm === 'fifthStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
          backgroundColor: showForm === 'fifthStep' ? '#FF5F00' : '',
        }}
      >
        <Text style={{ color: showForm === 'fifthStep' ? 'white' : '#D9D9D9' }}>5</Text>
      </Col>
      <Divider style={{ height: '50px', marginTop: '8px', marginBottom: '8px' }} type="vertical" />
      <Col
        onClick={() => setShowForm('sixthStep')}
        style={{
          cursor: 'pointer',

          textAlign: 'center',
          width: '26px',
          height: '26px',
          borderRadius: '100%',
          border: showForm === 'sixthStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
          backgroundColor: showForm === 'sixthStep' ? '#FF5F00' : '',
        }}
      >
        <Text style={{ color: showForm === 'sixthStep' ? 'white' : '#D9D9D9' }}>6</Text>
      </Col>
      <Divider style={{ height: '50px', marginTop: '8px', marginBottom: '8px' }} type="vertical" />
      <Col
        onClick={() => setShowForm('seventhStep')}
        style={{
          cursor: 'pointer',

          textAlign: 'center',
          width: '26px',
          height: '26px',
          borderRadius: '100%',
          border: showForm === 'seventhStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
          backgroundColor: showForm === 'seventhStep' ? '#FF5F00' : '',
        }}
      >
        <Text style={{ color: showForm === 'seventhStep' ? 'white' : '#D9D9D9' }}>7</Text>
      </Col>
    </Col>
  );
};

export default StepsComponent;
