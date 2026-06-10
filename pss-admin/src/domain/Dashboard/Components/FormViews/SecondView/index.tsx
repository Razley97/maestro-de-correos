import { Button, Col, DatePicker, Divider, Form, Input, Modal, Radio, Row, Select, Typography } from 'antd';
import { isEmpty, trim } from 'lodash';
import moment from 'moment';
import React, { useEffect, useMemo, useState } from 'react';
import { ReactMultiEmail } from 'react-multi-email';
import 'react-multi-email/dist/style.css';
import { useDispatch, useSelector } from 'react-redux';
import { format, validate } from 'rut.js';
import { uploadFile } from '../../../../../requests/claims';
import { saveUpdatedClaim } from '../../../../../store/slices/claim-analysis/updateClaimSlice';
import CreateServiceOrderDrawer from '../../CreateServiceOrderDrawer';
import FormInputPhone, { splitPhone } from '../../Inputs/Form_Input_Phone/form_input_phone';
import StepsComponent from '../../StepsComponent';
import VehicleInformation from '../../VehicleInformation';

const ManagementViewSecondForm = ({
  clean,
  loadingSelector,
  setShowForm,
  showForm,
  formData,
  showCreateServiceOrder,
  serviceOrderData,
  onIdentifierChange,
  uploadProp,
  licenseTypes,
  licenseClasses,
  identifier,
  setEmails,
  emails,
  handleOsChange,
  form,
  hadleOpenStatus,
  docRut,
  licenseDoc,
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
  docType3,
  setDocType3,
  handleDocChange3,
  fileListRut,
  setFileListRut,
  fileListLicense,
  setFileListLicense,
  getRequestData,
  validLicense,
  filteredOs,
  osModalOpen,
  handleOsModalOk,
  handleOsModalCancel,
  loadingButton,
  onChangeLicense,
  filterLic,
  emailsStepTwo,
  handleDriverEmails,
}) => {
  const { Text } = Typography;
  const [focused, setFocused] = React.useState(false);
  const claim = useSelector((state) => state.updateClaim.claim);
  const dispatch = useDispatch();
  const isEditable = formData?.claimStatus?.name !== 'INGRESADO' || formData?.claimStatus?.name !== 'EN PROCESO';

  const [editSinister, setEditSinister] = useState(true);
  useEffect(() => {
    if (formData?.claimStatus?.name === 'INGRESADO' || formData?.claimStatus?.name === 'EN PROCESO') {
      setEditSinister(false);
    } else {
      setEditSinister(true);
    }
  }, [formData]);

  const handleUploadDocument = async (record: any, e: any) => {
    setFileListRut(e.fileList);
    setFileListLicense(e.fileList);
    try {
      const { data } = await uploadFile(
        record?.id,
        e.fileList.map((file: any) => file.originFileObj)
      );
    } catch (error) {
      console.error(error);
    }
  };

  const { RangePicker } = DatePicker;

  const [startDate, setStartDate] = useState(null);

  const disabledEndDate = (endValue) => {
    if (!startDate || !endValue) {
      return false;
    }
    return endValue.valueOf() <= startDate.valueOf();
  };

  const disabledStartDate = (startValue) => {
    if (!startValue) {
      return false;
    }
    return startValue.valueOf() > moment().endOf('day').valueOf();
  };

  const handleEmails = (value) => {
    setEmails(value);
    dispatch(
      saveUpdatedClaim(
        getRequestData(
          {
            driverEmail: value,
          },
          claim
        )
      )
    );
  };

  const licenseId = licenseTypes?.licenseTypes?.find((item) => item.name === filterLic);

  const handleDateChange = (value) => {
    setStartDate(value);
    dispatch(
      saveUpdatedClaim(
        getRequestData(
          {
            licenseValidityStartDate: value,
          },
          claim
        )
      )
    );
  };

  const handleStartDateChange = (value) => {
    // setStartDate(value);
    dispatch(
      saveUpdatedClaim(
        getRequestData(
          {
            licenseValidityEndDate: value,
          },
          claim
        )
      )
    );
  };

  const onChange: DatePickerProps['onChange'] = (date, dateString) => {
    console.log(date, dateString);
  };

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
              <Text style={{ fontWeight: '600' }}>2. Datos del conductor</Text>
            </Col>
            <Col style={{ marginTop: '6px' }}>
              <Text>Los campos marcados con el asterisco (*) son obligatorios.</Text>
            </Col>

            <Row style={{ marginTop: '16px' }}>
              <Form.Item style={{ width: '33%' }} label="Selecciona el documento identificador" name="documentType">
                <Radio.Group disabled={editSinister} onChange={handleDocChange3} value={formData?.driver?.identifierType}>
                  <Radio style={{ paddingRight: '38px' }} value="rut">
                    Rut
                  </Radio>
                  <Radio value="pasaporte">Pasaporte</Radio>
                </Radio.Group>
              </Form.Item>
              <Form.Item
                name="driverIdentityNumber"
                rules={[
                  docType3 === 'rut' ? { required: true, message: 'Ingrese el rut.' } : { required: true, message: 'Ingrese el pasaporte.' },
                  docType3 === 'rut'
                    ? {
                        validator: (_, value) => {
                          if (validate(value)) {
                            return Promise.resolve();
                          }
                          return Promise.reject('El rut ingresado es inválido.');
                        },
                      }
                    : {},
                  {
                    pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9.-]+$/,
                    message: 'El pasaporte no puede incluir caracteres especiales',
                  },
                  {
                    max: 15,
                    message: 'Debe tener máximo 15 caracteres',
                  },
                ]}
                normalize={docType3 === 'rut' ? (value) => format(value) : undefined}
                style={{ width: '33%' }}
                label="RUT o Pasaporte del conductor"
              >
                <Input disabled={editSinister} style={{ width: '90%' }} />
              </Form.Item>
              <Form.Item
                rules={[
                  {
                    pattern: /^[A-Za-z\s.&'Ññ\-]+$/u,
                    message: 'El del conductor solo debe incluir letras.',
                  },
                  {
                    max: 200,
                    message: 'Debe tener máximo 200 caracteres',
                  },
                  {
                    required: true,
                    message: 'Ingrese el nombre del conductor.',
                  },
                ]}
                style={{ width: '33%' }}
                label="Nombre completo del conductor"
                name="driverFullName"
              >
                <Input disabled={editSinister} defaultValue={formData?.driver?.fullName} style={{ width: '90%' }} />
              </Form.Item>

              <FormInputPhone
                style={{
                  width: '33%',
                  paddingRight: '4%',
                }}
                isDisabled={editSinister}
                name="driverPhoneNumber"
                label="Teléfono del conductor"
                messageForRequired="Debe ingresar el Teléfono del declarante"
                prevalue={splitPhone(formData?.driver?.phoneNumber)}
              />

              <Form.Item name="driverEmail" style={{ width: '29%', marginRight: '55px' }} label="Correo electrónico del conductor">
                {editSinister ? (
                  <Input disabled={true} placeholder="Colocar email" />
                ) : (
                  <ReactMultiEmail
                    placeholder="Colocar email"
                    emails={emailsStepTwo || []}
                    value={emailsStepTwo || []}
                    onChange={(_emails: string[]) => handleDriverEmails(_emails)}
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
              <div style={{ width: '29%' }} />
              <Form.Item
                name="licenseType"
                style={{ width: '33%' }}
                label="Tipo de licencia"
                rules={[
                  {
                    required: true,
                    message: 'Ingrese el tipo de licencia.',
                  },
                ]}
              >
                <Select
                  disabled={editSinister}
                  onChange={onChangeLicense}
                  // defaultValue={formData?.driver?.licenseType.name}
                  placeholder="Seleccionar"
                  style={{ width: '90%' }}
                >
                  {licenseTypes?.licenseTypes?.map((item) => {
                    return <Select.Option value={item.id}>{item.name}</Select.Option>;
                  })}
                </Select>
              </Form.Item>
              <Form.Item
                name="licenseClass"
                style={{ width: '33%' }}
                label="Clase de licencia"
                rules={[
                  {
                    required: true,
                    message: 'Ingrese la clase de licencia.',
                  },
                ]}
              >
                <Select disabled={editSinister} placeholder="Seleccionar" style={{ width: '90%' }}>
                  {licenseId?.name === 'Extranjera'
                    ? licenseClasses?.licenseClasses
                        ?.filter((item) => item?.name === 'Otra')
                        .map((item) => {
                          return <Select.Option value={item?.id}>{item?.name}</Select.Option>;
                        })
                    : licenseClasses?.licenseClasses
                        ?.filter((item) => item?.name !== 'Otra')
                        .map((item) => {
                          return <Select.Option value={item?.id}>{item?.name}</Select.Option>;
                        })}
                </Select>
              </Form.Item>
              <div style={{ width: '33%' }}></div>
              <Form.Item name="isConsideredGuilty" style={{ width: '33%' }} label="¿Este siniestro, se considera culpable?">
                <Radio.Group disabled={editSinister}>
                  <Radio style={{ paddingRight: '38px' }} value={true}>
                    Si
                  </Radio>
                  <Radio value={false}>No</Radio>
                </Radio.Group>
              </Form.Item>
              <Form.Item name="hasValidLicense" style={{ width: '33%' }} label="¿Licencia vigente?">
                <Radio.Group disabled={editSinister} value={validLicense}>
                  <Radio style={{ paddingRight: '38px' }} value={true}>
                    Si
                  </Radio>
                  <Radio value={false}>No</Radio>
                </Radio.Group>
              </Form.Item>
              <div style={{ width: '33%' }}></div>

              <Form.Item name="licenseValidityStartDate" style={{ width: '33%' }} label="Vigencia licencia desde">
                {/* <Input style={{ width: "90%" }} /> */}
                <DatePicker
                  disabled={editSinister}
                  disabledDate={disabledStartDate}
                  style={{ width: '90%' }}
                  format="DD-MM-YYYY"
                  onChange={(value) => handleDateChange(value)}
                />
              </Form.Item>
              <Form.Item name="licenseValidityEndDate" style={{ width: '33%' }} label="Vigencia licencia hasta">
                {/* <Input style={{ width: "90%" }} /> */}
                <DatePicker
                  disabled={editSinister}
                  style={{ width: '90%' }}
                  disabledDate={disabledEndDate}
                  onChange={(value) => handleStartDateChange(value)}
                  format="DD-MM-YYYY"
                />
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

export default ManagementViewSecondForm;
