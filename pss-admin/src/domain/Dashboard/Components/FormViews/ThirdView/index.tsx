import { Button, Col, DatePicker, Divider, Form, Input, Modal, Radio, Row, Select, Typography, Upload } from 'antd';
import GoBack from '../../GoBack';
import { UploadOutlined } from '@ant-design/icons';
import StepsComponent from '../../StepsComponent';
import VehicleInformation from '../../VehicleInformation';
import CreateServiceOrderDrawer from '../../CreateServiceOrderDrawer';
import { useDispatch, useSelector } from 'react-redux';
import { saveUpdatedClaim } from '../../../../../store/slices/claim-analysis/updateClaimSlice';
import { uploadFile } from '../../../../../requests/claims';
import { useEffect, useMemo, useState } from 'react';
import { isEmpty, trim } from 'lodash';
import moment from 'moment';

const ManagementViewThirdForm = ({
  clean,
  loadingSelector,
  setShowForm,
  showForm,
  formData,
  showCreateServiceOrder,
  onIdentifierChange,
  identifier,
  serviceOrderData,
  uploadProp,
  region,
  commune,
  handleRegionChange,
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
  getRequestData,
  onCourtChange,
  hasCourtDate,
  fileListAlkol,
  setFileListAlkol,
  alkolDoc,
  onDenuncia,
  showDenuncia,
  filteredOs,
  osModalOpen,
  handleOsModalOk,
  handleOsModalCancel,
  loadingButton,
}) => {
  const { Text } = Typography;
  const claim = useSelector((state) => state.updateClaim.claim);
  const dispatch = useDispatch();

  const [editSinister, setEditSinister] = useState(true);
  useEffect(() => {
    if (formData?.claimStatus?.name === 'INGRESADO' || formData?.claimStatus?.name === 'EN PROCESO') {
      setEditSinister(false);
    } else {
      setEditSinister(true);
    }
  }, [formData]);

  const disabledDate = (current) => {
    // Disable dates after today
    return current && current > moment().endOf('day');
  };

  const isEditable = formData?.claimStatus?.name !== 'INGRESADO' || formData?.claimStatus?.name !== 'EN PROCESO';

  const disabledDatePart = (current) => {
    return current < moment(formData?.claimDate).startOf('day') || current > moment(formData?.createdAt).endOf('day');
  };

  const handleUploadDocument = async (record: any, e: any) => {
    setFileListAlkol(e.fileList);

    try {
      const { data } = await uploadFile(
        record?.id,
        e.fileList.map((file: any) => file.originFileObj)
      );
    } catch (error) {
      console.error(error);
    }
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

  console.log('test commit');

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
              <Text style={{ fontWeight: '600' }}>3. Antecedentes del siniestro</Text>
            </Col>
            <Col style={{ marginTop: '6px' }}>
              <Text>Debe completar toda la información de manera obligatoria.</Text>
            </Col>

            <Row style={{ marginTop: '16px' }}>
              <Form.Item name="claimDate" style={{ width: '33%' }} label="Fecha del siniestro">
                <DatePicker
                  disabled={editSinister}
                  disabledDate={disabledDate}
                  style={{ width: '90%' }}
                  onChange={(value) => {
                    dispatch(
                      saveUpdatedClaim(
                        getRequestData(
                          {
                            claimDate: value,
                          },
                          claim
                        )
                      )
                    );
                  }}
                  format="DD-MM-YYYY"
                />
              </Form.Item>
              <Form.Item name="claimTime" style={{ width: '33%' }} label="Hora">
                <input
                  disabled={editSinister}
                  style={{
                    backgroundColor: editSinister ? 'rgba(0, 0, 0, 0.04)' : '#FFFFFF',
                    paddingLeft: '6px',
                    paddingTop: '4.5px',
                    paddingBottom: '4.5px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    border: '1px solid #d9d9d9',
                  }}
                  type="time"
                  value={formData?.claimTime}
                />
              </Form.Item>
              <div style={{ width: '33%' }}></div>
              <Form.Item
                name="sinisterAddress"
                style={{ width: '33%' }}
                label="Dirección del siniestro"
                rules={[
                  {
                    pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                    message: 'No puede incluir caracteres especiales',
                  },
                  {
                    max: 100,
                    message: 'Debe tener máximo 100 caracteres',
                  },
                ]}
              >
                <Input disabled={editSinister} style={{ width: '90%' }} />
              </Form.Item>
              <Form.Item name="region" style={{ width: '33%' }} label="Región">
                <Select
                  disabled={editSinister}
                  showSearch
                  options={region?.regions
                    ?.sort((a, b) => a?.regionName.localeCompare(b?.regionName))
                    ?.map((item) => {
                      return {
                        label: item.regionName,
                        value: item.id,
                      };
                    })}
                  filterOption={(input, option) => (option?.label.toLowerCase() ?? '').includes(input.toLowerCase())}
                  filterSort={(optionA, optionB) => (optionA?.label ?? '').toLowerCase().localeCompare((optionB?.label ?? '').toLowerCase())}
                  onChange={handleRegionChange}
                  placeholder="Seleccionar"
                  style={{ width: '90%' }}
                />
              </Form.Item>
              <Form.Item name="commune" style={{ width: '33%' }} label="Comuna">
                <Select
                  disabled={editSinister}
                  placeholder="Seleccionar"
                  style={{ width: '90%' }}
                  showSearch
                  options={commune?.communes?.map((item) => {
                    return {
                      label: item.communeName,
                      value: item.id,
                    };
                  })}
                  filterOption={(input, option) => (option?.label.toLowerCase() ?? '').includes(input.toLowerCase())}
                  filterSort={(optionA, optionB) => (optionA?.label ?? '').toLowerCase().localeCompare((optionB?.label ?? '').toLowerCase())}
                  onChange={(value) => {
                    dispatch(
                      saveUpdatedClaim(
                        getRequestData(
                          {
                            commune: value,
                          },
                          claim
                        )
                      )
                    );
                  }}
                />
              </Form.Item>

              <Form.Item
                rules={[
                  {
                    pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                    message: 'No puede incluir caracteres especiales',
                  },
                  {
                    max: 25,
                    message: 'Debe tener máximo 25 caracteres',
                  },
                ]}
                name="city"
                style={{ width: '30%', marginRight: '38px' }}
                label="Ciudad"
              >
                <Input disabled={editSinister} />
              </Form.Item>
              <Form.Item name="hasAPoliceReport" style={{ width: '33%' }} label="¿Este siniestro tiene parte o denuncia policial?">
                <Radio.Group disabled={editSinister} onChange={onDenuncia}>
                  <Radio style={{ paddingRight: '38px' }} value={true}>
                    Si
                  </Radio>
                  <Radio value={false}>No</Radio>
                </Radio.Group>
              </Form.Item>
              <div style={{ width: '30%' }}></div>
              {showDenuncia ? (
                <>
                  <Form.Item
                    name="policeIdentityNumber"
                    rules={[
                      {
                        pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                        message: 'No puede incluir caracteres especiales',
                      },
                    ]}
                    style={{ width: '33%' }}
                    label="Declarar la unidad policial del parte"
                  >
                    <Input disabled={editSinister} style={{ width: '90%' }} />
                  </Form.Item>
                  <Form.Item name="declarationDate" style={{ width: '33%' }} label="Ingresar fecha del parte">
                    {/* <Input style={{ width: "90%" }} /> */}
                    <DatePicker
                      disabled={editSinister}
                      disabledDate={disabledDatePart}
                      style={{ width: '90%' }}
                      onChange={(value) => {
                        dispatch(
                          saveUpdatedClaim(
                            getRequestData(
                              {
                                declarationDate: value,
                              },
                              claim
                            )
                          )
                        );
                      }}
                      format="DD-MM-YYYY"
                    />
                  </Form.Item>
                  <Form.Item name="policeReportNumber" style={{ width: '33%' }} label="Declarar número de parte policial">
                    <Input disabled={editSinister} style={{ width: '90%' }} />
                  </Form.Item>

                  <Form.Item name="alcoholTestedConducted" style={{ width: '33%' }} label="¿Se realizó prueba de alcoholemia?">
                    <Radio.Group disabled={editSinister} onChange={onIdentifierChange}>
                      <Radio style={{ paddingRight: '38px' }} value={true}>
                        Si
                      </Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>

                  <Form.Item name="injuriesOcurred" style={{ width: '33%' }} label="¿Hubo lesionados?">
                    <Radio.Group disabled={editSinister}>
                      <Radio style={{ paddingRight: '38px' }} value={true}>
                        Si
                      </Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>
                  <Form.Item style={{ width: '33%' }} label="¿Retención de la licencia?" name="licenseRetained">
                    <Radio.Group disabled={editSinister}>
                      <Radio style={{ paddingRight: '38px' }} value={true}>
                        Si
                      </Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>
                  <Form.Item name="hasACourtDate" style={{ width: '33%' }} label="¿Citación al juzgado?">
                    <Radio.Group disabled={editSinister} onChange={onCourtChange} value={hasCourtDate}>
                      <Radio style={{ paddingRight: '38px' }} value={true}>
                        Si
                      </Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>

                  {hasCourtDate ? (
                    <>
                      <Form.Item name="juryName" style={{ width: '33%' }} label="Nombre del juzgado">
                        <Input disabled={editSinister} style={{ width: '90%' }} />
                      </Form.Item>
                      <Form.Item name="courtDate" style={{ width: '33%' }} label="Fecha de citación">
                        <DatePicker
                          disabled={editSinister}
                          style={{ width: '90%' }}
                          onChange={(value) => {
                            dispatch(
                              saveUpdatedClaim(
                                getRequestData(
                                  {
                                    courtDate: value,
                                  },
                                  claim
                                )
                              )
                            );
                          }}
                          format="DD-MM-YYYY"
                        />
                      </Form.Item>
                    </>
                  ) : null}
                </>
              ) : null}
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
        clean={clean}
        form={form}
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
export default ManagementViewThirdForm;
