import { Button, Col, Divider, Form, Input, Modal, Radio, Row, Typography } from 'antd';
import { isEmpty, trim } from 'lodash';
import React, { useEffect, useMemo, useState } from 'react';
import { ReactMultiEmail } from 'react-multi-email';
import 'react-multi-email/dist/style.css';
import { useDispatch, useSelector } from 'react-redux';
import { format, validate } from 'rut.js';
import { saveUpdatedClaim } from '../../../../../store/slices/claim-analysis/updateClaimSlice';
import CreateServiceOrderDrawer from '../../CreateServiceOrderDrawer';
import FormInputPhone, { splitPhone } from '../../Inputs/Form_Input_Phone/form_input_phone';
import StepsComponent from '../../StepsComponent';
import VehicleInformation from '../../VehicleInformation';

const ManagementViewFirstForm = ({
  clean,
  loadingSelector,
  setShowForm,
  showForm,
  formData,
  showCreateServiceOrder,
  closeCreateServiceOrder,
  openCreate,
  handleCancel,
  handleCreateOS,
  serviceOrderData,
  guarantee,
  handleGuarantee,
  handleOsChange,
  emails,
  setEmails,
  getRut,
  getName,
  getTelf,
  form,
  hadleOpenStatus,
  handleResendEmail,
  handleDocumentType,
  setClientName,
  setDocType,
  setDocNumber,
  docType,
  handleDocChange,
  handleDownload,
  vehicleData,
  loading,
  setOpenCreate,
  osModalOpen,
  handleOsModalOk,
  docType2,
  handleOsModalCancel,
  handleDocChange2,
  filteredOs,
  getRequestData,
  loadSelect,
  setLoadSelect,
  loadingButton,
  emailsStepOne,
  handleEmails,
  handleRutSearch,
  isRutValid,
  searchingRut,
}) => {
  const { Text } = Typography;

  const [focused, setFocused] = React.useState(false);
  const dispatch = useDispatch();
  const [rutError, setRutError] = useState(false);
  const claim = useSelector((state) => state.updateClaim.claim);
  const { Search } = Input;
  const [editSinister, setEditSinister] = useState(true);
  useEffect(() => {
    if (formData?.claimStatus?.name === 'INGRESADO' || formData?.claimStatus?.name === 'EN PROCESO') {
      setEditSinister(false);
    } else {
      setEditSinister(true);
    }
  }, [formData]);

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
              <Text style={{ fontWeight: '600' }}>1. Datos declarante</Text>
            </Col>
            <Col style={{ marginTop: '6px' }}>
              <Text>Debe completar toda la información de manera obligatoria.</Text>
            </Col>
            <Row style={{ marginBottom: '-10px', marginTop: '45px', fontWeight: '600' }}>Información del cliente</Row>
            <Row style={{ marginTop: '16px' }}>
              <Form.Item style={{ width: '33%' }} label="Selecciona el documento identificador" name="customerIdentifierType">
                <Radio.Group disabled={editSinister} defaultValue={'pasaporte'} onChange={handleDocChange}>
                  <Radio style={{ paddingRight: '38px' }} value="rut">
                    Rut
                  </Radio>
                  <Radio value="pasaporte">Pasaporte</Radio>
                </Radio.Group>
              </Form.Item>

              <Row align={'middle'} style={{ width: '33%' }}>
                <Form.Item
                  style={{ width: '100%' }}
                  label={form.getFieldValue('customerIdentifierType') === 'rut' ? 'Rut del cliente' : 'Pasaporte del cliente'}
                  name="clientDocumentNumber"
                  rules={[
                    form.getFieldValue('customerIdentifierType') === 'rut'
                      ? { required: true, message: 'Ingrese el rut.' }
                      : { required: true, message: 'Ingrese el pasaporte.' },
                    form.getFieldValue('customerIdentifierType') === 'rut'
                      ? {
                          validator: (_, value) => {
                            if (validate(value)) {
                              return Promise.resolve();
                            } else {
                              if (form.getFieldValue('customerIdentifierType') === 'rut') {
                                return Promise.reject('El rut ingresado es inválido.');
                              } else {
                                return Promise.reject('El pasaporte ingresado es inválido.');
                              }
                            }
                          },
                        }
                      : {},
                    {
                      pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9.-]+$/,
                      message: 'El pasaporte no puede incluir caracteres especiales',
                    },
                    form.getFieldValue('customerIdentifierType') === 'rut'
                      ? {
                          max: 15,
                          message: 'Debe tener máximo 15 caracteres',
                        }
                      : {
                          max: 15,
                          message: 'Debe tener máximo 15 caracteres',
                        },
                  ]}
                  normalize={form.getFieldValue('customerIdentifierType') === 'rut' ? (value) => format(value) : undefined}
                >
                  <Search
                    disabled={editSinister}
                    type="primary"
                    loading={searchingRut}
                    onSearch={handleRutSearch}
                    onChange={(e) => {
                      dispatch(
                        saveUpdatedClaim(
                          getRequestData(
                            {
                              clientDocumentNumber: format(e.target.value),
                            },
                            claim
                          )
                        )
                      );
                    }}
                    style={{
                      width: '90%',
                    }}
                  />
                </Form.Item>
                {isRutValid === 'true' ? (
                  <span
                    style={{
                      maxHeight: '15px',
                      fontSize: '12px',
                      color: 'green',
                    }}
                  >
                    El RUT coincide con la línea de alquiler
                  </span>
                ) : null}

                {isRutValid === 'false' ? (
                  <span
                    style={{
                      maxHeight: '15px',
                      fontSize: '12px',
                      color: 'red',
                    }}
                  >
                    El RUT no coincide con la línea de alquiler
                  </span>
                ) : null}
              </Row>

              <Form.Item
                style={{ width: '33%' }}
                label="Nombre/Razón social"
                name="clientCustomerName"
                rules={[
                  {
                    pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9.-]+$/,
                    message: 'El Nombre/Razón social no puede incluir caracteres especiales',
                  },
                  {
                    max: 200,
                    message: 'Debe tener máximo 200 caracteres',
                  },
                ]}
              >
                <Input
                  disabled={editSinister}
                  onChange={(e) => {
                    dispatch(
                      saveUpdatedClaim(
                        getRequestData(
                          {
                            clientCustomerName: e.target.value,
                          },
                          claim
                        )
                      )
                    );
                  }}
                  style={{ width: '90%' }}
                />
              </Form.Item>
              <Row style={{ marginBottom: '10px', marginTop: '25px', fontWeight: '600', width: '100%' }}>Información del declarante</Row>
              <Form.Item style={{ width: '33%' }} label="Selecciona el documento identificador" name="declarantDocumentType">
                <Radio.Group disabled={editSinister} onChange={handleDocChange2}>
                  <Radio style={{ paddingRight: '38px' }} value="rut">
                    Rut
                  </Radio>
                  <Radio value="pasaporte">Pasaporte</Radio>
                </Radio.Group>
              </Form.Item>
              <Form.Item
                style={{ width: '33%' }}
                label="Rut o Pasaporte del declarante"
                name="declarantIdentityNumber"
                rules={[
                  form.getFieldValue('declarantDocumentType') === 'rut'
                    ? { required: true, message: 'Ingrese el rut.' }
                    : { required: true, message: 'Ingrese el pasaporte.' },
                  form.getFieldValue('declarantDocumentType') === 'rut'
                    ? {
                        validator: (_, value) => {
                          if (validate(value)) {
                            return Promise.resolve();
                          } else {
                            if (form.getFieldValue('declarantDocumentType') === 'rut') {
                              return Promise.reject('El rut ingresado es inválido.');
                            } else {
                              return Promise.reject('El pasaporte ingresado es inválido.');
                            }
                          }
                        },
                      }
                    : {},
                  {
                    pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9.-]+$/,
                    message: 'El pasaporte no puede incluir caracteres especiales',
                  },
                  form.getFieldValue('declarantDocumentType') === 'rut'
                    ? {
                        max: 15,
                        message: 'Debe tener máximo 15 caracteres',
                      }
                    : {
                        max: 15,
                        message: 'Debe tener máximo 15 caracteres',
                      },
                ]}
                normalize={form.getFieldValue('declarantDocumentType') === 'rut' ? (value) => format(value) : undefined}
              >
                <Input
                  disabled={editSinister}
                  onChange={(e) => {
                    dispatch(
                      saveUpdatedClaim(
                        getRequestData(
                          {
                            declarantIdentityNumber: format(e.target.value),
                          },
                          claim
                        )
                      )
                    );
                  }}
                  style={{ width: '90%' }}
                />
              </Form.Item>

              <Form.Item
                name="declarantFullName"
                style={{ width: '33%' }}
                label="Nombre completo del declarante"
                rules={[
                  {
                    pattern: /^[A-Za-z0-9\s.'Ññ]+$/,
                    message: 'El nombre del declarante solo debe incluir letras y números.',
                  },
                  {
                    max: 200,
                    message: 'Debe tener máximo 200 caracteres',
                  },
                ]}
              >
                <Input disabled={editSinister} onChange={(e) => getName(e)} style={{ width: '90%' }} />
              </Form.Item>
              <FormInputPhone
                isDisabled={editSinister}
                style={{
                  width: '33%',
                  paddingRight: '4%',
                }}
                label="Teléfono del declarante"
                name="declarantPhoneNumber"
                messageForRequired="Debe ingresar el Teléfono del declarante"
                prevalue={splitPhone(formData?.declarant?.phoneNumber)}
              />

              <Form.Item style={{ width: '30%' }} label="Correo electrónico del declarante" name="declarantEmail">
                {editSinister ? (
                  <Input disabled={true} placeholder="Colocar email" />
                ) : (
                  <ReactMultiEmail
                    placeholder="Colocar email"
                    emails={emailsStepOne || []}
                    value={emailsStepOne || []}
                    onChange={(_emails: string[]) => handleEmails(_emails)}
                    autoFocus={true}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    getLabel={(email, index, removeEmail) => {
                      return (
                        <div data-tag key={index}>
                          <div data-tag-item>{email}</div>
                          <span data-tag-handle onClick={() => removeEmail(index)}>
                            ×
                          </span>
                        </div>
                      );
                    }}
                  />
                )}
              </Form.Item>
            </Row>
            <Divider />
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
        guarantee={guarantee}
        openCreate={openCreate}
        handleCancel={handleCancel}
        handleCreateOS={handleCreateOS}
        handleGuarantee={handleGuarantee}
        vehicleData={vehicleData}
        loading={loading}
        setOpenCreate={setOpenCreate}
        clean={clean}
      />
    </>
  );
};

export default ManagementViewFirstForm;
