import React, { FC, useEffect, useState, useRef } from 'react';
import { Button, Form, Input, Radio, Spin } from 'antd';
import ReCAPTCHA from 'react-google-recaptcha';
import VehicleService from '@/api/services/VehicleService';
import TheftNotificationService from '@/api/services/TheftNotificationService';
// eslint-disable-next-line no-unused-vars
import ErrorMessage from '@/common/interfaces/ErrorMessage';
import TheftNotificationInterface from '@/common/interfaces/TheftNotificationInterface';
import VehicleInterface from '@/common/interfaces/VehicleInterface';
import DialogModal from '../DialogModal';
import ModalContentProps from '@/common/types/modalContentProps';
import { AlertFilled } from '@ant-design/icons';
import ModalTypes from '@/common/enums/modalTypes';
import Validator from '@/common/validators';
import FormInputPhone from '../inputs/form_input_phone';
import { phoneNumberCountryType } from '@/common/types/Input-phone';
import { DateTime } from 'luxon';
import { formatearFechaConMayusculas } from '@/common/utils/luxon-dates-format';

const { Search, TextArea } = Input;

const emptyNotification: TheftNotificationInterface = {
  fullName: '',
  phoneNumber: '',
  emails: [{ email: '' }],
  verifyEmail: '',
  email: '',
  hasGps: false,
  observations: '',
  deviceId: '',
  recaptcha: '',
  contractSupervisorEmail: '',
  customerEmail: '',
};

type NotificationFormProps = {
  patent: string | null;
};

const DefaultAlertComponent = (
  <div>
    <div className="mt-2 text-xs">
      Asegúrese de que los datos ingresados están correctos, se procederá a
      notificar el robo y no podrá deshacerse.
    </div>
    <div className="mt-2 text-xs">
      <strong>
        Una vez finalizado el aviso de robo, recuerde que debe completar la
        declaración del siniestro:
      </strong>{' '}
      Si tiene una declaración en proceso ahora podrá completarla, si no, debe
      ingresar a nuestro portal de seguros y siniestro haciendo clic en la
      opción “Declaración de siniestro” o ingresando desde el link que recibirá
      en el correo electrónico una vez finalice el aviso de robo.
    </div>
  </div>
);

const NotificationForm: FC<NotificationFormProps> = ({ patent }) => {
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [form] = Form.useForm();
  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState<string | null>(null);
  const [plateError, setPlateError] = useState<string | null>(null);
  const [enable, setEnable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingByUrl, setloadingByUrl] = useState(false);
  const [plateExist, setPlateExist] = useState<boolean>(false);
  const [vehicleInfo, setVehicleInfo] = useState<VehicleInterface>();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [notificationDate, setNotificationDate] = useState(new Date());
  const [modalContent, setModalContent] = useState<ModalContentProps>({
    icon: null,
    type: ModalTypes.confirm,
    title:
      '¿Estás seguro de continuar con la notificación de robo para la patente ${deviceId}?',
    body: DefaultAlertComponent,
  });
  const values = Form.useWatch([], form);

  useEffect(() => {
    if (patent) {
      form.setFieldValue('deviceId', patent);
      fetchVehicle(patent, true);
    }
  }, []);

  useEffect(() => {
    form.validateFields({ validateOnly: true }).then(
      (values: any) => {
        console.log('values samo: ', values);
        setEnable(true);
      },
      (error: any) => {
        console.log('error samo: ', error);
        setEnable(false);
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  const fetchVehicle = async (deviceId: string, fromUrl: boolean = false) => {
    setPlateError(null);
    if (fromUrl) {
      setloadingByUrl(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await VehicleService.getVehicle(deviceId);
      const data: VehicleInterface = response.data;

      if (data?.statusCode === 404 || data?.statusCode === 429) {
        throw new Error(
          'La patente ingresada no se encuentra registrada en nuestros sistemas. Por favor ingrese una patente válida.',
        );
      }

      if (data?.foundLastTheft) {
        const newDate = new Date(data.foundLastTheft.createdAt);
        setNotificationDate(newDate);
        const date = DateTime.fromISO(data.foundLastTheft.createdAt)
          .setZone('America/Santiago')
          .setLocale('es')
          .toLocaleString(DateTime.DATE_HUGE);

        const hour = DateTime.fromISO(data.foundLastTheft.createdAt)
          .setZone('America/Santiago')
          .setLocale('es')
          .toLocaleString(DateTime.TIME_WITH_SECONDS);

        setPlateError(
          `La patente ingresada ya cuenta con un aviso de robo id: ${data.foundLastTheft.shortId} ingresada el ${formatearFechaConMayusculas(date)} ${hour}, puede continuar con este aviso de robo.`,
        );
      }

      if (fromUrl) {
        setloadingByUrl(false);
      } else {
        setLoading(false);
      }

      setPlateExist(true);
      form.setFieldsValue({
        deviceId: data.deviceId,
      });

      setVehicleInfo({
        deviceId: data.deviceId,
        contractSupervisorEmail: data.contractSupervisorEmail,
        customerEmail: data.customerEmail,
        contractSupervisor: data.contractSupervisor,
        customerIdentityNumber: data.customerIdentityNumber,
        customerName: data.customerName,
      });
      setModalContent({
        ...modalContent,
        title: `¿Estás seguro de continuar con el aviso de robo para la patente ${data.deviceId}?`,
        type: ModalTypes.confirm,
        body: DefaultAlertComponent,
      });
    } catch (e: ErrorMessage | any) {
      setPlateError(e?.message || 'Error al buscar el vehículo.');
      if (fromUrl) {
        setloadingByUrl(false);
      } else {
        setLoading(false);
      }
    }
  };

  const cleanPage = () => {
    setLoading(false);
    setEnable(false);
    setPlateExist(false);
    setVehicleInfo(undefined);
    setPlateError(null);
    form.resetFields();
  };

  const onFinish = async (values: TheftNotificationInterface) => {
    setPlateError(null);
    setLoading(true);
    setEnable(false);

    try {
      const token = await recaptchaRef.current?.executeAsync();

      if (!token) {
        console.error('Error al obtener el token de reCAPTCHA');
      }

      const phoneNumberCountry: phoneNumberCountryType = {
        phone_code: values.phoneNumberCountry?.phone_code ?? '+56',
        stringValue: values.phoneNumberCountry?.stringValue ?? '',
      };

      const payload = {
        ...values,
        emails: [values.email ?? ''],
        recaptcha: token,
        contractSupervisorEmail: vehicleInfo?.contractSupervisorEmail,
        customerEmail: vehicleInfo?.customerEmail,
        contractSupervisor: vehicleInfo?.contractSupervisor,
        customerIdentityNumber: vehicleInfo?.customerIdentityNumber,
        customerName: vehicleInfo?.customerName,
        phoneNumber: `${phoneNumberCountry.phone_code} ${phoneNumberCountry.stringValue}`,
        phoneNumberCountry: undefined,
        email: undefined,
        verifyEmail: undefined,
      };

      await TheftNotificationService.createNotification(payload);

      setModalContent({
        icon: <AlertFilled className="text-primary text-4xl" />,
        type: ModalTypes.success,
        body: (
          <p>
            Recibirás un correo electrónico con copia del comprobante de la
            notificación.
          </p>
        ),
        title:
          'Se ha generado de forma exitosa la “Notificación de robo total de vehículo”',
      });

      cleanPage();
      setShowModal(true);
    } catch (e: ErrorMessage | any) {
      setLoading(false);
      if (e?.data?.statusCode === 409) {
        setModalContent({
          icon: <AlertFilled className="text-primary text-4xl" />,
          type: ModalTypes.error,
          body: (
            <p>
              {`Esta patente ya tiene creado el aviso de robo para el ${DateTime.fromJSDate(
                notificationDate,
              )
                .setLocale('es')
                .toFormat(
                  'dd MMMM yyyy HH:mm:ss',
                )}. Si usted tiene dudas, por favor comunicarse al
              e-mail: siniestros@gamaleasing.cl.`}
            </p>
          ),
          title: 'Mensaje',
        });
        setShowModal(true);
      } else {
        setShowModal(false);
        setPlateError(e?.message || 'Error al enviar el aviso de robo');
      }
      setEnable(true);
    } finally {
      recaptchaRef.current?.reset();
    }
  };

  const confirmModal = () => {
    form.submit();
    setShowModal(false);
  };

  const closeModal = () => setShowModal(false);

  const onChangeValues = (values: any, allValues: any) => {
    const { email, verifyEmail } = allValues;

    if (email && verifyEmail) {
      const emailMatch = email.match(
        /^[_a-z0-9-]+(\.[_a-z0-9-]+)*(\+[a-z0-9-]+)?@[a-z0-9-]+(\.[a-z0-9-]+)+$/,
      );

      const verifyEmailMatch = verifyEmail.match(
        /^[_a-z0-9-]+(\.[_a-z0-9-]+)*(\+[a-z0-9-]+)?@[a-z0-9-]+(\.[a-z0-9-]+)+$/,
      );

      if (emailMatch && verifyEmailMatch && email === verifyEmail) {
        form.setFields([
          {
            name: 'verifyEmail',
            errors: [],
          },
          {
            name: 'email',
            errors: [],
          },
        ]);
      }
    }
  };

  return (
    <React.Fragment>
      <DialogModal
        isOpen={showModal}
        setIsOpen={setShowModal}
        confirmAction={
          modalContent.type === ModalTypes.error ? closeModal : confirmModal
        }
        modalContent={modalContent}
      />
      {loadingByUrl ? (
        <div>
          <Spin tip="Cargando" size="default">
            <div className="w-full my-20" />
          </Spin>
        </div>
      ) : (
        <Form
          form={form}
          layout="vertical"
          id="theft-notification"
          name="theft-notification"
          initialValues={emptyNotification}
          onValuesChange={onChangeValues}
          onFinish={onFinish}>
          <div className={'border-b-[1px] mb-0'}>
            <p className="font-medium">Aviso por robo</p>
            <Form.Item
              name="deviceId"
              className="mb-1"
              label="Ingresa la patente de tu vehículo, sin puntos ni guiones."
              rules={[
                {
                  required: true,
                  message: 'Debe ingresar una patente',
                },
              ]}
              {...(error && {
                help: error,
                validateStatus: error ? 'error' : 'success',
              })}>
              <Search
                onInput={e => {
                  let target: HTMLInputElement;
                  target = e.target as HTMLInputElement;
                  target.value = target.value.toUpperCase();
                }}
                placeholder="Ej: TYBN34"
                onSearch={value => fetchVehicle(value)}
                enterButton
                size="large"
                className="w-3/4"
                loading={loading}
                disabled={plateExist}
                maxLength={100}
              />
            </Form.Item>
            {plateError && <p className="text-red-500 mb-2">{plateError}</p>}
          </div>
          <div className={`mt-2 ${plateExist ? '' : 'hidden'}`}>
            <p className="font-semibold">Datos del informante</p>
            <p>Debe completar toda la información de manera obligatoria.</p>
            <div className="grid grid-cols-12 space-x-6 mt-4">
              <div className="col-span-6">
                <Form.Item
                  name="fullName"
                  label="Nombre completo"
                  rules={[
                    {
                      required: true,
                      message: 'Debe ingresar el nombre completo',
                    },
                  ]}
                  {...(error && {
                    help: error,
                    validateStatus: error ? 'error' : 'success',
                  })}>
                  <Input size="large" maxLength={100} />
                </Form.Item>
              </div>
              <div className="col-span-6">
                <FormInputPhone
                  prevalue={{ phone_code: '+56', stringValue: '' }}
                  label="Teléfono"
                  name="phoneNumberCountry"
                  messageForRequired="Debe ingresar el teléfono"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-12 space-x-6 mt-4">
              <div className="col-span-6">
                <div>
                  <Form.Item
                    name="email"
                    label="Correo electrónico"
                    required
                    rules={[
                      {
                        validator: (_, value) => {
                          if (value && value.length > 0) {
                            const verifyEmail =
                              form.getFieldValue('verifyEmail');
                            if (value && verifyEmail?.length > 0) {
                              if (value != verifyEmail) {
                                return Promise.reject(
                                  new Error(
                                    'Correos electrónicos no coinciden.',
                                  ),
                                );
                              }
                              return Validator.emailValidor(_, value);
                            }
                          } else {
                            return Promise.reject(
                              new Error('Campo obligatorio'),
                            );
                          }
                        },
                      },
                    ]}>
                    <Input
                      size="large"
                      onPaste={e => {
                        e.preventDefault();
                        return false;
                      }}
                    />
                  </Form.Item>
                </div>

                <div>
                  <Form.Item
                    name="verifyEmail"
                    label="Confirmar correo electrónico"
                    required
                    rules={[
                      {
                        validator: (_, value) => {
                          if (value && value.length > 0) {
                            const email = form.getFieldValue('email');
                            if (value && email.length > 0) {
                              if (value != email) {
                                return Promise.reject(
                                  new Error(
                                    'Correos electrónicos no coinciden.',
                                  ),
                                );
                              }
                              return Promise.resolve();
                            }
                          } else {
                            return Promise.reject(
                              new Error('Campo obligatorio'),
                            );
                          }
                        },
                      },
                    ]}>
                    <Input
                      size="large"
                      onPaste={e => {
                        e.preventDefault();
                        return false;
                      }}
                    />
                  </Form.Item>
                </div>
              </div>
              <div className="col-span-6">
                <Form.Item name={'hasGps'} label="¿Tiene GPS personal?">
                  <Radio.Group>
                    <Radio value={true}>Si</Radio>
                    <Radio value={false}>No</Radio>
                  </Radio.Group>
                </Form.Item>
              </div>
            </div>
            <div className="grid grid-cols-12 mt-4">
              <div className="col-span-12">
                <Form.Item
                  name="observations"
                  label="Observaciones"
                  rules={[
                    {
                      max: 500,
                      message: 'Debe tener máximo 500 caracteres',
                    },
                  ]}
                  className="mb-0 pb-0">
                  <TextArea autoSize={{ minRows: 3, maxRows: 5 }} />
                </Form.Item>
              </div>
            </div>
            <div className="grid grid-cols-12 mt-4">
              <div className="col-span-12">
                <p>
                  <span className="font-semibold">Importante:</span> Este aviso
                  de robo nos permitirá activar el servicio de hallazgo del
                  vehículo y no corresponde a una declaración de siniestro, por
                  tanto, deberá ingresar el siniestro de la manera habitual a
                  través de nuestra plataforma.
                </p>
              </div>
            </div>
          </div>
          <div
            className={`${!plateExist ? 'invisible' : 'visible'} flex space-x-4 items-center mb-8 border-t-[1px] py-2`}>
            <Button
              onClick={() => cleanPage()}
              htmlType="button"
              className="btn btn-outline btn-primary rounded-full w-1/3">
              Volver atrás
            </Button>
            <Button
              htmlType="button"
              disabled={!enable}
              loading={loading}
              onClick={() => setShowModal(true)}
              className="btn sm:btn-wide btn-primary rounded-full text-white">
              Confirmar aviso de robo
            </Button>
          </div>
          <Form.Item>
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_KEY || ''}
              size="invisible"
            />
          </Form.Item>
        </Form>
      )}
    </React.Fragment>
  );
};

export default NotificationForm;
