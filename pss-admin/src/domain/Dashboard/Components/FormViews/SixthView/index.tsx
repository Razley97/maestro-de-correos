import { CloseOutlined, FileAddOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Col, Divider, Input, Modal, Row, Table, Typography, Upload } from 'antd';
import { isEmpty, trim } from 'lodash';
import { useMemo, useState } from 'react';
import Notifications from '../../../../../components/Notifications';
import { updateDocEntity, uploadFile } from '../../../../../requests/claims';
import CreateServiceOrderDrawer from '../../CreateServiceOrderDrawer';
import StepsComponent from '../../StepsComponent';
import VehicleInformation from '../../VehicleInformation';
import './index.css';

const ManagementViewSixthForm = ({
  clean,
  loadingSelector,
  setShowForm,
  showForm,
  formData,
  showCreateServiceOrder,
  dataSource,
  dataSource2,
  serviceOrderData,
  uploadDocumentsColum,
  handleOsChange,
  form,
  documents,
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
  setReloadDocs,
  filteredOs,
  osModalOpen,
  handleOsModalOk,
  handleOsModalCancel,
  loadingButton,
}) => {
  const { Text } = Typography;
  const [nonmbreFile, setNombreFile] = useState('');
  const [viewUploadBtn, setViewUploadBtn] = useState(false);
  const [loadingFile, setLoadingFile] = useState(false);
  const [fileList, setFileList] = useState<any[]>([]);
  const [openAddDocModal, setOpenAddDocModal] = useState(false);
  const [wrongFile, setWrongFile] = useState(false);
  const [tooBig, setTooBig] = useState(false);
  const [fiveFiles, setFiveFiles] = useState(false);
  const formattedFormData = useMemo(() => {
    return documents?.map((item) => {
      return {
        documentName: item?.documentType?.name,
        description: item?.description,
        required: item?.required,
        id: item?.id,
        state: item?.state,
        filename: item?.filename,
        code: item?.documentType?.code,
      };
    });
  }, [formData]);

  const renameDoc = formattedFormData?.forEach((item) => {
    if (item.description === 'Parte policial / Denuncia') {
      item.documentName = 'Parte policial / Denuncia';
    }
  });

  const userState = {
    state: 'NULO',
  };

  const filteredDocs = formattedFormData?.filter(
    (item) => item.documentName !== 'Foto daños del vehículo o bien del tercero' || item.documentName !== 'Foto daños del vehículo propios'
  );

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

  const handleCancelClose = () => {
    setFileList([]);
    setNombreFile('');
    setOpenAddDocModal(false);
    setTooBig(false);
    setFiveFiles(false);
  };

  const contentTypeMap = {
    pdf: 'application/pdf',
    png: 'image/png',
    jpg: 'image/jpg',
    jpeg: 'image/jpeg',
    jfif: 'image/jpeg',
    gif: 'image/gif',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    txt: 'text/plain',
    csv: 'text/csv',
    xml: 'application/xml',
    json: 'application/json',
    zip: 'application/zip',
    rar: 'application/x-rar-compressed',
    '7z': 'application/x-7z-compressed',
    tar: 'application/x-tar',
    gz: 'application/gzip',
    bz2: 'application/x-bzip2',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    wmv: 'video/x-ms-wmv',
    flv: 'video/x-flv',
    mpeg: 'video/mpeg',
    webm: 'video/webm',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    html: 'text/html',
    css: 'text/css',
    js: 'application/javascript',
    php: 'application/x-httpd-php',
  };

  const handleOpenAddModal = () => {
    setOpenAddDocModal(true);
  };

  const handleUploadAdditionalDoc = async () => {
    setReloadDocs(true);
    const saveDocsObj = formattedFormData.filter((item) => item.documentName.includes('Documento adicional')).find((item) => item.filename === null);
    const docObj = {
      filename: fileList?.[0].name,
      description: nonmbreFile,
      state: true,
    };

    try {
      const { data } = await updateDocEntity(saveDocsObj?.id, docObj);
      handleCancelClose();
    } catch (error) {
      console.log(error, 'error');
      if (error?.status === 401) {
        Notifications.error('Error al subir', 'No tienes los permisos suficientes para realizar esta acción.');
      }
    } finally {
      setReloadDocs(false);
    }
  };

  const handleDocChange = async (e) => {
    setWrongFile(false);
    setTooBig(false);
    let newFileList = [...e?.fileList];
    setFileList(e.fileList?.slice(-1));

    const saveDocsObj = formattedFormData.filter((item) => item.documentName.includes('Documento adicional')).find((item) => item.filename === null);

    newFileList = newFileList.map(async (file) => {
      try {
        const { data } = await uploadFile(
          saveDocsObj?.id,
          e.fileList?.slice(-1).map((file: any) => file.originFileObj)
        );

        setFileList([
          {
            name: data[0].filename,
            url: data[0].url,
            isActive: true,
            status: 'done',
          },
        ]);
      } catch (error) {
        console.log(error);
        if (error?.status === 400) {
          setFiveFiles(true);
          setFileList([
            {
              name: file.name,
              url: null,
              isActive: true,
              status: 'error',
            },
          ]);
        }
        if (error?.status === 409) {
          setWrongFile(true);
          setFileList([
            {
              name: file.name,
              url: null,
              isActive: true,
              status: 'error',
            },
          ]);
          Notifications.error('Error al subir archivo', 'El formato del archivo no es permitido.');
        }
        if (error?.status === 413) {
          setFileList([
            {
              name: file.name,
              url: null,
              isActive: true,
              status: 'error',
            },
          ]);
          setTooBig(true);
          return {
            ...e.file,
            status: 'error',
            error: 'File size exceeds the limit (10MB)',
          };
        }
      } finally {
        setReloadDocs(false);
      }

      return file;
    });
    setFileList(newFileList);
  };

  const additionalDocs = formattedFormData
    ?.filter((item) => item.documentName.includes('Documento adicional') && item.filename !== null)
    .sort((a, b) => {
      return a?.description?.localeCompare(b?.description);
    });

  const removeThird = formattedFormData
    ?.filter(
      (item) =>
        item.documentName === 'Parte policial / Denuncia' ||
        item.documentName === 'Documento de identificación RUT/Pasaporte' ||
        item.documentName === 'Cuestionario de robo' ||
        item.documentName === 'Formulario de declaración firmada' ||
        item.documentName === 'Licencia de conducir/permiso provisorio' ||
        item.documentName === 'Documento adicional' ||
        item.documentName === 'Alcoholemia' ||
        item.documentName === 'Croquis'
    )
    .sort((a, b) => {
      return a?.documentName?.localeCompare(b?.documentName);
    });

  const tirdPhotosDocs = formattedFormData
    ?.filter(
      (item) =>
        item.documentName.includes('Foto daños del vehículo propios') || item.documentName.includes('Foto daños del vehículo o bien del tercero')
    )
    .filter((doc) => doc.state === true)
    .sort((a, b) => {
      return a?.documentName?.localeCompare(b?.documentName);
    });

  console.log(tirdPhotosDocs, 'tirdPhotosDocstirdPhotosDocs');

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
              <Text style={{ fontWeight: '600' }}>6. Adjuntar documentos</Text>
            </Col>
            <Col style={{ marginTop: '12px' }}>
              <Text>En esta sección debe ingresar los documentos relacionados con su siniestro, con un peso máximo de 10MB.</Text>
            </Col>
            <Col>
              <Text>
                Puede adjuntar otros documentos que sean relevantes. En caso de no adjuntar todos los documentos, tiene un plazo de 48 horas.
              </Text>
            </Col>
            <Row align="middle" style={{ marginTop: '16px' }}>
              <Col style={{ width: '95%' }}>
                <Table pagination={false} dataSource={[...removeThird, ...additionalDocs]} columns={uploadDocumentsColum} />
              </Col>
              <Row
                gutter={[16, 16]}
                style={{
                  marginTop: '20px',
                }}
              >
                <Col span={24}>
                  <Button
                    onClick={handleOpenAddModal}
                    style={{
                      color: '#ff5f00',
                      borderColor: '#ff5f00',
                      borderRadius: '36px',
                      fontWeight: '600',
                      height: '38px',
                      fontSize: '16px',
                      backgroundColor: 'white',
                    }}
                  >
                    <PlusOutlined /> Agregar nuevo documento adicionales
                  </Button>
                </Col>
              </Row>
            </Row>
            <Col>
              <Col style={{ marginTop: '32px', marginBottom: '16px' }}>
                <Text style={{ fontWeight: '600' }}>Adjuntar fotografías y/o videos</Text>
              </Col>
              <Col>
                <Text>En esta sección debe subir las siguientes fotografías, con un peso máximo de 10MG.</Text>
              </Col>
              <Col>
                <ul style={{ margin: '8px 8px' }}>
                  <li>Fotografías con los daños al vehículo asegurado considerando la placa patente.</li>
                </ul>
              </Col>
              <Col>
                <ul style={{ margin: '8px 8px' }}>
                  <li>Fotografías con los daños a terceros considerando la placa patente (en caso que haya terceros).</li>
                </ul>
              </Col>
            </Col>
            <Col style={{ width: '95%', marginTop: '46px' }}>
              <Table dataSource={tirdPhotosDocs} columns={uploadDocumentsColum} pagination={false} />
            </Col>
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

      <Modal
        closeIcon={
          <CloseOutlined
            onClick={handleCancelClose}
            style={{
              color: '#FF5F00',
              padding: '5px 5px',
              borderRadius: '6px',
              backgroundColor: 'rgba(255, 95, 0, 0.06)',
            }}
          />
        }
        open={openAddDocModal}
        footer={null}
        onCancel={handleCancelClose}
        width={500}
        maskClosable={false}
      >
        <Row style={{ marginLeft: '40px', marginRight: '70px' }}>
          <Col style={{ fontWeight: '600', fontSize: '18px', marginTop: '8px' }}>Adjuntar Documento</Col>
          <Col>Agregue el documento y asegúrese que toda la información este correcta. </Col>
        </Row>
        <Row style={{ marginLeft: '40px', marginRight: '70px', marginTop: '16px' }}>
          <span>Nombre</span>
          <Input value={nonmbreFile} onChange={(e) => setNombreFile(e.target.value)} style={{ backgroundColor: '#F5F5F5' }} />
          {nonmbreFile.length > 1 && nonmbreFile.length > 25 ? <span style={{ color: 'red' }}>Debe tener máximo 25 caracteres</span> : null}
        </Row>
        <Row
          align={'middle'}
          justify={'center'}
          style={{
            padding: '15px 30px',
            backgroundColor: '#FFFFFF',
            flexDirection: 'column',
            border: '1px solid #e0e0e0',
            marginLeft: '40px',
            marginRight: '70px',
            marginTop: '30px',
          }}
        >
          <Upload
            name="avatar"
            customRequest={() => {}}
            listType="picture"
            maxCount={1}
            fileList={[...fileList]}
            onChange={(e) => handleDocChange(e)}
            showUploadList={true}
            style={{ maxWidth: '150px' }}
          >
            <Row align={'middle'} justify={'center'} style={{ cursor: 'pointer' }}>
              <FileAddOutlined style={{ fontSize: '42px', color: '#969696' }} />
              <span style={{ color: '#969696' }}>Agregar archivo</span>
            </Row>
          </Upload>
          {tooBig ? <span style={{ color: 'red', marginTop: '16px' }}>Archivo supera los 10 MB</span> : null}
          {fiveFiles ? <span style={{ color: 'red', marginTop: '16px' }}>No se pueden agregar mas de 5 archivos adicionales</span> : null}
        </Row>
        <Row>
          <Button
            onClick={handleCancelClose}
            style={{
              width: '120px',
              borderRadius: '36px',
              border: '1px solid #FF5F00',
              color: '#FF5F00',
              backgroundColor: 'white',
              height: '38px',
              marginTop: '16px',
              marginLeft: '40px',
              marginRight: '25px',
            }}
          >
            Cancelar
          </Button>
          {fileList.length >= 1 && nonmbreFile.length > 1 && nonmbreFile.length <= 25 ? (
            <Button
              disabled={wrongFile}
              onClick={handleUploadAdditionalDoc}
              style={{
                width: '200px',
                borderRadius: '36px',
                color: 'white',
                backgroundColor: '#FF5F00',
                height: '38px',
                marginTop: '16px',
              }}
            >
              Cargar documento
            </Button>
          ) : null}
        </Row>
      </Modal>
    </>
  );
};
export default ManagementViewSixthForm;
