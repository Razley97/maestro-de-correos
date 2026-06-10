import { useEffect, useMemo, useState } from 'react';
import './../../../index.css';

import { CheckCircleFilled, CloseOutlined, ExclamationCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Col, DatePicker, Divider, Form, Input, Modal, Radio, RadioChangeEvent, Row, Select, Spin, Typography, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { isEmpty, trim } from 'lodash';
import moment from 'moment';
import 'react-multi-email/dist/style.css';
import { useDispatch, useSelector } from 'react-redux';
import { format } from 'rut.js';
import Notifications from '../../../../../components/Notifications';
import {
  createAdminClaim,
  createServiceOrderByDeviceId,
  getCustomerByDeviceId,
  getServiceOrderById,
  getVehicleInfo,
} from '../../../../../requests/claims';
import { updateClaim } from '../../../../../store/slices/claim-analysis/createClaimSlice';
import CreateServiceOrderDrawer from '../../CreateServiceOrderDrawer';

const CreateSinister = ({
  setClean,
  clean,
  analysts,
  showCreateServiceOrder,
  openCreate,
  guarantee,
  handleGuarantee,
  handleLoseType,
  setLoseType,
  loseType,
  onGpsChange,
  gps,
  onChangeDescription,
  setDescriptionName,
  coverages,
  lossLocations,
  gpsStatus,
  categories,
  setShowForm,
  vehicleData,
  setVehicleData,
  selectedServiceOrder,
  setSelectedServiceOrder,
  claimTypes,
  sinisterSeverities,
  descriptionName,
  loading,
  setLoading,
  setOpenCreate,
  setWarrantyClaim,
  warrantyClaim,
  loadingButton,
}) => {
  //REDUX
  const claim = useSelector((state) => state);
  const dispatch = useDispatch();

  const [form] = useForm();

  const { Text } = Typography;
  const { Search } = Input;

  const [showCreateForm, setShowCreateForm] = useState('firstStep');
  const [hasJudge, setHasJudge] = useState(false);
  const [servicesOrderByDeviceId, setServicesOrderByDeviceId] = useState([]);
  const [formDisabled, setFormDisabled] = useState(true);
  const [gestionPT, setGestionPT] = useState(false);
  const [ubicationTL, setUbicationTL] = useState(null);
  const [createServiceOrder, setCreateServiceOrder] = useState(true);
  const [serviceOrderData, setServiceOrderData] = useState({});
  const [showPlateError, setShowPlateError] = useState(false);
  const [osModalOpen, setOsModalOpen] = useState(false);
  const [disableCreate, setDisableCreate] = useState(true);
  const [loadCreate, setLoadCreate] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const [claimShortId, setClaimShortId] = useState();
  const [selectedOsId, setSelectedOsId] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [noOsToShow, setNoOsToShow] = useState(false);
  const [customerRut, setCustomerRut] = useState();
  const userData = useSelector((state: any) => state?.userData?.user);

  const changeGestionPT = (e: RadioChangeEvent) => {
    console.log(e);
    setGestionPT(e.target.value);
  };

  const onJudgeChange = (e: RadioChangeEvent) => {
    setHasJudge(e.target.value);
  };

  const handleDescriptionOnCreate = (value: string) => {
    setDescriptionName(value);
    form.setFieldsValue({ createCoverage: null });
  };

  const handleLossTypeOnCreate = (value: string) => {
    setLoseType(value);
    form.setFieldsValue({
      createDescriptionPt: null,
      createCoverage: null,
      createLocationPt: null,
    });
  };

  useEffect(() => {
    if (vehicleData?.deviceId !== null && vehicleData?.deviceId !== undefined) setCreateServiceOrder(true);
    else setCreateServiceOrder(false);
  }, [vehicleData]);

  useEffect(() => {
    console.log(createServiceOrder);
  }, [createServiceOrder]);

  console.log(selectedServiceOrder, 'selectedServiceOrderselectedServiceOrderselectedServiceOrder');

  const handleCreateOS = async ({ comments = '' }) => {
    setClean(false);
    setLoading(true);
    if (warrantyClaim) {
      const serviceOrderObj = {
        deviceId: vehicleData.deviceId,
        warrantyClaim: warrantyClaim,
        customerIdentityNumber: customerRut,
        comments,
        userPersonalNumber: userData?.rut,
      };

      const createAndCheckStatus = async () => {
        console.log('entrando en checkstatus');
        try {
          const response = await createServiceOrderByDeviceId(serviceOrderObj);
          if (response?.data) setNoOsToShow(false);
          if (response?.data?.status === 400) {
            Notifications.success(
              '',
              `ERROR: Se ha creado la Orden de Servicio 'OS-123456', pero no se ha modificado el campo comentarios 'comment'.`
            );
          }
          if (response?.data?.status === 100) {
            setTimeout(createAndCheckStatus, 3000); // Retry after 5 seconds
          } else if (response?.data?.status === 201) {
            try {
              const { data } = await getServiceOrderById(serviceOrderObj.deviceId);
              setServicesOrderByDeviceId(data);
              setLoading(false);
              setClean(true);
              handleCancel();
            } catch (error) {
              setLoading(false);
              if (error?.status === 504) {
                Notifications.error(
                  '',
                  'El tiempo de respuesta excede el máximo de espera, si el incidente continua por favor comunicarse con el equipo de soporte Gama'
                );
              }

              console.error(error);
            }

            Notifications.success('', response?.data?.message);
          }
        } catch (error) {
          if (error?.status === 406) {
            Notifications.error('', error?.data?.message ?? '');
          }

          if (error?.status === 401) {
            Notifications.error('Error al crear', `No tienes los permisos necesarios para realizar esa acción.`);
          }

          if (error?.status === 500) {
            Notifications.error('ERROR', `NO SE CREÓ la Orden de Servicio. Revisar información.`);
          }

          if (error?.status === 400) {
            Notifications.error('ERROR:', 'NO SE CREÓ la Orden de Servicio. Revisar información.');
          }

          if (error.status === 429) {
            Notifications.error('', `Ha alcanzado el limite de peticiones por favor espere un momento y vuelva a intentarlo.`);
          }

          if (error?.status === 504) {
            Notifications.error(
              '',
              'El tiempo de respuesta excede el máximo de espera, si el incidente continua por favor comunicarse con el equipo de soporte Gama'
            );
          }

          setLoading(false);
          console.error(error);

          console.error(error);
        }
      };

      createAndCheckStatus();
    }
  };

  const handleSearch = async (value = 'RYHY41') => {
    if (value.length !== 6 && value.length !== 5) {
      setShowPlateError(true);
      return;
    }

    try {
      setLoading(true);
      const { data } = await getVehicleInfo(value);
      const response = await getCustomerByDeviceId(value);

      setCustomerRut(response?.data?.customerIdentityNumber);
      if (data?.mensaje_error) {
        setShowPlateError(true);
        setLoading(false);

        return;
      }
      setVehicleData(data);
      form.setFieldsValue({ osDeviceId: value });
      const servicesOrders = await getServiceOrderById(value);
      if (servicesOrderByDeviceId.length > 0) setNoOsToShow(false);
      setServicesOrderByDeviceId(servicesOrders.data);
      if (servicesOrders?.data?.statusCode === 404) {
        setNoOsToShow(true);
      } else {
        setNoOsToShow(false);
      }
      // const serviceOrders = resultVehicleInfo;
      // setServicesOrderByDeviceId(serviceOrders);
      setLoading(false);
    } catch (error: any) {
      if (error?.status === 404) {
        setServicesOrderByDeviceId([]);
        setNoOsToShow(true);
      } else {
        setNoOsToShow(false);
      }
      setLoading(false);
      if (error.status === 504)
        messageApi.open({
          type: 'error',
          content: 'El tiempo de respuesta excede el máximo de espera, si el incidente continua por favor comunicarse con el equipo de soporte Gama',
          duration: 5,
        });
    }
  };

  useEffect(() => {
    form
      .validateFields({ recursive: true })
      .then(() => {
        setFormDisabled(false);
      })
      .catch((err) => {
        if (err?.errorFields?.length) {
          setFormDisabled(!err.errorFields.length);
        }
      });
  }, [form, form.getFieldsValue()]);

  useEffect(() => {
    const values = form.getFieldsValue();
    const sinisterType = claimTypes?.find((type) => type.id === values?.createSinisterType);

    const updatedClaim = {
      analystId: values?.analist,
      claimTypeId: values.createSinisterType,
      vehicle: {
        deviceId: values?.deviceId,
        year: vehicleData?.year,
        model: vehicleData?.model,
        brand: vehicleData?.brand,
      },
      policeReport: {
        hasACourtDate: values?.juryCitation,
        judicialCourt: {
          citationDate: values?.juryCitation ? null : values?.juryDate?.format('DD-MM-YYYY').toString(),
        },
      },
      serviceOrder: {
        osId: selectedServiceOrder?.osId,
        osGroup: values?.createOsGroup,
        claimWarranty: values?.createWarrantyClaim && values?.createWarrantyClaim !== '' ? values?.createWarrantyClaim : null,
        customerRut: values?.customerIdentityNumber?.replace(/\./g, ''),
        customerName: values?.customerName,
        policyNumber: values?.policyNumber,
        prime: values?.prime,
        deductible: selectedServiceOrder?.deductible,
        contractSupervisor: values?.contractSupervisor,
        contractSupervisorEmail: vehicleData?.contractSupervisorEmail,
        insuranceCompanyClaimId: values?.sinisterCare,
        workshopEntryDate: null,
        workshopDepartureDate: null,
        daysInWorkshop: 0,
        claimCost: 0,
        damageDetails: selectedServiceOrder?.damageDetails,
      },
      totalLossAnalysis: {
        lossType: loseType,
        lossDescription: descriptionName ?? 'Robo',
        coverage: values?.createCoverage,
        lossDeclaredDate: values?.createDecretatedDate ? moment(values?.createDecretatedDate.$d).format('YYYY-MM-DD') : null,
        lossLocation: ubicationTL,
        reportedTheft: false,
        hasGps: values?.createHasGps,
        gpsCompany: values?.createGpsCompany,
        gpsStatus: values?.createGpsStatus,
        lossManage: gestionPT,
        hasKeys: false,
        dateKeysReceived: null,
        receptorKeysName: null,
        foundVehicle: false,
        foundVehicleDate: null,
        foundVehicleReport: false,
        foundVehicleReportSentBy: null,
      },
      generalManagement: {
        createLegalCase: false,
        claimCategory: values?.sinisterCategory,
        isReceivedExceptionally: null,
        receivedExceptionallyNote: null,
        racReservationNumber: values.RacNumber,
        authorizedDriver: null,
        rescuedVehicle: null,
        rescuedVehicleDate: null,
        rescuedVehicleLocation: null,
      },
    };

    dispatch(
      updateClaim({
        ...updatedClaim,
      })
    );
  }, [
    claimTypes,
    descriptionName,
    dispatch,
    form,
    loseType,
    selectedServiceOrder?.deductible,
    selectedServiceOrder?.osId,
    showCreateForm,
    vehicleData?.brand,
    vehicleData?.model,
    vehicleData?.year,
    gestionPT,
    ubicationTL,
    vehicleData,
  ]);

  const createSinister = async () => {
    setLoadingCreate(true);
    setDisableCreate(true);
    setLoadCreate(true);
    try {
      const response = await createAdminClaim(claim.createClaim.claim);
      setClaimShortId(response?.data.shortId);
      showModal();
    } catch (error) {
      messageApi.open({
        type: 'error',
        content: 'Ha ocurrido un error al procesar tu solicitud, si el incidente continua por favor comunicarse con el equipo de soporte Gama',
        duration: 5,
      });
    } finally {
      setLoadingCreate(false);
      setDisableCreate(false);
      setLoadCreate(false);
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleCancelModal = () => {
    setIsModalOpen(false);
    window.location.replace('/');
  };

  const onSelectOs = (value) => {
    const serviceOrder = servicesOrderByDeviceId.find((item) => item.osId === value) || {
      osId: value,
      prime: 0,
      deductible: 0,
      policyNumber: '',
      osGroup: '',
    };

    if (serviceOrder) {
      setSelectedServiceOrder(serviceOrder);
      form.setFieldsValue({
        prime: serviceOrder.prime,
        deductible: serviceOrder.deductible,
        policyNumber: serviceOrder.policyNumber,
        osGroup: serviceOrder.osGroup,
      });
    }
    setOsModalOpen(true);
  };

  useEffect(() => {
    form.setFieldsValue({
      deviceId: vehicleData?.deviceId,
      brand: vehicleData?.brand,
      year: vehicleData?.year,
      model: vehicleData?.model,
      contractSupervisor: vehicleData?.contractSupervisor,
      customerIdentityNumber: vehicleData?.customerIdentityNumber,
      customerName: vehicleData?.customerName,
    });
  }, [vehicleData, loading]);

  function handleUbicationTL(value: any): void {
    setUbicationTL(value);
  }

  const handleCancel = () => {
    setWarrantyClaim(null);
    form.setFieldValue('others', null);
    form.setFieldValue('guarantee', null);
    setOpenCreate(false);
  };

  const handleOsModalOk = () => {
    form.setFieldsValue({
      createOsGroup: selectedServiceOrder.osGroup,
      createWarrantyClaim: selectedServiceOrder.claimWarranty,
      customerName: selectedServiceOrder.customerName,
      contractSupervisor: selectedServiceOrder.contractSupervisor,
      customerIdentityNumber: selectedServiceOrder.customerIdentityNumber,
    });
    setDisableCreate(false);
    setOsModalOpen(false);
  };

  const handleOsModalCancel = () => {
    setSelectedServiceOrder(null);
    form.setFieldsValue({
      prime: null,
      deductible: null,
      policyNumber: null,
    });

    form.setFieldValue('serviceOrder', null);

    setOsModalOpen(false);
  };

  const handleDeviceIdChange = () => {
    setShowPlateError(false);
    setNoOsToShow(false);
  };

  const modalTitle = useMemo(() => {
    if (!isEmpty(selectedServiceOrder)) {
      const damageDetails = trim(selectedServiceOrder?.damageDetails ?? '');

      const welcomeMessage = `¿Estás seguro de querer asignar la ${selectedServiceOrder?.osId} para la patente ${selectedServiceOrder?.deviceId}`;

      const clientMessage = selectedServiceOrder?.customerName ? `cliente ${selectedServiceOrder?.customerName}` : '';

      const damageMessage = !isEmpty(damageDetails) ? `detalle de daño: "${selectedServiceOrder?.damageDetails}"` : '';

      return `${welcomeMessage} ${damageMessage ? ',' : 'y'} ${
        clientMessage ? `${clientMessage}` : damageMessage
      } ${clientMessage ? (damageMessage ? 'y' : '?') : ','} ${clientMessage ? `${damageMessage}` : ''} ${damageMessage ? '?' : ''} `;
    }

    return '';
  }, [selectedServiceOrder]);

  return (
    <div>
      {contextHolder}
      <Form
        name="createSinister"
        form={form}
        onFinish={createSinister}
        style={{ width: '95%' }}
        labelCol={{
          span: 24,
        }}
        layout="horizontal"
      >
        <Row
          style={{
            backgroundColor: '#FFFFFF',
            padding: '16px 16px 16px 16px',
            marginLeft: '16px',
            marginRight: '16px',
            borderRadius: '10px',
            marginTop: '16px',
            width: '98%',
          }}
        >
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
              onClick={() => setShowCreateForm('firstStep')}
              style={{
                cursor: 'pointer',
                textAlign: 'center',
                width: '26px',
                height: '26px',
                borderRadius: '100%',
                border: showCreateForm === 'firstStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
                backgroundColor: showCreateForm === 'firstStep' ? '#FF5F00' : '',
              }}
            >
              <Text
                style={{
                  color: showCreateForm === 'firstStep' ? 'white' : '#D9D9D9',
                }}
              >
                1
              </Text>
            </Col>
            <Divider style={{ height: '50px', marginTop: '8px', marginBottom: '8px' }} type="vertical" />
            <Col
              onClick={() => setShowCreateForm('secondStep')}
              style={{
                cursor: 'pointer',
                textAlign: 'center',
                width: '26px',
                height: '26px',
                borderRadius: '100%',
                border: showCreateForm === 'secondStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
                backgroundColor: showCreateForm === 'secondStep' ? '#FF5F00' : '',
              }}
            >
              <Text
                style={{
                  color: showCreateForm === 'secondStep' ? 'white' : '#D9D9D9',
                }}
              >
                2
              </Text>
            </Col>
            <Divider style={{ height: '50px', marginTop: '8px', marginBottom: '8px' }} type="vertical" />
            <Col
              onClick={() => setShowCreateForm('thirdStep')}
              style={{
                cursor: 'pointer',
                textAlign: 'center',
                width: '26px',
                height: '26px',
                borderRadius: '100%',
                border: showCreateForm === 'thirdStep' ? '2px solid #FF5F00' : '2px solid #D9D9D9',
                backgroundColor: showCreateForm === 'thirdStep' ? '#FF5F00' : '',
              }}
            >
              <Text
                style={{
                  color: showCreateForm === 'thirdStep' ? 'white' : '#D9D9D9',
                }}
              >
                3
              </Text>
            </Col>
          </Col>
          <Row style={{ width: '95%' }}>
            <Col
              style={{
                display: 'flex',
                flexDirection: 'row',
                marginTop: '8px',
                paddingLeft: '46px',
              }}
            >
              <Col span={20}>
                <Text style={{ fontWeight: '700' }}>Identificación del vehículo siniestrado</Text>
                <Form.Item label="Ingresa la patente de tu vehículo, sin puntos ni guiones." style={{ marginBottom: '0px' }} required={true}>
                  <Search
                    onInput={(e) => {
                      let target: HTMLInputElement;
                      target = e.target as HTMLInputElement;
                      target.value = target.value.toUpperCase();
                    }}
                    loading={loading}
                    onSearch={handleSearch}
                    style={{ width: '70%' }}
                    placeholder="Ej: TYBN34"
                    required={true}
                    onChange={handleDeviceIdChange}
                  />
                </Form.Item>
                <Text type="danger" style={{ width: '30%', fontSize: '12px' }} hidden={!showPlateError}>
                  La patente ingresada no se encuentra registrada en nuestro sistema. Por favor ingrese una patente válida.
                </Text>
                <Row>
                  <Text type="danger" style={{ width: '100%', fontSize: '12px' }} hidden={!noOsToShow}>
                    La patente no tiene ordenes de servicio asociadas
                  </Text>
                </Row>
              </Col>
            </Col>

            <Col span={24} style={{ paddingLeft: '46px', marginTop: '16px' }}>
              <Text style={{ fontWeight: '700' }}>Identificación del vehículo siniestrado</Text>
              <>
                <Row justify={'space-between'} align={'middle'}>
                  {servicesOrderByDeviceId.length > 0 ? (
                    <Col
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        marginTop: '8px',
                      }}
                    >
                      <Col span={14}>Orden de servicio</Col>
                      <Col span={24}>
                        <Form.Item style={{ marginBottom: '0px' }} name="serviceOrder">
                          <Select onSelect={onSelectOs} placeholder="Seleccionar" style={{ width: '100%' }}>
                            {servicesOrderByDeviceId?.map((item) => {
                              return <Select.Option value={item.osId}>{item.osId}</Select.Option>;
                            })}
                          </Select>
                        </Form.Item>
                      </Col>
                    </Col>
                  ) : (
                    <Row
                      style={{
                        border: '1px solid #FF5F00',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(255, 95, 0, 0.02)',
                        padding: '5px 9px 5px 9px',
                        marginTop: '6px',
                      }}
                      align={'middle'}
                    >
                      <Col>
                        <ExclamationCircleOutlined
                          style={{
                            fontSize: '16px',
                            color: '#FF5F00',
                            marginRight: '10px',
                          }}
                        />
                      </Col>
                      <Col>No existe orden de servicio creada para este siniestro.</Col>
                    </Row>
                  )}

                  <Row align={'middle'}>
                    <Button
                      disabled={!createServiceOrder}
                      onClick={showCreateServiceOrder}
                      type="link"
                      icon={<PlusCircleOutlined style={{ color: '#FF5F00', fontSize: '16px' }} />}
                      size={'large'}
                      style={{
                        border: '0',
                        color: '#FF5F00',
                        fontWeight: '700',
                        width: '225px',
                        marginLeft: '8px',
                      }}
                    >
                      Crear orden de servicio
                    </Button>
                  </Row>
                </Row>

                <Row style={{ marginTop: '16px' }}>
                  <Form.Item name="deviceId" style={{ width: '20%' }} label="ID">
                    <Input disabled style={{ width: '75%' }} />
                  </Form.Item>
                  <Form.Item
                    name="deviceId"
                    // rules={[
                    //   {
                    //     pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                    //     message: "No puede incluir caracteres especiales",
                    //   },
                    // ]}
                    style={{ width: '20%' }}
                    label="Patente"
                  >
                    <Input disabled style={{ width: '75%' }} />
                  </Form.Item>
                  <Form.Item
                    name="brand"
                    // rules={[
                    //   {
                    //     pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                    //     message: "No puede incluir caracteres especiales",
                    //   },
                    // ]}
                    style={{ width: '20%' }}
                    label="Marca"
                  >
                    <Input disabled style={{ width: '75%' }} />
                  </Form.Item>
                  <Form.Item
                    name="model"
                    // rules={[
                    //   {
                    //     pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                    //     message: "No puede incluir caracteres especiales",
                    //   },
                    // ]}
                    style={{ width: '20%' }}
                    label="Modelo"
                  >
                    <Input disabled style={{ width: '75%' }} />
                  </Form.Item>
                  <Form.Item
                    // rules={[
                    //   {
                    //     pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                    //     message: "No puede incluir caracteres especiales",
                    //   },
                    // ]}
                    style={{ width: '20%' }}
                    label="Año"
                    name="year"
                  >
                    <Input disabled style={{ width: '75%' }} />
                  </Form.Item>
                  <Form.Item
                    name="policyNumber"
                    style={{
                      width: '20%',
                      visibility: 'hidden',
                      maxHeight: '1px',
                    }}
                    label="N° Póliza"
                  >
                    <Input disabled style={{ width: '75%' }} />
                  </Form.Item>
                  <Form.Item
                    style={{
                      width: '20%',
                      visibility: 'hidden',
                      maxHeight: '1px',
                    }}
                    label="Prima"
                    name="prime"
                  >
                    <Input disabled style={{ width: '75%' }} />
                  </Form.Item>
                  <Form.Item
                    style={{
                      width: '20%',
                      visibility: 'hidden',
                      maxHeight: '1px',
                    }}
                    label="Deducible"
                    name="deductible"
                  >
                    <Input disabled style={{ width: '75%' }} />
                  </Form.Item>
                  <Form.Item
                    style={{
                      width: '20%',
                      visibility: 'hidden',
                      maxHeight: '1px',
                    }}
                    label="Seg. Cia"
                  >
                    <Input disabled defaultValue="por definir" style={{ width: '75%' }} />
                  </Form.Item>
                </Row>
              </>
              {/* ) : (
              <div>cargando</div>
            )} */}

              <Divider style={{ margin: '8px 0px 8px 0px' }} />

              <div
                style={{
                  visibility: showCreateForm === 'firstStep' ? 'visible' : 'hidden',
                  height: showCreateForm === 'firstStep' ? 'initial' : 0,
                }}
              >
                <Col>
                  <Text style={{ fontWeight: '600' }}>Gestión de orden de servicio</Text>
                </Col>
                <Row
                  style={{
                    marginTop: '16px',
                  }}
                >
                  <Form.Item
                    rules={[
                      {
                        pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                        message: 'No puede incluir caracteres especiales',
                      },
                      {
                        pattern: /^[A-Za-z\s.'Ññ]+$/,
                        message: 'El nombre o razon social solo debe incluir letras.',
                      },
                    ]}
                    style={{ width: '33%' }}
                    label="Grupo de OS"
                    name="createOsGroup"
                  >
                    <Input style={{ width: '90%' }} />
                  </Form.Item>
                  <Form.Item style={{ width: '33%' }} label="Reclamación de garantia" name="createWarrantyClaim">
                    <Select placeholder="Seleccionar" style={{ width: '90%' }}>
                      {guarantee?.map((item, index) => {
                        return (
                          <Select.Option key={index} value={item}>
                            {item}
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Form.Item>
                  <Form.Item name="customerIdentityNumber" style={{ width: '33%' }} label="Rut cliente" normalize={(value) => format(value)}>
                    <Input style={{ width: '90%' }} />
                  </Form.Item>
                  <Form.Item name="customerName" style={{ width: '33%' }} label="Nombre cliente">
                    <Input style={{ width: '90%' }} />
                  </Form.Item>
                  <Form.Item style={{ width: '33%' }} label="Supervisor contrato" name="contractSupervisor">
                    <Input style={{ width: '90%' }} />
                  </Form.Item>

                  <Form.Item style={{ width: '30%' }} label="N° Siniestro Cia. Seguros" name="sinisterCare">
                    <Input />
                  </Form.Item>
                </Row>
              </div>

              {/* Step 2 */}

              <div
                style={{
                  visibility: showCreateForm === 'secondStep' ? 'visible' : 'hidden',
                  height: showCreateForm === 'secondStep' ? 'initial' : 0,
                }}
              >
                <Col>
                  <Text style={{ fontWeight: '600' }}>Gestión general</Text>
                </Col>
                <Row
                  style={{
                    marginTop: '16px',
                  }}
                >
                  <Form.Item style={{ width: '33%' }} label="Tipo de siniestro" name="createSinisterType">
                    <Select onChange={handleLoseType} placeholder="Seleccionar" style={{ width: '90%' }}>
                      {claimTypes?.map((item) => {
                        return (
                          <Select.Option key={item.id} value={item.id}>
                            {item.name}
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Form.Item>
                  <Form.Item style={{ width: '33%' }} label="Analista" name="analist">
                    <Select placeholder="Seleccionar" style={{ width: '90%' }}>
                      {analysts?.map((item) => {
                        return (
                          <Select.Option key={Math.random()} value={item.id}>
                            {item.fullname}
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Form.Item>
                  <Form.Item name="sinisterCategory" style={{ width: '33%' }} label="Categoria del siniestro">
                    <Select placeholder="Seleccionar" style={{ width: '90%' }}>
                      {categories.length > 0 &&
                        sinisterSeverities?.map((item) => {
                          return (
                            <Select.Option key={Math.random()} value={item}>
                              {item}
                            </Select.Option>
                          );
                        })}
                    </Select>
                  </Form.Item>

                  <Form.Item style={{ width: '30%', marginRight: '38px' }} label="N° reserva RAC" name="RacNumber">
                    <Input />
                  </Form.Item>
                  <Form.Item style={{ width: '33%' }} label="¿Tiene citación al juzgado?" name="juryCitation">
                    <Radio.Group onChange={onJudgeChange} value={hasJudge}>
                      <Radio style={{ paddingRight: '38px' }} value={true}>
                        Si
                      </Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>
                  {hasJudge ? (
                    <Form.Item style={{ width: '30%' }} label="Fecha de citacion" name="juryDate">
                      <DatePicker style={{ width: '90%' }} />
                    </Form.Item>
                  ) : null}
                </Row>
              </div>

              {/* Step 3 */}
              <div
                style={{
                  visibility: showCreateForm === 'thirdStep' ? 'visible' : 'hidden',
                  height: showCreateForm === 'thirdStep' ? 'initial' : 0,
                }}
              >
                <Col>
                  <Text style={{ fontWeight: '600' }}>Gestión de perdidas totales</Text>
                </Col>
                <Row
                  style={{
                    width: '100%',
                    marginTop: '16px',
                  }}
                >
                  <Form.Item style={{ width: '40%' }} label="Tipo de pérdida total" labelCol={{ span: 24 }} name="createTotalLossType">
                    <Col span={24}>
                      <Select onChange={handleLossTypeOnCreate} placeholder="Seleccionar" style={{ width: '90%' }}>
                        <Select.Option value="Apropiación indebida">Apropiación indebida</Select.Option>
                        <Select.Option value="Posible pérdida total">Posible pérdida total</Select.Option>
                        <Select.Option value="Pérdida total">Pérdida total</Select.Option>
                        <Select.Option value="No es pérdida total">No es pérdida total</Select.Option>
                      </Select>
                    </Col>
                  </Form.Item>
                  {loseType !== 'No es pérdida total' ? (
                    <>
                      <Form.Item style={{ width: '40%' }} label="Descripcion PT" name="createDescriptionPt" labelCol={{ span: 24 }}>
                        <Select onChange={handleDescriptionOnCreate} placeholder="Seleccionar" style={{ width: '90%' }}>
                          <Select.Option value="Robo">Robo</Select.Option>
                          <Select.Option value="Robo recuperado">Robo recuperado</Select.Option>
                          <Select.Option value="Daño">Daño</Select.Option>
                          <Select.Option value="Quemada">Quemada</Select.Option>
                          <Select.Option value="Volcada">Volcada</Select.Option>
                          <Select.Option value="API">API</Select.Option>
                          <Select.Option value="Proovedor">Proovedor</Select.Option>
                          <Select.Option value="RAR">RAR</Select.Option>
                        </Select>
                      </Form.Item>
                      <Form.Item style={{ width: '40%' }} label="Cobertura" name="createCoverage" labelCol={{ span: 24 }}>
                        <Select placeholder="Seleccionar" style={{ width: '90%' }}>
                          {coverages?.map((item) => {
                            return (
                              <Select.Option key={Math.random()} value={item}>
                                {item}
                              </Select.Option>
                            );
                          })}
                        </Select>
                      </Form.Item>
                      <Form.Item name="createDecretatedDate" style={{ width: '40%' }} label="Fecha decretada" labelCol={{ span: 24 }}>
                        <DatePicker style={{ width: '90%' }} />
                      </Form.Item>
                      <Form.Item style={{ width: '40%' }} label="Ubicacion PT" name="createLocationPt" labelCol={{ span: 24 }}>
                        <Select placeholder="Seleccionar" style={{ width: '90%' }} onChange={handleUbicationTL}>
                          {lossLocations?.map((item) => {
                            return (
                              <Select.Option key={Math.random()} value={item}>
                                {item}
                              </Select.Option>
                            );
                          })}
                        </Select>
                      </Form.Item>
                    </>
                  ) : null}

                  <Form.Item name="createHasGps" label="¿Tiene GPS?" labelCol={{ span: 24 }} hidden={loseType === 'No es pérdida total'}>
                    <Radio.Group onChange={onGpsChange}>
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
                        name="createGpsCompany"
                        hidden={loseType === 'No es pérdida total'}
                        rules={[
                          {
                            pattern: /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s0-9@.]+$/,
                            message: 'No puede incluir caracteres especiales',
                          },
                          {
                            pattern: /^[A-Za-z0-9\s.'Ññ]+$/,
                            message: 'El nombre o razon social solo debe incluir letras.',
                          },
                          {
                            max: 50,
                            message: 'Debe tener máximo 50 caracteres',
                          },
                        ]}
                        labelCol={{ span: 24 }}
                      >
                        <Input style={{ width: '90%' }} />
                      </Form.Item>
                      <Form.Item
                        name="createGpsStatus"
                        style={{ width: '40%' }}
                        label="Estado GPS"
                        labelCol={{ span: 24 }}
                        hidden={loseType === 'No es pérdida total'}
                      >
                        <Select placeholder="Estado GPS" style={{ width: '90%' }}>
                          {gpsStatus?.map((item) => {
                            return (
                              <Select.Option key={Math.random()} value={item}>
                                {item}
                              </Select.Option>
                            );
                          })}
                        </Select>
                      </Form.Item>
                    </>
                  ) : null}

                  <Form.Item
                    name="createSentManagementPt"
                    label="Pasar a gestión PT"
                    labelCol={{ span: 24 }}
                    hidden={loseType === 'No es pérdida total'}
                  >
                    <Radio.Group onChange={changeGestionPT}>
                      <Radio style={{ paddingRight: '38px' }} value={true}>
                        Si
                      </Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Row>
              </div>

              <Divider />
              {showCreateForm === 'firstStep' && (
                <Button
                  style={{
                    width: '126px',
                    borderRadius: '36px',
                    color: '#FF5F00',
                    borderColor: '#FF5F00',
                    height: '38px',
                  }}
                >
                  Cancelar
                </Button>
              )}
              {showCreateForm === 'thirdStep' && (
                <Button
                  htmlType="submit"
                  style={{
                    width: '245px',
                    borderRadius: '36px',
                    color: '#FF5F00',
                    height: '38px',
                  }}
                  loading={loadingCreate}
                  disabled={disableCreate}
                  onClick={() => form.submit()}
                >
                  Crear Siniestro
                </Button>
              )}
            </Col>
          </Row>
        </Row>
        <Spin spinning={loading} fullscreen />
        <CreateServiceOrderDrawer
          guarantee={guarantee}
          openCreate={openCreate}
          setOpenCreate={setOpenCreate}
          handleCancel={handleCancel}
          handleCreateOS={handleCreateOS}
          handleGuarantee={handleGuarantee}
          vehicleData={vehicleData}
          loading={loading}
          clean={clean}
        />
        <Modal
          open={osModalOpen}
          title={modalTitle}
          onCancel={handleOsModalCancel}
          onOk={handleOsModalOk}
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
        <Modal
          maskClosable={false}
          style={{ marginTop: '170px' }}
          closeIcon={
            <CloseOutlined
              onClick={handleCancelModal}
              style={{
                color: '#FF5F00',
                padding: '5px 5px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 95, 0, 0.06)',
              }}
            />
          }
          open={isModalOpen}
          onOk={handleOk}
          onCancel={handleCancelModal}
          footer={false}
        >
          <Row style={{ marginTop: '16px' }}>
            <Row>
              <CheckCircleFilled
                style={{
                  fontSize: '32px',
                  color: '#49B912',
                  padding: '7px 7px',
                  backgroundColor: 'rgba(73, 185, 18, 0.08)',
                  borderRadius: '10px',
                  marginRight: '15px',
                }}
              />
            </Row>
            <Row style={{ flexDirection: 'column' }}>
              <Col style={{ fontWeight: '700' }}>Siniestro creado ID: {claimShortId}</Col>
              <Col>Se ha creado con éxito el siniestro.</Col>
            </Row>
          </Row>
          <Row justify={'center'}>
            <Button
              onClick={() => window.location.replace('/')}
              style={{
                width: '145px',
                borderRadius: '36px',
                color: 'white',
                backgroundColor: '#FF5F00',
                height: '38px',
                marginTop: '16px',
              }}
            >
              Aceptar
            </Button>
          </Row>
        </Modal>
      </Form>
    </div>
  );
};

export default CreateSinister;
