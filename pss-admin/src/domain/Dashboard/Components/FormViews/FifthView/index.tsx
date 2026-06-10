import { CaretRightOutlined } from '@ant-design/icons';
import { Button, Col, Collapse, Divider, Form, Input, Modal, Radio, Row, Space, Typography, theme } from 'antd';
// import GoBack from "../../GoBack";
import { PlusCircleOutlined } from '@ant-design/icons';

import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { format, validate } from 'rut.js';
import CreateServiceOrderDrawer from '../../CreateServiceOrderDrawer';
import StepsComponent from '../../StepsComponent';
import VehicleInformation from '../../VehicleInformation';
// import { ThirdPartyInvolvedInformation } from "../../../../../store/slices/claim-analysis/interfaces/updateClaimSlice.interface";
import { isEmpty, trim } from 'lodash';
import { saveUpdatedClaim } from '../../../../../store/slices/claim-analysis/updateClaimSlice';
import FormInputPhone, { splitPhone } from '../../Inputs/Form_Input_Phone/form_input_phone';
const ManagementViewFifthForm = ({
  clean,
  loadingSelector,
  setShowForm,
  showForm,
  formData,
  showCreateServiceOrder,
  serviceOrderData,
  onIdentifierChange,
  identifier,
  onChange,
  handleOsChange,
  form,
  hadleOpenStatus,
  hasThirdPartyInfo,
  onThirdPartyChange,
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
  personOrVehicle,
  personOrVehicleInvolved,
}) => {
  const { Text } = Typography;
  const { Panel } = Collapse;
  const { TextArea } = Input;
  const { token } = theme.useToken();
  const dispatch = useDispatch();
  const thirdParty = useSelector((state: any) => state.updateClaim?.claim?.thirdPartyInvolved);
  const claim = useSelector((state: any) => state.updateClaim?.claim);
  const [element_form_vehicle] = Form.useForm();
  const [element_form_person] = Form.useForm();
  const [openModal, setOpenModal] = useState(false);
  const [newTypeDanosTerceros, setNewTypeDanosTerceros] = useState(undefined);
  const isEditable = formData?.claimStatus?.name !== 'INGRESADO' || formData?.claimStatus?.name !== 'EN PROCESO';

  const [thirdPartyInvolved, setThirdPartyInvolved] = useState(thirdParty);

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

  const onChangeFormVehicle = (changedValues, allValues) => {
    // console.log(changedValues, allValues, "CHANGED VALUES");
    let newThirdPartyInvolved = {
      ...thirdPartyInvolved,
      thirdPartyInvolvedInformation: thirdPartyInvolved?.thirdPartyInvolvedInformation?.map((thirdInfo) => {
        // console.log(
        //   thirdInfo.id,
        //   "THIRD INFO",
        //   changedValues[`thirdParty-${thirdInfo.id}-id`]
        // );
        if (thirdInfo.id === allValues[`thirdParty-${thirdInfo.id}-id`]) {
          return {
            ...thirdInfo,
            thirdPartyVehicleInformation: {
              damageDescription: allValues[`thirdParty-${thirdInfo.id}-damageDescription`],
              vehiclePlate: allValues[`thirdParty-${thirdInfo.id}-vehiclePlate`],
              identityNumber: allValues[`thirdParty-${thirdInfo.id}-identityNumber`],
              thirdPartyFullName: allValues[`thirdParty-${thirdInfo.id}-thirdPartyFullName`],
              phoneNumber: allValues[`thirdParty-${thirdInfo.id}-phoneNumber`],
              email: allValues[`thirdParty-${thirdInfo.id}-email`],
              hasInsurance: allValues[`thirdParty-${thirdInfo.id}-hasInsurance`],
              alcoholTestConducted: allValues[`thirdParty-${thirdInfo.id}-alcoholTestConducted`],
            },
          };
        }
        return thirdInfo;
      }),
    };

    setThirdPartyInvolved(newThirdPartyInvolved);
  };

  const onChangeFormPerson = (changedValues, allValues) => {
    // console.log(changedValues, allValues, "CHANGED VALUES");
    let newThirdPartyInvolved = {
      ...thirdPartyInvolved,
      thirdPartyInvolvedInformation: thirdPartyInvolved?.thirdPartyInvolvedInformation?.map((thirdInfo) => {
        // console.log(
        //   thirdInfo.id,
        //   "THIRD INFO",
        //   changedValues[`thirdParty-${thirdInfo.id}-id`]
        // );
        if (thirdInfo.id === allValues[`thirdParty-${thirdInfo.id}-id`]) {
          return {
            ...thirdInfo,
            thirdPartyPersonOrPropertyInformation: {
              damageDescription: allValues[`thirdParty-${thirdInfo.id}-damageDescription`],
              damageDetail: allValues[`thirdParty-${thirdInfo.id}-damageDetail`],
              contactName: allValues[`thirdParty-${thirdInfo.id}-contactName`],
              phoneContact: allValues[`thirdParty-${thirdInfo.id}-phoneContact`],
              additionalNotes: allValues[`thirdParty-${thirdInfo.id}-additionalNotes`],
            },
          };
        }
        return thirdInfo;
      }),
    };

    setThirdPartyInvolved(newThirdPartyInvolved);
  };

  const showModal = () => {
    setOpenModal(true);
  };
  const handleModalOk = () => {
    addThirdPartyDamages();
    setOpenModal(false);
  };
  const handleModalCancel = () => {
    setOpenModal(false);
  };

  useEffect(() => {
    dispatch(
      saveUpdatedClaim({
        ...claim,
        thirdPartyInvolved,
      })
    );
  }, [thirdPartyInvolved]);

  useEffect(() => {
    setThirdPartyInvolved({
      ...thirdPartyInvolved,
      thirdPartyInformationAvailable: hasThirdPartyInfo,
    });
  }, [hasThirdPartyInfo]);

  const [errorMessage, setErrorMessage] = useState('');

  const handleDeviceIdCheck = (e) => {
    console.log(e, 'eeeeeeeeeeeeeeeeee');
    setValueSearchInput(e?.target?.value?.toUpperCase());

    if (e?.target?.value?.length === 0) {
      setErrorMessage('Por favor ingrese una patente.');
    } else if (e?.target?.value?.length < 5 || e?.target?.value?.length > 6) {
      setErrorMessage('Por favor ingrese una patente válida.');
    } else {
      setErrorMessage('');
    }
  };

  const addThirdPartyDamages = () => {
    const id = `${Date.now()}`;
    if (newTypeDanosTerceros === 'VEHICLE') {
      if (thirdPartyInvolved?.thirdPartyInvolvedInformation?.length > 0) {
        const thirdPartyInvolvedInformation = {
          id,
          damageType: 'VEHICLE',
          thirdPartyInvolvedId: thirdPartyInvolved.thirdPartyInvolvedInformation[0].thirdPartyInvolvedId,
          thirdPartyVehicleInformationId: id,
          thirdPartyVehicleInformation: {
            id: '',
            damageDescription: '',
            vehiclePlate: '',
            identityNumber: '',
            thirdPartyFullName: '',
            phoneNumber: '',
            email: '',
            hasInsurance: true,
            alcoholTestConducted: false,
          },
        };
        setThirdPartyInvolved({
          ...thirdPartyInvolved,
          thirdPartyInvolvedInformation: [...thirdPartyInvolved.thirdPartyInvolvedInformation, thirdPartyInvolvedInformation],
        });
      } else {
        const thirdPartyInvolvedInformation = [
          {
            id,
            damageType: 'VEHICLE',
            thirdPartyInvolvedId: id,
            thirdPartyVehicleInformationId: id,
            thirdPartyVehicleInformation: {
              id: '',
              damageDescription: '',
              vehiclePlate: '',
              identityNumber: '',
              thirdPartyFullName: '',
              phoneNumber: '',
              email: '',
              hasInsurance: true,
              alcoholTestConducted: false,
            },
          },
        ];
        setThirdPartyInvolved({
          ...thirdPartyInvolved,
          thirdPartyInvolvedInformation,
        });
      }
    } else if (newTypeDanosTerceros === 'PERSON_OR_PROPERTY') {
      if (thirdPartyInvolved?.thirdPartyInvolvedInformation?.length > 0) {
        const thirdPartyInvolvedInformation = {
          id,
          damageType: 'PERSON_OR_PROPERTY',
          thirdPartyInvolvedId: thirdPartyInvolved.thirdPartyInvolvedInformation[0].thirdPartyInvolvedId,
          thirdPartyVehicleInformationId: id,
          thirdPartyPersonOrPropertyInformation: {
            id: '',
            damageDescription: '',
            damageDetail: '',
            contactName: '',
            phoneContact: '',
            additionalNotes: '',
          },
        };
        setThirdPartyInvolved({
          ...thirdPartyInvolved,
          thirdPartyInvolvedInformation: [...thirdPartyInvolved.thirdPartyInvolvedInformation, thirdPartyInvolvedInformation],
        });
      } else {
        const thirdPartyInvolvedInformation = [
          {
            id,
            damageType: 'PERSON_OR_PROPERTY',
            thirdPartyInvolvedId: id,
            thirdPartyVehicleInformationId: id,
            thirdPartyPersonOrPropertyInformation: {
              id: '',
              damageDescription: '',
              damageDetail: '',
              contactName: '',
              phoneContact: '',
              additionalNotes: '',
            },
          },
        ];
        setThirdPartyInvolved({
          ...thirdPartyInvolved,
          thirdPartyInvolvedInformation,
        });
      }
    }

    setNewTypeDanosTerceros(undefined);
  };

  // const addCustomPERSON_OR_PROPERTY_Item = (id: string, value: string) => {
  //   let confirmChange = window.confirm(
  //     "Si cambia de opción, se prodrían  perder los cambios ingresados en este formulario."
  //   );
  //   let target;

  //   if (confirmChange) {
  //     const items = thirdPartyInvolved?.thirdPartyInvolvedInformation.map(
  //       (item) => {
  //         if (item.id === id) {
  //           if (item?.damageType !== value && value === "PERSON_OR_PROPERTY") {
  //             target = {
  //               id: item.id,
  //               damageType: "PERSON_OR_PROPERTY",
  //               thirdPartyInvolvedId: "",
  //               thirdPartyPersonOrPropertyInformationId: "",
  //               thirdPartyPersonOrPropertyInformation: {
  //                 id: "",
  //                 damageDescription: "",
  //                 damageDetail: "",
  //                 contactName: "",
  //                 phoneContact: "",
  //                 additionalNotes: "",
  //               },
  //             };
  //           } else if (item?.damageType !== value && value === "VEHICLE") {
  //             target = {
  //               id: item.id,
  //               damageType: "VEHICLE",
  //               thirdPartyInvolvedId: id,
  //               thirdPartyVehicleInformationId: id,
  //               thirdPartyVehicleInformation: {
  //                 id: "",
  //                 damageDescription: "",
  //                 vehiclePlate: "",
  //                 identityNumber: "",
  //                 thirdPartyFullName: "",
  //                 phoneNumber: "",
  //                 email: "",
  //                 hasInsurance: true,
  //                 alcoholTestConducted: false,
  //               },
  //             };
  //           }

  //           return target;
  //         }
  //         return item;
  //       }
  //     );

  //     setThirdPartyInvolved({
  //       ...thirdPartyInvolved,
  //       thirdPartyInvolvedInformation: items,
  //     });
  //   }

  //   return null;
  // };

  const [valueSearchInput, setValueSearchInput] = useState('');

  return (
    <>
      <Modal
        open={openModal}
        title="Eliga el tipo de información del tercero involucrado."
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            <OkBtn />
          </>
        )}
      >
        <p style={{ padding: '16px 0px 16px 0px' }}>
          <Radio.Group disabled={editSinister} onChange={(e) => setNewTypeDanosTerceros(e.target.value)} value={newTypeDanosTerceros}>
            <Space direction="vertical">
              <Radio value="VEHICLE">Daño vehículo de tercero</Radio>
              <Radio value="PERSON_OR_PROPERTY">Otros bienes y/o servicios</Radio>
            </Space>
          </Radio.Group>
        </p>
      </Modal>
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
              <Text style={{ fontWeight: '600' }}>5. Daños a terceros</Text>
            </Col>

            <Row style={{ marginTop: '16px' }}>
              <Form.Item name="propertyInvolved" style={{ width: '33%' }} label="¿Autos y/o otros bienes involucrados?">
                <Radio.Group disabled={editSinister} onChange={personOrVehicleInvolved}>
                  <Radio style={{ paddingRight: '38px' }} value={true}>
                    Si
                  </Radio>
                  <Radio value={false}>No</Radio>
                </Radio.Group>
              </Form.Item>
              {personOrVehicle ? (
                <>
                  <Form.Item name="peopleInjured" style={{ width: '33%' }} label="¿Terceros con lesiones corporales?">
                    <Radio.Group disabled={editSinister}>
                      <Radio style={{ paddingRight: '38px' }} value={true}>
                        Si
                      </Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>
                  <Form.Item name="thirdPartyInformationAvailable" style={{ width: '33%' }} label="¿Tiene información del terceros?">
                    <Radio.Group disabled={editSinister} onChange={onThirdPartyChange} value={hasThirdPartyInfo}>
                      <Radio style={{ paddingRight: '38px' }} value={true}>
                        Si
                      </Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>
                </>
              ) : null}
              {personOrVehicle ? <Divider style={{ margin: '2px 0px 8px 0px' }} /> : null}
            </Row>
            {personOrVehicle && hasThirdPartyInfo ? (
              <>
                <Col>
                  <Text style={{ fontWeight: '600' }}>Agregar información del tercero involucrado</Text>
                </Col>
                <Col style={{ marginTop: '6px' }}>
                  <Text>Los campos marcados con el asterisco (*) son obligatorios.</Text>
                </Col>
                <Form.Item name="thirdParty" style={{ width: '95%' }} label="¿Tiene información del terceros?">
                  {' '}
                </Form.Item>
              </>
            ) : null}

            {hasThirdPartyInfo && personOrVehicle ? (
              <Space
                direction="vertical"
                style={{
                  width: '100%',
                }}
              >
                {thirdPartyInvolved?.thirdPartyInvolvedInformation?.map((thirdInfo, index) => {
                  // console.log(thirdInfo, "THIRDSDASDA");
                  if (thirdInfo?.damageType === 'VEHICLE') {
                    element_form_vehicle.setFieldsValue({
                      [`thirdParty-${thirdInfo.id}-id`]: thirdInfo.id,

                      [`thirdParty-${thirdInfo.id}-damageDescription`]: thirdInfo?.thirdPartyVehicleInformation?.damageDescription,
                      [`thirdParty-${thirdInfo.id}-vehiclePlate`]: thirdInfo?.thirdPartyVehicleInformation?.vehiclePlate,
                      [`thirdParty-${thirdInfo.id}-identityNumber`]: thirdInfo?.thirdPartyVehicleInformation?.identityNumber,
                      [`thirdParty-${thirdInfo.id}-thirdPartyFullName`]: thirdInfo?.thirdPartyVehicleInformation?.thirdPartyFullName,
                      [`thirdParty-${thirdInfo.id}-phoneNumber`]: splitPhone(thirdInfo?.thirdPartyVehicleInformation?.phoneNumber),
                      [`thirdParty-${thirdInfo.id}-email`]: thirdInfo?.thirdPartyVehicleInformation?.email,
                      [`thirdParty-${thirdInfo.id}-hasInsurance`]: thirdInfo?.thirdPartyVehicleInformation?.hasInsurance,
                      [`thirdParty-${thirdInfo.id}-alcoholTestConducted`]: thirdInfo?.thirdPartyVehicleInformation?.alcoholTestConducted,
                    });
                  } else if (thirdInfo?.damageType === 'PERSON_OR_PROPERTY') {
                    element_form_person.setFieldsValue({
                      [`thirdParty-${thirdInfo.id}-id`]: thirdInfo.id,
                      [`thirdParty-${thirdInfo.id}-damageDetail`]: thirdInfo?.thirdPartyPersonOrPropertyInformation?.damageDetail,
                      [`thirdParty-${thirdInfo.id}-damageDescription`]: thirdInfo?.thirdPartyPersonOrPropertyInformation?.damageDescription,
                      [`thirdParty-${thirdInfo.id}-contactName`]: thirdInfo?.thirdPartyPersonOrPropertyInformation?.contactName,
                      [`thirdParty-${thirdInfo.id}-phoneContact`]: splitPhone(thirdInfo?.thirdPartyPersonOrPropertyInformation?.phoneContact),
                      [`thirdParty-${thirdInfo.id}-additionalNotes`]: thirdInfo?.thirdPartyPersonOrPropertyInformation?.additionalNotes,
                    });
                  }
                  return (
                    <Collapse
                      bordered={false}
                      expandIconPosition="right"
                      collapsible="icon"
                      expandIcon={({ isActive }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
                      // onChange={onChange}>
                      style={{
                        background: token.colorBgContainer,
                        border: `1px solid #d9d9d9`,
                        width: '100%',
                      }}
                    >
                      <Panel
                        header={
                          <Row>
                            <Radio.Group
                              disabled={editSinister}
                              value={thirdInfo?.damageType}
                              // onChange={(e) =>
                              //   addCustomPERSON_OR_PROPERTY_Item(
                              //     thirdInfo.id,
                              //     e.target.value
                              //   )
                              // }
                            >
                              <Radio value="VEHICLE" style={{ paddingRight: '38px' }}>
                                Daño vehículo de tercero
                              </Radio>
                              <Radio value="PERSON_OR_PROPERTY">Otros bienes y/o personas</Radio>
                            </Radio.Group>
                          </Row>
                        }
                        key={thirdInfo.id}
                      >
                        {thirdInfo?.damageType === 'VEHICLE' && thirdInfo.thirdPartyVehicleInformation !== null ? (
                          <Form
                            form={element_form_vehicle}
                            name={`thirdParty-${thirdInfo.id}`}
                            key={thirdInfo.id}
                            colon={false}
                            style={{
                              width: '100%',
                            }}
                            onValuesChange={onChangeFormVehicle}
                            autoComplete="off"
                          >
                            <Row>
                              <Col>
                                <Form.Item name={`thirdParty-${thirdInfo.id}-id`} hidden>
                                  <Input disabled={editSinister} type="hidden" />
                                </Form.Item>
                              </Col>
                            </Row>
                            <Row>
                              <Col lg={24}>
                                <Form.Item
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
                                  style={{ marginTop: '16px' }}
                                  labelCol={{
                                    span: 24,
                                  }}
                                  label="Detalle del daño *"
                                  name={`thirdParty-${thirdInfo.id}-damageDescription`}
                                >
                                  <TextArea disabled={editSinister} rows={4} />
                                </Form.Item>
                              </Col>
                            </Row>
                            <Row>
                              <Row style={{ flexDirection: 'column', width: '31%' }}>
                                <Col>
                                  <Form.Item
                                    style={{
                                      marginTop: '16px',
                                      width: '100%',
                                      marginBottom: '5px',
                                    }}
                                    rules={[
                                      // {
                                      //   max: 6,
                                      //   message:
                                      //     "Debe tener máximo 6 caracteres",
                                      // },
                                      {
                                        pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                                        message: 'No puede incluir caracteres especiales.',
                                      },
                                    ]}
                                    labelCol={{
                                      span: 24,
                                    }}
                                    label="Patente del tercero"
                                    name={`thirdParty-${thirdInfo.id}-vehiclePlate`}
                                  >
                                    <Input
                                      disabled={editSinister}
                                      onChange={(e) => {
                                        handleDeviceIdCheck(e);
                                      }}
                                      style={{
                                        textTransform: 'uppercase',
                                      }}
                                      value={valueSearchInput}
                                      placeholder="Ej: RFBH58"
                                    />
                                  </Form.Item>
                                </Col>

                                <Col>
                                  {errorMessage && (
                                    <div
                                      style={{
                                        maxHeight: '15px',
                                        color: 'red',
                                      }}
                                    >
                                      {errorMessage}
                                    </div>
                                  )}
                                </Col>
                              </Row>

                              <Form.Item
                                style={{
                                  marginTop: '16px',
                                  width: '31%',
                                  marginRight: '18px',
                                  marginLeft: '18px',
                                }}
                                labelCol={{
                                  span: 24,
                                }}
                                rules={[
                                  {
                                    validator: (_, value) => {
                                      if (value) {
                                        if (validate(value)) {
                                          return Promise.resolve();
                                        } else {
                                          return Promise.reject('El rut ingresado es inválido.');
                                        }
                                      }
                                    },
                                  },
                                  {
                                    max: 15,
                                    message: 'Debe tener máximo 15 caracteres',
                                  },
                                ]}
                                normalize={(value) => format(value)}
                                label="Rut del tercero"
                                name={`thirdParty-${thirdInfo.id}-identityNumber`}
                              >
                                <Input disabled={editSinister} />
                              </Form.Item>
                              <Form.Item
                                style={{
                                  marginTop: '16px',
                                  width: '31%',
                                  marginRight: '15px',
                                }}
                                labelCol={{
                                  span: 24,
                                }}
                                rules={[
                                  {
                                    pattern: /^[A-Za-z\s.'Ññ]+$/,
                                    message: 'El nombre del tercero solo debe incluir letras.',
                                  },
                                  {
                                    max: 50,
                                    message: 'Debe tener máximo 50 caracteres',
                                  },
                                ]}
                                label="Nombre completo del tercero"
                                name={`thirdParty-${thirdInfo.id}-thirdPartyFullName`}
                              >
                                <Input disabled={editSinister} />
                              </Form.Item>
                            </Row>
                            <Row>
                              <FormInputPhone
                                style={{
                                  marginTop: '16px',
                                  width: '31%',
                                  marginRight: '18px',
                                }}
                                name={`thirdParty-${thirdInfo.id}-phoneNumber`}
                                label="Teléfono del tercero"
                                required={false}
                                prevalue={
                                  formData?.thirdPartyInvolved?.thirdPartyInvolvedInformation[index]?.thirdPartyVehicleInformation?.phoneNumber
                                }
                              />
                              <Form.Item
                                style={{
                                  marginTop: '16px',
                                  width: '31%',
                                  marginRight: '18px',
                                }}
                                labelCol={{
                                  span: 24,
                                }}
                                rules={[
                                  {
                                    type: 'email',
                                    message: 'No es un email valido!',
                                  },
                                  {
                                    max: 64,
                                    message: 'Solo maximo 64 caracteres',
                                  },
                                ]}
                                label="Correo electrónico del tercero"
                                name={`thirdParty-${thirdInfo.id}-email`}
                              >
                                <Input disabled={editSinister} />
                              </Form.Item>
                              <Form.Item
                                style={{
                                  marginTop: '16px',
                                  width: '31%',
                                  marginRight: '15px',
                                }}
                                labelCol={{
                                  span: 24,
                                }}
                                label="¿Tiene seguro el tercero?"
                                name={`thirdParty-${thirdInfo.id}-hasInsurance`}
                              >
                                <Radio.Group
                                  disabled={editSinister}
                                  // defaultValue={
                                  //   thirdInfo?.thirdPartyVehicleInformation
                                  //     ?.hasInsurance
                                  // }
                                >
                                  <Radio style={{ paddingRight: '38px' }} value={true}>
                                    Si
                                  </Radio>
                                  <Radio value={false}>No</Radio>
                                  {/* <Radio value="no info">
                                          Sin informacion
                                        </Radio> */}
                                </Radio.Group>
                              </Form.Item>
                            </Row>
                            <Form.Item
                              style={{
                                marginTop: '16px',
                                width: '31%',
                                marginRight: '15px',
                              }}
                              labelCol={{
                                span: 24,
                              }}
                              label="¿Alcoholemia del tercero?"
                              name={`thirdParty-${thirdInfo.id}-alcoholTestConducted`}
                            >
                              <Radio.Group
                                disabled={editSinister}
                                // defaultValue={
                                //   thirdInfo?.thirdPartyVehicleInformation
                                //     ?.alcoholTestConducted
                                // }
                              >
                                <Radio style={{ paddingRight: '38px' }} value={true}>
                                  Si
                                </Radio>
                                <Radio value={false}>No</Radio>
                              </Radio.Group>
                            </Form.Item>
                          </Form>
                        ) : null}

                        {thirdInfo?.damageType === 'PERSON_OR_PROPERTY' && thirdInfo.thirdPartyPersonOrPropertyInformation !== null ? (
                          <Form
                            form={element_form_person}
                            name={`thirdParty-${thirdInfo.id}`}
                            key={thirdInfo.id}
                            colon={false}
                            style={{
                              width: '100%',
                            }}
                            onValuesChange={onChangeFormPerson}
                            autoComplete="off"
                          >
                            <Row>
                              <Col>
                                <Form.Item name={`thirdParty-${thirdInfo.id}-id`} hidden>
                                  <Input disabled={editSinister} type="hidden" />
                                </Form.Item>
                              </Col>
                            </Row>

                            <Form.Item
                              style={{ marginTop: '16px' }}
                              labelCol={{
                                span: 24,
                              }}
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
                              label="Detalle del daño *"
                              name={`thirdParty-${thirdInfo.id}-damageDescription`}
                            >
                              <TextArea disabled={editSinister} rows={4} />
                            </Form.Item>
                            <Form.Item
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
                              style={{ marginTop: '16px' }}
                              labelCol={{
                                span: 24,
                              }}
                              label="Tipo de bien y/o lesión física *"
                              name={`thirdParty-${thirdInfo.id}-damageDetail`}
                            >
                              <TextArea disabled={editSinister} rows={4} />
                            </Form.Item>
                            <Row>
                              <Form.Item
                                style={{
                                  marginTop: '16px',
                                  width: '31%',
                                  marginRight: '18px',
                                }}
                                labelCol={{
                                  span: 24,
                                }}
                                label="Nombre de contacto"
                                rules={[
                                  {
                                    pattern: /^[A-Za-z\s.'Ññ]+$/,
                                    message: 'El del contacto solo debe incluir letras.',
                                  },
                                  {
                                    max: 50,
                                    message: 'Debe tener máximo 50 caracteres',
                                  },
                                ]}
                                name={`thirdParty-${thirdInfo.id}-contactName`}
                              >
                                <Input disabled={editSinister} />
                              </Form.Item>
                              <FormInputPhone
                                style={{
                                  marginTop: '16px',
                                  width: '31%',
                                  marginRight: '18px',
                                }}
                                name={`thirdParty-${thirdInfo.id}-phoneContact`}
                                label="Teléfono de contacto"
                                required={false}
                                prevalue={
                                  formData?.thirdPartyInvolved?.thirdPartyInvolvedInformation[index]?.thirdPartyPersonOrPropertyInformation
                                    ?.phoneContact
                                }
                              />
                              <Form.Item
                                style={{
                                  marginTop: '16px',
                                  width: '31%',
                                  marginRight: '15px',
                                }}
                                labelCol={{
                                  span: 24,
                                }}
                                rules={[
                                  {
                                    max: 120,
                                    message: 'Debe tener máximo 120 caracteres',
                                  },
                                  {
                                    pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                                    message: 'No puede incluir caracteres especiales.',
                                  },
                                ]}
                                label="Otro dato"
                                name={`thirdParty-${thirdInfo.id}-additionalNotes`}
                              >
                                <Input disabled={editSinister} />
                              </Form.Item>
                            </Row>
                          </Form>
                        ) : null}
                      </Panel>
                    </Collapse>
                  );
                })}
              </Space>
            ) : null}
            {hasThirdPartyInfo ? <Divider style={{ margin: '25px 0px 18px 0px' }} /> : null}
            {hasThirdPartyInfo && personOrVehicle && (
              <Row align={'middle'} style={{ cursor: 'pointer' }} onClick={() => showModal()}>
                <span>
                  <PlusCircleOutlined style={{ color: '#FF5F00', fontSize: '16px' }} />
                </span>

                <span
                  style={{
                    border: '0',
                    color: '#FF5F00',
                    fontWeight: '700',
                    width: '225px',
                    marginLeft: '8px',
                  }}
                >
                  Agregar otro tercero
                </span>
              </Row>
            )}
            <Button
              disabled={editSinister}
              onClick={() => form.submit()}
              // htmlType="submit"
              style={{
                backgroundColor: '#FF5F00',
                border: '0',
                fontWeight: '700',
                width: '225px',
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
        clean={clean}
      />
    </>
  );
};

export default ManagementViewFifthForm;
