import { Col, Form, Row, Select } from 'antd';
import TextArea from 'antd/lib/input/TextArea';
import { useEffect } from 'react';
import { useFormContext } from '../../Context/DeclarationContext';

type Props = {};

export const AccidentDescriptionFormComponent = (props: Props) => {
  const { state, dispatch } = useFormContext();

  useEffect(() => {
    console.log('useEffect is running');

    dispatch({
      type: 'SET_HEADER_TITLE',
      payload: 'Declaración de siniestros',
    });
  }, []);
  return (
    <div
      style={{
        marginTop: '24px',
      }}
      className="declarant_form"
    >
      <div className="title">3. Antecedentes del siniestro</div>
      <div className="sub_title">Debe completar toda la información de manera obligatoria.</div>

      <Form
      //     initialValues={form}
      //     onFinish={onFinish}
      //     onFinishFailed={onFinishFailed}
      //     colon={false}
      //     form={element_form}
      >
        <Row
          style={{
            marginTop: '24px',
          }}
          gutter={[24, 24]}
        >
          <Col sm={8} xs={24}>
            <Form.Item label="Fecha del siniestro" name="claimDate">
              <Select
                style={{
                  width: '100%',
                  height: '48px',
                }}
              ></Select>
            </Form.Item>
          </Col>

          <Col sm={8} xs={24}>
            <Form.Item label="Hora">
              <Select
                style={{
                  width: '100%',
                  height: '48px',
                }}
              ></Select>
            </Form.Item>
          </Col>

          <Col sm={8} xs={24}>
            <Form.Item label="Hora">
              <Select
                style={{
                  width: '100%',
                  height: '48px',
                }}
              ></Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={[24, 24]}>
          <Col sm={8} xs={24}>
            <Form.Item label="Dirección del siniestro">
              <TextArea />
            </Form.Item>
          </Col>

          <Col sm={8} xs={24}>
            <Form.Item label="Región">
              <TextArea />
            </Form.Item>
          </Col>

          <Col sm={8} xs={24}>
            <Form.Item label="Comuna">
              <TextArea />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  );
};
