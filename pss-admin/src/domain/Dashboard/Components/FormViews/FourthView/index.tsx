import { Button, Col, Divider, Form, Input, Modal, Row, Select, Typography } from 'antd';

import { isEmpty, trim } from 'lodash';
import { useEffect, useMemo, useState } from 'react';
import CreateServiceOrderDrawer from '../../CreateServiceOrderDrawer';
import StepsComponent from '../../StepsComponent';
import VehicleInformation from '../../VehicleInformation';

const ManagementViewFourthForm = ({
  clean,
  loadingSelector,
  setShowForm,
  showForm,
  formData,
  showCreateServiceOrder,
  serviceOrderData,
  onChangeCauses,
  types,
  signages,
  causes,
  handleOsChange,
  form,
  hadleOpenStatus,
  handleDownload,
  handleResendEmail,
  guarantee,
  openCreate,
  handleCancel,
  handleGuarantee,
  handleCreateOS,
  vehicleData,
  loading,
  setOpenCreate,
  filteredOs,
  osModalOpen,
  handleOsModalOk,
  handleOsModalCancel,
  loadingButton,
}) => {
  const { Text } = Typography;
  const { TextArea } = Input;
  const modalTitle = useMemo(() => {
    if (!isEmpty(filteredOs?.[0])) {
      const damageDetails = trim(filteredOs?.[0]?.damageDetails ?? '');

      const welcomeMessage = `¿Estás seguro de querer asignar la ${filteredOs?.[0]?.osId} para la patente ${filteredOs?.[0]?.deviceId}`;

      const clientMessage = filteredOs?.[0]?.customerName ? `cliente ${filteredOs?.[0]?.customerName}` : '';

      const damageMessage = !isEmpty(damageDetails) ? `detalle de daño: "${filteredOs?.[0]?.damageDetails}"` : '';

      return `${welcomeMessage} ${damageMessage ? ',' : 'y'} ${
        clientMessage ? `${clientMessage}` : damageMessage
      } ${clientMessage ? (damageMessage ? 'y' : '?') : ','} ${clientMessage ? `${damageMessage}` : ''} ${damageMessage ? '?' : ''} `;
    }

    return '';
  }, [filteredOs]);

  const isEditable = formData?.claimStatus?.name !== 'INGRESADO' || formData?.claimStatus?.name !== 'EN PROCESO';

  const [editSinister, setEditSinister] = useState(true);
  useEffect(() => {
    if (formData?.claimStatus?.name === 'INGRESADO' || formData?.claimStatus?.name === 'EN PROCESO') {
      setEditSinister(false);
    } else {
      setEditSinister(true);
    }
  }, [formData]);

  return (
    <>
      <Row
        style={{
          backgroundColor: '#FFFFFF',
          padding: '16px 16px 16px 16px',
          marginLeft: '12px',
          marginRight: '16px',
          borderRadius: '10px',
          marginTop: '16px',
          width: '103%',
        }}
      >
        <StepsComponent setShowForm={setShowForm} showForm={showForm} />
        <Row style={{ width: '95%' }}>
          <Col span={24} style={{ paddingLeft: '46px', marginTop: '16px' }}>
            {serviceOrderData.length > 0 ? (
              <VehicleInformation
                loadingSelector={loadingSelector}
                // handleOsIdSelect={handleOsIdSelect}
                serviceOrderData={serviceOrderData}
                handleOsChange={handleOsChange}
                formData={formData}
                showCreateServiceOrder={showCreateServiceOrder}
              />
            ) : (
              <VehicleInformation
                loadingSelector={loadingSelector}
                // handleOsIdSelect={handleOsIdSelect}
                // serviceOrderData={serviceOrderData}
                handleOsChange={handleOsChange}
                formData={formData}
                showCreateServiceOrder={showCreateServiceOrder}
              />
            )}
            <Divider style={{ margin: '8px 0px 8px 0px' }} />
            <Col>
              <Text style={{ fontWeight: '600' }}>4. Descripción del accidente</Text>
            </Col>
            <Col style={{ marginTop: '6px' }}>
              <Text>Debe completar toda la información de manera obligatoria.</Text>
            </Col>

            <Row style={{ marginTop: '16px' }}>
              <Form.Item name="sinisterType" style={{ width: '33%' }} label="Tipo del siniestro">
                <Select disabled={editSinister} onChange={onChangeCauses} placeholder="Seleccionar" style={{ width: '90%' }}>
                  {types.map((item) => {
                    return <Select.Option value={item.id}>{item.name}</Select.Option>;
                  })}
                </Select>
              </Form.Item>
              <Form.Item name="sinisterCause" style={{ width: '33%' }} label="Causa del siniestro">
                <Select
                  disabled={editSinister}
                  showSearch
                  options={causes?.map((item) => {
                    return {
                      label: item.name,
                      value: item.id,
                    };
                  })}
                  filterOption={(input, option) => (option?.label.toLowerCase() ?? '').includes(input.toLowerCase())}
                  filterSort={(optionA, optionB) => (optionA?.label ?? '').toLowerCase().localeCompare((optionB?.label ?? '').toLowerCase())}
                  placeholder="Seleccionar"
                  style={{ width: '90%' }}
                />
              </Form.Item>
              <Form.Item name="accidentCause" style={{ width: '30%' }} label="Indique señalética presente">
                <Select
                  disabled={editSinister}
                  showSearch
                  options={signages?.signages?.map((item) => {
                    return {
                      label: item.name,
                      value: item.id,
                    };
                  })}
                  filterOption={(input, option) => (option?.label.toLowerCase() ?? '').includes(input.toLowerCase())}
                  filterSort={(optionA, optionB) => (optionA?.label ?? '').toLowerCase().localeCompare((optionB?.label ?? '').toLowerCase())}
                  placeholder="Seleccionar"
                  style={{ width: '90 %' }}
                />
              </Form.Item>
              <Form.Item
                name="description"
                style={{ width: '33%' }}
                rules={[
                  {
                    max: 1000,
                    message: 'Debe tener máximo 1000 caracteres',
                  },
                  {
                    pattern: /^[a-zA-Z0-9#&ñÑ.,()ÑñÁáÉéÍíÓóÚúÜü" \n\r]+$/,
                    message: 'Solo se permiten letras (a-z, A-Z), números (0-9), espacios y los caracteres como: #, &, ", ()',
                  },
                ]}
                label="Relate fielmente como ocurrió el siniestro"
              >
                <TextArea disabled={editSinister} placeholder="La cantidad maxima es de 1000 caracteres" rows={4} style={{ width: '90%' }} />
              </Form.Item>
              <Form.Item
                name="vehicleDamageComponents"
                rules={[
                  {
                    max: 500,
                    message: 'Debe tener máximo 500 caracteres',
                  },
                  {
                    pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                    message: 'No puede incluir caracteres especiales.',
                  },
                ]}
                style={{ width: '33%' }}
                label="Partes o piezas afectadas del vehículo"
              >
                <TextArea disabled={editSinister} placeholder="La cantidad maxima es de 500 caracteres" rows={4} style={{ width: '90%' }} />
              </Form.Item>
              <Form.Item
                name="additionalNotes"
                rules={[
                  {
                    max: 500,
                    message: 'Debe tener máximo 500 caracteres',
                  },
                  {
                    pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                    message: 'No puede incluir caracteres especiales.',
                  },
                ]}
                style={{ width: '33%' }}
                label="Otras observaciones"
              >
                <TextArea disabled={editSinister} placeholder="La cantidad maxima es de 500 caracteres" rows={4} style={{ width: '90%' }} />
              </Form.Item>
            </Row>
            <Divider style={{ margin: '25px 0px 18px 0px' }} />
            <Button
              disabled={editSinister}
              onClick={() => form.submit()}
              // htmlType="submit"
              style={{
                backgroundColor: '#FF5F00',
                border: '0',
                fontWeight: '700',
                width: '225px',
                marginLeft: '8px',
                color: 'white',
                borderRadius: '32px',
                marginTop: '16px',
              }}
            >
              Grabar
            </Button>
          </Col>
        </Row>
      </Row>
      <Modal
        open={osModalOpen}
        title={modalTitle}
        onOk={handleOsModalOk}
        onCancel={handleOsModalCancel}
        footer={[
          <Button key="submit" onClick={handleOsModalCancel}>
            Cancelar
          </Button>,
          <Button type="primary" disabled={loadingButton} loading={loadingButton} onClick={handleOsModalOk}>
            Seleccionar OS
          </Button>,
        ]}
      >
        <p>Una vez seleccionada la orden de servicio, se gestionará el análisis del siniestro con los datos suministrados.</p>
      </Modal>
      <CreateServiceOrderDrawer
        form={form}
        clean={clean}
        guarantee={guarantee}
        openCreate={openCreate}
        handleCancel={handleCancel}
        handleCreateOS={handleCreateOS}
        handleGuarantee={handleGuarantee}
        vehicleData={vehicleData}
        loading={loading}
        setOpenCreate={setOpenCreate}
      />
    </>
  );
};

export default ManagementViewFourthForm;
