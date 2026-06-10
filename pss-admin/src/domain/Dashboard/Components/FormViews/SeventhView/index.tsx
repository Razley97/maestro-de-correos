import { Button, Col, Collapse, DatePicker, Divider, Form, Input, Modal, Radio, Row, Select, Spin, Typography } from 'antd';
// import GoBack from "../../GoBack";
import { SendOutlined } from '@ant-design/icons';
import { format, validate } from 'rut.js';
import StepsComponent from '../../StepsComponent';
import VehicleInformation from '../../VehicleInformation';
import CreateServiceOrderDrawer from '../../CreateServiceOrderDrawer';
import { saveUpdatedClaim } from '../../../../../store/slices/claim-analysis/updateClaimSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useMemo, useState } from 'react';
import { isEmpty, trim } from 'lodash';

const ClaimWarrantyEnum = [
  'DDS',
  'DP',
  'DP+RC',
  'DP+RC+N3',
  'DP+RGT',
  'NO_PT',
  'POS_PT',
  'POS_PT+RC',
  'POS_PT+RGT',
  'PT_DAÑO',
  'PT_DAÑO+RC',
  'PT_DAÑO+RG',
  'PT_ROBO',
  'PT_VOLC',
  'RC',
  'RGT',
  'ROBOP',
  'DP+RGT+N3',
  'AP_INDEB',
];

const ManagementViewSeventhForm = ({
  loadingPreventiveOne,
  loadingPreventiveTwo,
  loadingPreventiveThird,
  clean,
  loadingSelector,
  ptDescription,
  setShowForm,
  showForm,
  formData,
  serviceOrderData,
  showCreateServiceOrder,
  handlePanel,
  handleLoseType,
  loseType,
  onGpsChange,
  gps,
  onIdentifierChange,
  onHasKeyChange,
  identifier,
  hasKeys,
  onVehicleFound,
  vehicleFound,
  handleOsChange,
  totalLoss,
  form,
  onChangeDescription,
  coverages,
  lossLocations,
  gpsStatus,
  categories,
  hadleOpenStatus,
  handleFirstPreventive,
  handleSecondPreventive,
  handleThirdPreventive,
  handleRescueVehicle,
  rescueVehicle,
  exceptionalGet,
  exceptional,
  handleDownload,
  handleResendEmail,
  totalLossGpsStatus,
  guarantee,
  openCreate,
  handleCancel,
  handleGuarantee,
  handleCreateOS,
  vehicleData,
  loading,
  setOpenCreate,
  getRequestData,
  filteredOs,
  osModalOpen,
  handleOsModalOk,
  handleOsModalCancel,
  loadingButton,
  onFoundReportChange,
  foundReport,
  lossDeclarationChange,
}) => {
  const { Text } = Typography;
  const { Panel } = Collapse;
  const { TextArea } = Input;
  const dispatch = useDispatch();
  const claim = useSelector((state) => state.updateClaim.claim);
  const userData = useSelector((state: any) => state?.userData?.user);

  const [editSinister, setEditSinister] = useState(true);
  useEffect(() => {
    if (formData?.claimStatus?.name === 'INGRESADO' || formData?.claimStatus?.name === 'EN PROCESO' || userData?.role === 'PSS_ADMIN') {
      setEditSinister(false);
    } else {
      setEditSinister(true);
    }
  }, [formData, showForm]);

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
        <Spin spinning={loading} fullscreen />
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

            <Form.Item style={{ width: '95%' }}>
              <Collapse style={{ marginTop: '32px' }} defaultActiveKey={['1']} onChange={handlePanel}>
                <Panel style={{ width: '100%' }} header="Gestión de orden de servicio" key="1">
                  <Row style={{ width: '100%', marginLeft: '25px' }}>
                    <Form.Item name="os_group_seven" style={{ width: '40%' }} label="Grupo de OS" labelCol={{ span: 24 }}>
                      <Col span={24}>
                        <Input disabled={editSinister} value="SIN" style={{ width: '90%' }} />
                      </Col>
                    </Form.Item>
                    <Form.Item name="claimWarranty" style={{ width: '40%' }} label="Reclamación de garantía" labelCol={{ span: 24 }}>
                      <Select disabled={editSinister} placeholder="Seleccionar" style={{ width: '90%' }}>
                        {ClaimWarrantyEnum.map((item) => (
                          <Select.Option value={item}>{item}</Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <Form.Item
                      name="customer_identity_number_seven"
                      style={{ width: '40%' }}
                      label="Rut cliente"
                      normalize={(value) => format(value)}
                      labelCol={{ span: 24 }}
                    >
                      <Input disabled={editSinister} style={{ width: '90%' }} />
                    </Form.Item>

                    <Form.Item name="customer_name_seven" style={{ width: '40%' }} label="Nombre cliente" labelCol={{ span: 24 }}>
                      <Input disabled={editSinister} style={{ width: '90%' }} />
                    </Form.Item>
                    <Form.Item style={{ width: '40%' }} label="Supervisor contrato" labelCol={{ span: 24 }} name="contractSuperVisor">
                      <Input disabled={editSinister} style={{ width: '90%' }} />
                    </Form.Item>
                    <Form.Item
                      style={{ width: '40%' }}
                      rules={[
                        {
                          max: 50,
                          message: 'Debe tener máximo 50 caracteres',
                        },
                      ]}
                      name="insuranceCompanyClaimId"
                      label="N° Siniestro Cia. Seguros"
                      labelCol={{ span: 24 }}
                    >
                      <Input disabled={editSinister} style={{ width: '90%' }} />
                    </Form.Item>
                    <Form.Item name="workshopEntryDateSeven" style={{ width: '40%' }} label="Fecha entrada al taller " labelCol={{ span: 24 }}>
                      <DatePicker
                        disabled={editSinister}
                        style={{ width: '90%' }}
                        format="DD-MM-YYYY"
                        onChange={(value) => {
                          dispatch(
                            saveUpdatedClaim(
                              getRequestData(
                                {
                                  workshopEntryDateSeven: value,
                                },
                                claim
                              )
                            )
                          );
                        }}
                      />
                    </Form.Item>
                    <Form.Item name="workshopDepartureDateSeven" style={{ width: '40%' }} label="Fecha de salida del taller" labelCol={{ span: 24 }}>
                      <DatePicker
                        disabled={editSinister}
                        style={{ width: '90%' }}
                        format="DD-MM-YYYY"
                        onChange={(value) => {
                          dispatch(
                            saveUpdatedClaim(
                              getRequestData(
                                {
                                  workshopDepartureDateSeven: value,
                                },
                                claim
                              )
                            )
                          );
                        }}
                      />
                    </Form.Item>
                    <Form.Item
                      name="daysInWorkshopSeven"
                      rules={[
                        {
                          pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                          message: 'No puede incluir caracteres especiales',
                        },
                      ]}
                      style={{ width: '40%' }}
                      label="Días en taller"
                      labelCol={{ span: 24 }}
                    >
                      <Input
                        disabled={editSinister}
                        onChange={(e) => {
                          dispatch(
                            saveUpdatedClaim(
                              getRequestData(
                                {
                                  daysInWorkshopSeven: Number(e.target.value),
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
                      name="claimCost"
                      rules={[
                        {
                          pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                          message: 'No puede incluir caracteres especiales',
                        },
                      ]}
                      style={{ width: '40%' }}
                      label="Valor del siniestro"
                      labelCol={{ span: 24 }}
                    >
                      <Input
                        disabled={editSinister}
                        onChange={(e) => {
                          dispatch(
                            saveUpdatedClaim(
                              getRequestData(
                                {
                                  claimCost: Number(e.target.value),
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
                      name="damageDetailsSeven"
                      rules={[
                        {
                          max: 500,
                          message: 'Debe tener máximo 500 caracteres',
                        },
                        {
                          pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.,:ñ-]+$/,
                          message: 'No puede incluir caracteres especiales.',
                        },
                      ]}
                      style={{ width: '36%' }}
                      label="Detalles de daños"
                      labelCol={{ span: 24 }}
                    >
                      <TextArea
                        disabled={editSinister}
                        onChange={(e) => {
                          dispatch(
                            saveUpdatedClaim(
                              getRequestData(
                                {
                                  damageDetails: e.target.value,
                                },
                                claim
                              )
                            )
                          );
                        }}
                        placeholder="La cantidad máxima es de 500 caracteres"
                        rows={4}
                      />
                    </Form.Item>
                  </Row>
                </Panel>
                <Panel style={{ width: '100%' }} header="Análisis de pérdidas totales" key="2">
                  <Row style={{ width: '100%', marginLeft: '25px' }}>
                    <Form.Item name="sinisterTypeSeven" style={{ width: '40%' }} label="Tipo de perdida total" labelCol={{ span: 24 }}>
                      <Select
                        disabled={editSinister}
                        onChange={(value) => {
                          handleLoseType(value);
                          dispatch(
                            saveUpdatedClaim(
                              getRequestData(
                                {
                                  sinisterTypeSeven: value,
                                },
                                claim
                              )
                            )
                          );
                        }}
                        placeholder="Seleccionar"
                        style={{ width: '90%' }}
                      >
                        {totalLoss?.map((item) => {
                          return <Select.Option value={item}>{item}</Select.Option>;
                        })}
                      </Select>
                    </Form.Item>
                    {loseType === 'Posible pérdida total' || loseType === 'Pérdida total' || loseType === 'Apropiación indebida' ? (
                      <>
                        <Form.Item style={{ width: '40%' }} label="Descripción PT" name="lossDescription" labelCol={{ span: 24 }}>
                          <Select
                            disabled={editSinister}
                            onChange={onChangeDescription}
                            placeholder="Seleccionar"
                            style={{ width: '90%' }}
                            options={
                              ptDescription &&
                              ptDescription?.map((item) => ({
                                value: item,
                                label: item,
                              }))
                            }
                          />
                        </Form.Item>
                        <Form.Item style={{ width: '40%' }} label="Cobertura" name="sevenCoverage" labelCol={{ span: 24 }}>
                          <Select disabled={editSinister} onChange={lossDeclarationChange} placeholder="Seleccionar" style={{ width: '90%' }}>
                            {coverages?.map((item) => {
                              return <Select.Option value={item}>{item}</Select.Option>;
                            })}
                          </Select>
                        </Form.Item>
                        <Form.Item style={{ width: '40%' }} label="Fecha decretada" name="lossDeclaredDate" labelCol={{ span: 24 }}>
                          <DatePicker
                            disabled={editSinister}
                            style={{ width: '90%' }}
                            format="DD-MM-YYYY"
                            onChange={(value) => {
                              dispatch(
                                saveUpdatedClaim(
                                  getRequestData(
                                    {
                                      lossDeclaredDate: value,
                                    },
                                    claim
                                  )
                                )
                              );
                            }}
                          />
                        </Form.Item>
                        <Form.Item name="lossLocation" style={{ width: '40%' }} label="Ubicación PT" labelCol={{ span: 24 }}>
                          <Select disabled={editSinister} placeholder="Seleccionar" style={{ width: '90%' }}>
                            {lossLocations?.map((item) => {
                              return <Select.Option value={item}>{item}</Select.Option>;
                            })}
                          </Select>
                        </Form.Item>
                        <Form.Item name="hasGps" label="¿Tiene GPS?" labelCol={{ span: 24 }}>
                          <Radio.Group disabled={editSinister} value={totalLossGpsStatus?.hasGps} onChange={onGpsChange}>
                            <Radio style={{ paddingRight: '38px' }} value={true}>
                              Si
                            </Radio>
                            <Radio value={false}>No</Radio>
                          </Radio.Group>
                        </Form.Item>
                        <div style={{ width: '30%' }} />
                        {gps ? (
                          <>
                            <Form.Item
                              style={{ width: '40%' }}
                              label="Nombre empresa GPS"
                              name="gpsCompany"
                              rules={[
                                {
                                  pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                                  message: 'No puede incluir caracteres especiales',
                                },
                                {
                                  pattern: /^[A-Za-z\s.'Ññ]+$/,
                                  message: 'El nombre o razon social solo debe incluir letras.',
                                },
                                {
                                  max: 50,
                                  message: 'Debe tener máximo 50 caracteres',
                                },
                              ]}
                              labelCol={{ span: 24 }}
                            >
                              <Input disabled={editSinister} style={{ width: '90%' }} />
                            </Form.Item>
                            <Form.Item name="gpsStatus" style={{ width: '40%' }} label="Estado GPS" labelCol={{ span: 24 }}>
                              <Select disabled={editSinister} placeholder="Estado GPS" style={{ width: '90%' }}>
                                {gpsStatus?.map((item) => {
                                  return <Select.Option value={item}>{item}</Select.Option>;
                                })}
                              </Select>
                            </Form.Item>
                          </>
                        ) : null}

                        <Form.Item name="sendManagement" label="Pasar a Gestión PT" labelCol={{ span: 24 }} style={{ width: '40%' }}>
                          <Radio.Group disabled={editSinister}>
                            <Radio style={{ paddingRight: '38px' }} value={true}>
                              Si
                            </Radio>
                            <Radio value={false}>No</Radio>
                          </Radio.Group>
                        </Form.Item>
                        <Form.Item name="stealMandate" label="¿Encargo por robo?" labelCol={{ span: 24 }} style={{ width: '50%' }}>
                          <Radio.Group disabled={editSinister}>
                            <Radio style={{ paddingRight: '38px' }} value={true}>
                              Si
                            </Radio>
                            <Radio value={false}>No</Radio>
                          </Radio.Group>
                        </Form.Item>
                        {/* <div /> */}
                        <Form.Item style={{ width: hasKeys ? '100%' : '40%' }} label="Llaves" name="hasKeys" labelCol={{ span: 24 }}>
                          <Radio.Group disabled={editSinister} onChange={onHasKeyChange} value={hasKeys}>
                            <Radio style={{ paddingRight: '38px' }} value={true}>
                              Si
                            </Radio>
                            <Radio value={false}>No</Radio>
                          </Radio.Group>
                        </Form.Item>
                        {hasKeys ? (
                          <>
                            <Form.Item style={{ width: '40%' }} name="keyReceptionDate" label="Fecha recepcion llaves" labelCol={{ span: 24 }}>
                              <DatePicker
                                disabled={editSinister}
                                style={{ width: '90%' }}
                                format="DD-MM-YYYY"
                                onChange={(value) => {
                                  dispatch(
                                    saveUpdatedClaim(
                                      getRequestData(
                                        {
                                          keyReceptionDate: value,
                                        },
                                        claim
                                      )
                                    )
                                  );
                                }}
                              />
                            </Form.Item>
                            <Form.Item
                              name="keyReceiverName"
                              style={{ width: '36%' }}
                              label="Nombre de quien recibe"
                              rules={[
                                {
                                  pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                                  message: 'No puede incluir caracteres especiales',
                                },
                                {
                                  pattern: /^[A-Za-z\s.'Ññ]+$/,
                                  message: 'El nombre o razon social solo debe incluir letras.',
                                },
                                {
                                  max: 50,
                                  message: 'Debe tener máximo 50 caracteres',
                                },
                              ]}
                              labelCol={{ span: 24 }}
                            >
                              <Input disabled={editSinister} />
                            </Form.Item>
                            <div style={{ width: '10%' }} />
                          </>
                        ) : null}
                        <Form.Item style={{ width: '40%' }} name="foundVehicle" label="¿Vehículo hallado?" labelCol={{ span: 24 }}>
                          <Radio.Group disabled={editSinister} onChange={onVehicleFound}>
                            <Radio style={{ paddingRight: '38px' }} value={true}>
                              Si
                            </Radio>
                            <Radio value={false}>No</Radio>
                          </Radio.Group>
                        </Form.Item>
                        {vehicleFound ? (
                          <>
                            <Form.Item style={{ width: '40%' }} label="Fecha hallazgo" name="foundDate" labelCol={{ span: 24 }}>
                              <DatePicker
                                disabled={editSinister}
                                style={{ width: '90%' }}
                                format="DD-MM-YYYY"
                                onChange={(value) => {
                                  dispatch(
                                    saveUpdatedClaim(
                                      getRequestData(
                                        {
                                          foundDate: value,
                                        },
                                        claim
                                      )
                                    )
                                  );
                                }}
                              />
                            </Form.Item>
                            <Form.Item style={{ width: '40%' }} name="foundvehiclereport" label="¿Parte de hallazgo?" labelCol={{ span: 24 }}>
                              <Radio.Group disabled={editSinister} onChange={onFoundReportChange}>
                                <Radio style={{ paddingRight: '38px' }} value={true}>
                                  Si
                                </Radio>
                                <Radio value={false}>No</Radio>
                              </Radio.Group>
                            </Form.Item>
                          </>
                        ) : null}

                        {vehicleFound && foundReport ? (
                          <Form.Item
                            name="foundvehiclereportsentby"
                            style={{ width: '36%' }}
                            label="¿Parte enviado por?"
                            rules={[
                              {
                                pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                                message: 'No puede incluir caracteres especiales',
                              },
                              {
                                pattern: /^[A-Za-z\s.'Ññ]+$/,
                                message: 'El nombre o razon social solo debe incluir letras.',
                              },
                              {
                                max: 50,
                                message: 'Debe tener máximo 50 caracteres',
                              },
                            ]}
                            labelCol={{ span: 24 }}
                          >
                            <Input
                              disabled={editSinister}
                              onChange={(e) => {
                                dispatch(
                                  saveUpdatedClaim(
                                    getRequestData(
                                      {
                                        foundvehiclereportsentby: e.target.value,
                                      },
                                      claim
                                    )
                                  )
                                );
                              }}
                            />
                          </Form.Item>
                        ) : null}
                      </>
                    ) : null}
                  </Row>
                </Panel>
                <Panel style={{ width: '100%' }} header="Gestión general" key="3">
                  <Row style={{ width: '100%', marginLeft: '25px' }}>
                    <Form.Item style={{ width: '40%' }} label="¿Crear caso legal?" name="createLegalCase" labelCol={{ span: 24 }}>
                      <Radio.Group disabled={editSinister}>
                        <Radio style={{ paddingRight: '38px' }} value={true}>
                          Si
                        </Radio>
                        <Radio value={false}>No</Radio>
                      </Radio.Group>
                    </Form.Item>
                    <Form.Item name="sinisterCategorySeven" style={{ width: '40%' }} label="Categoría del siniestro" labelCol={{ span: 24 }}>
                      <Select disabled={editSinister} placeholder="Seleccionar" style={{ width: '90%' }}>
                        {categories?.map((item) => {
                          return <Select.Option value={item}>{item}</Select.Option>;
                        })}
                      </Select>
                    </Form.Item>
                    <Form.Item style={{ width: '40%' }} name="firstPreventiveEmail" label="Correo preventivo 1" labelCol={{ span: 24 }}>
                      <Row style={{ cursor: 'pointer' }} onClick={handleFirstPreventive} align="middle">
                        <Col>
                          {loadingPreventiveOne ? (
                            <Spin loading={loadingPreventiveOne} style={{ color: '#FF5F00', fontSize: '15px', marginRight: '6px' }} />
                          ) : (
                            <SendOutlined
                              style={{
                                fontSize: '16px',
                                color: '#FF5F00',
                                marginRight: '6px',
                              }}
                            />
                          )}
                        </Col>
                        <Col>
                          <Text style={{ fontWeight: '600', color: '#FF5F00' }}>Reenviar Correo</Text>
                        </Col>
                      </Row>
                    </Form.Item>
                    <Form.Item name="firstSentEmailDate" style={{ width: '40%' }} label="Fecha de envío correo 1" labelCol={{ span: 24 }}>
                      <Input disabled style={{ width: '90%' }} />
                    </Form.Item>
                    <Form.Item name="secondPreventiveEmail" style={{ width: '40%' }} label="Correo preventivo 2" labelCol={{ span: 24 }}>
                      <Row style={{ cursor: 'pointer' }} onClick={handleSecondPreventive} align="middle">
                        <Col>
                          {loadingPreventiveTwo ? (
                            <Spin loading={loadingPreventiveTwo} style={{ color: '#FF5F00', fontSize: '15px', marginRight: '6px' }} />
                          ) : (
                            <SendOutlined
                              style={{
                                fontSize: '16px',
                                color: '#FF5F00',
                                marginRight: '6px',
                              }}
                            />
                          )}
                        </Col>
                        <Col>
                          <Text style={{ fontWeight: '600', color: '#FF5F00' }}>Reenviar Correo</Text>
                        </Col>
                      </Row>
                    </Form.Item>
                    <Form.Item name="secondSentEmailDate" style={{ width: '40%' }} label="Fecha de envío correo 2" labelCol={{ span: 24 }}>
                      <Input disabled style={{ width: '90%' }} />
                    </Form.Item>
                    <Form.Item name="thirdPreventiveEmail" style={{ width: '40%' }} label="Correo de resolución" labelCol={{ span: 24 }}>
                      <Row style={{ cursor: 'pointer' }} onClick={handleThirdPreventive} align="middle">
                        <Col>
                          {loadingPreventiveThird ? (
                            <Spin loading={loadingPreventiveThird} style={{ color: '#FF5F00', fontSize: '15px', marginRight: '6px' }} />
                          ) : (
                            <SendOutlined
                              style={{
                                fontSize: '16px',
                                color: '#FF5F00',
                                marginRight: '6px',
                              }}
                            />
                          )}
                        </Col>
                        <Col>
                          <Text style={{ fontWeight: '600', color: '#FF5F00' }}>Reenviar Correo</Text>
                        </Col>
                      </Row>
                    </Form.Item>
                    <Form.Item name="thirdSentEmailDate" style={{ width: '40%' }} label="Fecha de envío de resolución" labelCol={{ span: 24 }}>
                      <Input disabled style={{ width: '90%' }} />
                    </Form.Item>

                    <Form.Item name="excepcionalGet" style={{ width: '40%' }} label="Acogido excepcional?" labelCol={{ span: 24 }}>
                      <Radio.Group disabled={editSinister} onChange={exceptionalGet}>
                        <Radio style={{ paddingRight: '38px' }} value={true}>
                          Si
                        </Radio>
                        <Radio value={false}>No</Radio>
                      </Radio.Group>
                    </Form.Item>
                    {exceptional ? (
                      <Form.Item
                        name="excepcionalGetOthers"
                        style={{ width: '36%' }}
                        label="Otros"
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
                        labelCol={{ span: 24 }}
                      >
                        <TextArea disabled={editSinister} placeholder="La cantidad máxima es de 500 caracteres" rows={4} />
                      </Form.Item>
                    ) : null}
                    <Form.Item name="racNumber" style={{ width: '36%', marginRight: '32px' }} label="N° reserva RAC" labelCol={{ span: 24 }}>
                      <Input disabled={editSinister} />
                    </Form.Item>
                    <Form.Item name="driverAuthorized" style={{ width: '40%' }} label="¿Conductor autorizado?" labelCol={{ span: 24 }}>
                      <Radio.Group disabled={editSinister}>
                        <Radio style={{ paddingRight: '38px' }} value={true}>
                          Si
                        </Radio>
                        <Radio value={false}>No</Radio>
                      </Radio.Group>
                    </Form.Item>
                    <Form.Item name="retire_rescue_vehicles" style={{ width: '40%' }} label="¿Retiro/Rescate vehículos?" labelCol={{ span: 24 }}>
                      <Radio.Group disabled={editSinister} onChange={handleRescueVehicle}>
                        <Radio style={{ paddingRight: '38px' }} value={true}>
                          Si
                        </Radio>
                        <Radio value={false}>No</Radio>
                      </Radio.Group>
                    </Form.Item>
                    {rescueVehicle ? (
                      <>
                        <Form.Item
                          name="rescueDate"
                          style={{ width: '36%', marginRight: '32px' }}
                          label="Fecha de retiro/rescate"
                          labelCol={{ span: 24 }}
                        >
                          <DatePicker
                            disabled={editSinister}
                            style={{ width: '90%' }}
                            format="DD-MM-YYYY"
                            onChange={(value) => {
                              dispatch(
                                saveUpdatedClaim(
                                  getRequestData(
                                    {
                                      rescueDate: value,
                                    },
                                    claim
                                  )
                                )
                              );
                            }}
                          />
                        </Form.Item>
                        <Form.Item name="rescueSite" style={{ width: '36%' }} label="Lugar de retiro/rescate" labelCol={{ span: 24 }}>
                          <Input disabled={editSinister} />
                        </Form.Item>
                      </>
                    ) : null}
                  </Row>
                </Panel>
              </Collapse>
              <Divider style={{ margin: '25px 0px 18px 0px' }} />
              <Row align={'middle'} style={{ cursor: 'pointer' }}>
                <Button
                  // onClick={() => form.submit()}
                  htmlType="submit"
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
              </Row>
            </Form.Item>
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

export default ManagementViewSeventhForm;
