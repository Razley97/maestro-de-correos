import {
  ClearOutlined,
  CloseOutlined,
  DeleteOutlined,
  EllipsisOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  FileExcelOutlined,
  FileSearchOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { BlobProvider } from '@react-pdf/renderer';
import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  Divider,
  Dropdown,
  Form,
  Input,
  Menu,
  Modal,
  RadioChangeEvent,
  Row,
  Select,
  Spin,
  Table,
  Typography,
  Upload,
  UploadProps,
  message,
} from 'antd';
import dayjs from 'dayjs';
import 'dayjs/locale/es-mx'; // import locale
import * as customParseFormat from 'dayjs/plugin/customParseFormat'; // import plugin
import { isArray, isEmpty, isObject, values } from 'lodash';
import moment, { Moment } from 'moment';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactDragListView from 'react-drag-listview';
import { useDispatch, useSelector } from 'react-redux';
import { format, format as formatRut } from 'rut.js';
import { pruneEmpty } from '../../Helpers';
import useTableQuery from '../../Hooks/useTableQuery';
import ColumnIcon from '../../assets/icons/columnsIcon.png';
import orangeCircle from '../../assets/icons/orangeCircle.png';
import AppLayout from '../../components/AppLayout';
import Notifications from '../../components/Notifications';
import ResizableTitle from '../../components/ResizableTitle';
import SignatureDeclarations from '../../components/SignatureDeclaration/SignatureDeclarations';
import {
  assingAnalyst,
  createServiceOrderByDeviceId,
  exportClaims,
  findAllByClaimId,
  findAllClaimCauses,
  findAllClaimTypes,
  findAllLicenseClasses,
  findAllLicenseTypes,
  findAllRegions,
  findAllSignages,
  findComuneByRegionId,
  findSupervisor,
  getAllClaims,
  getAnalystList,
  getAnexoA,
  getClaimById,
  getClaimSeverities,
  getCoverageByDescription,
  getDescriptions,
  getFileByCode,
  getGpsStatus,
  getLossLocations,
  getLossTypes,
  getManagementCategories,
  getServiceOrderById,
  getServiceOrdersGuarante,
  getStatusReport,
  getUrlFileBase64FromPSS2,
  resendEmail,
  sendFirstPreventive,
  sendSecondPreventive,
  sendThirdPreventive,
  toggleDocState,
  unlinkOsRequest,
  updateClaimById,
  updateDocEntity,
  updateStatusByClaimId,
  uploadFile,
  validateRut,
  validateclient,
} from '../../requests/claims/index';
import { assignTheftToClaim, findTheftListByDeviceId } from '../../requests/theft';
import { saveUpdatedClaim } from '../../store/slices/claim-analysis/updateClaimSlice';
import { getDocUrl, isFilterActive } from '../../store/slices/claim-analysis/updateSiderSlice';
import Cuestionario from '../../utils/cuestionario_robo.pdf';
import MainDrawerView from './Components/BitacoraDrawer';
import BitacoraScreen from './Components/BitacoraScreen';
import CreateSinister from './Components/FormViews/CreateSinister';
import ManagementViewFifthForm from './Components/FormViews/FifthView';
import ManagementViewFirstForm from './Components/FormViews/FirstView';
import ManagementViewFourthForm from './Components/FormViews/FourthView';
import ManagementViewSecondForm from './Components/FormViews/SecondView';
import ManagementViewSeventhForm from './Components/FormViews/SeventhView';
import ManagementViewSixthForm from './Components/FormViews/SixthView';
import ManagementViewThirdForm from './Components/FormViews/ThirdView';
import GoBack from './Components/GoBack';
import { concatPhone, splitPhone } from './Components/Inputs/Form_Input_Phone/form_input_phone';
import ReassignAnalystModal from './Components/ReassignAnalystModal';
import UnlinkOsModal from './Components/UnlinkOsModal';
import './index.css';

dayjs.extend(customParseFormat);
dayjs.locale('es-mx');
const { RangePicker } = DatePicker;

let statusToUpdate = '';

const components = { header: { cell: ResizableTitle } };

export default function Dashboard() {
  //REDUX
  const claim = useSelector((state) => state.updateClaim.claim);
  const ThirdPartyInvolved = useSelector((state) => state.updateClaim.thirdPartyInvolved);
  const docURL = useSelector((state) => state.updateSider.selectedMenu.docURL);
  const showFilters = useSelector((state) => state.updateSider.selectedMenu.showFilters);
  const dispatch = useDispatch();

  const { Text } = Typography;
  const { Search } = Input;

  const { currentPage, pageSize, handlePaginationChange, query, setCurrentPage } = useTableQuery();
  const [filters, setFilters] = useState({});
  const [form] = Form.useForm();
  const [excelUrl, setExcelUrl] = useState();
  const [guarantee, setGuarantee] = useState([]);
  const [serviceOrderData, setServiceOrderData] = useState([]);
  const [formData, setFormData] = useState();
  const [filterLic, setFilterLic] = useState(formData?.driver?.licenseType?.name);
  const [inputValue, setInputValue] = useState('');
  const [signages, setSignages] = useState();
  const [selectedDateRange, setSelectedDateRange] = useState<Moment[]>([]);
  const [total, setTotal] = useState([]);
  const [claims, setClaims] = useState([]);
  const [checked, setChecked] = useState(['Analista']);
  const [warrantyClaim, setWarrantyClaim] = useState();
  const [bitacoraData, setBitacoraData] = useState();
  const [reportStatus, setReportStatus] = useState();
  const [identifier, setIdentifier] = useState('');
  const [reloadTable, setReloadTable] = useState(false);

  const [vehicleFound, setVehicleFound] = useState(false);
  const [reassing, setReassing] = useState();
  const [open, setOpen] = useState(false);
  const [blogRecord, setBlogRecord] = useState({ id: null });
  const [selectedClaimId, setSelectedClaimId] = useState(null);
  const [createdBlogId, setCreatedBlogId] = useState(null);
  const [loseType, setLoseType] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [unLinkModal, setUnLinkModal] = useState({
    show: false,
    claimId: null,
    loading: false,
  });
  const [modalStatusOpen, setModalStatusOpen] = useState(false);
  const [hasKeys, setHasKeys] = useState(false);
  const [openCreate, setOpenCreate] = useState(false);
  const [showForm, setShowForm] = useState('mainView');
  const [types, setTypes] = useState();
  const [causes, setCauses] = useState();
  const [blogEntry, setBlogEntry] = useState();
  const [licenseTypes, setLicenseTypes] = useState();
  const [licenseClasses, setLicenseClasses] = useState();
  const [causeId, setCauseId] = useState();
  const [descriptionName, setDescriptionName] = useState();
  const [fileListRut, setFileListRut] = useState();
  const [fileListLicense, setFileListLicense] = useState();
  const [getOsId, setGetOsId] = useState();
  const [totalLoss, setTotalLoss] = useState();
  const [lossLocations, setLossLocations] = useState();
  const [name, setName] = useState(formData?.declarant?.declarantFullName);
  const [rut, setRut] = useState(formatRut(formData?.driver?.identityNumber));
  const [telf, setTelf] = useState(formData?.declarant?.phoneNumber);
  const [coverages, setCoverages] = useState();
  const [analist, setAnalist] = useState();
  const [filteredOs, setFilteredOS] = useState();
  const [region, setRegion] = useState();
  const [commune, setCommune] = useState();
  const [gpsStatus, setGpsStatus] = useState();
  const [gps, setGps] = useState(filteredOs?.[0]?.hasGps);
  const [categories, setCategories] = useState([]);
  const [reload, setReload] = useState();
  const [downloadFile, setDownloadFile] = useState();
  const [analysts, setAnalysts] = useState([]);
  const [pickedAnalyst, setPickedAnalyst] = useState();
  const [putClaim, setPutClaim] = useState();
  const [sameData, setSameData] = useState(false);
  const [docType, setDocType] = useState();
  const [docType2, setDocType2] = useState();
  const [docNumber, setDocNumber] = useState();
  const [clientName, setClientName] = useState();
  const [anexoAUrl, setAnexoAUrl] = useState();
  const [rescueVehicle, setRescueVehicle] = useState();
  const [exceptional, setExceptional] = useState();
  const [docUrl, setDocUrl] = useState('');
  const [docRut, setDocRut] = useState();
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [licenseDoc, setLicenseDoc] = useState();
  const [selectedRegionId, setSelectedRegionId] = useState(null);
  const [loadingTable, setLoadingTable] = useState(false);
  const [emails, setEmails] = React.useState<string[]>(formData?.declarant?.emails);
  const [vehicleData, setVehicleData] = useState();
  const [selectedServiceOrder, setSelectedServiceOrder] = useState({});
  const [sinisterSeverities, setSinisterSeverities] = useState([]);
  const [circleStatus, setCircleStatus] = useState('INGRESADO');
  const [hasThirdPartyInfo, setHasThirdPartyInfo] = useState(formData?.thirdPartyInvolved?.thirdPartyInformationAvailable);
  const [loading, setLoading] = useState(false);
  const [allSupervisors, setAllSupervisors] = useState();
  const [osModalOpen, setOsModalOpen] = useState(false);
  const [docType3, setDocType3] = useState();
  const [hasCourtDate, setHasCourtDate] = useState();
  const [fileListAlkol, setFileListAlkol] = useState();
  const [alkolDoc, setAlkolDoc] = useState();
  const [validLicense, setValidLicense] = useState();
  const [reloadDocs, setReloadDocs] = useState(false);
  const [loadingButton, setLoadingButton] = useState(false);
  const [showDenuncia, setShowDenuncia] = useState(false);
  const [reloadStatus, setReloadStatus] = useState(false);
  const [showReason, setShowReason] = useState(false);
  const [rejectionReason, setRejectionReason] = useState();
  const [oSSelect, setOsSelect] = useState('');
  const [foundReport, setFoundReport] = useState(false);
  const [emailsStepOne, setEmailsStepOne] = useState();
  const [emailsStepTwo, setEmailsStepTwo] = useState();
  const [isRutValid, setIsRutValid] = useState();
  const [searchingRut, setSearchingRut] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [pdf, setPdf] = useState(false);
  const [personOrVehicle, setPersonOrVehicle] = useState(false);
  const [noFilters, setNoFilters] = useState(false);
  const [blogTotal, setBlogTotal] = useState();
  const [blogPage, setBlogPage] = useState();
  const userData = useSelector((state: any) => state?.userData?.user);
  const userData2 = useSelector((state: any) => state?.userData);
  const [theftNotification, setTheftNotification] = useState(false);
  const [theftIdItems, setTheftIdItems] = useState();
  const [theftPayload, setTheftPayload] = useState();
  const [ptDescription, setPtDescription] = useState();
  const [loadingSelector, setLoadingSelector] = useState(false);
  const [clean, setClean] = useState(false);
  const [loadingOnResend, setLoadingOnResend] = useState(false);
  const [loadingOnStatusChange, setLoadingOnStatusChange] = useState(false);
  const [loadingPreventiveOne, setLoadingPreventiveOne] = useState(false);
  const [loadingPreventiveTwo, setLoadingPreventiveTwo] = useState(false);
  const [loadingPreventiveThird, setLoadingPreventiveThird] = useState(false);

  const expandibleColumns = [
    {
      title: <span className="dragHandler">ID</span>,
      dataIndex: 'shortId',
      key: 'shortId',
      width: 100,
      sorter: {
        compare: (a: any, b: any) => a?.shortId?.localeCompare(b?.shortId),
      },
    },
    {
      title: <span className="dragHandler">Estado</span>,
      dataIndex: 'claimStatus',
      key: 'claimStatus',
      width: 150,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <span>{record?.claimStatus?.name}</span>,
    },
    {
      title: <span className="dragHandler">Patente</span>,
      dataIndex: 'deviceId',
      key: 'deviceId',
      width: 100,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <span>{record?.vehicle?.deviceId}</span>,
    },

    {
      title: <span className="dragHandler">Fecha de siniestro</span>,
      dataIndex: 'claimDate',
      key: 'claimDate',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span>{`${record?.claimDate ? moment(record?.claimDate).format('DD/MM/YYYY') : '-'} ${record?.claimTime ? record?.claimTime : '-'}`}</span>
      ),
    },
    {
      title: <span className="dragHandler">Fecha de declaración</span>,
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span>{`${moment(record?.createdAt.slice(0, 10)).format('DD/MM/YYYY')} ${moment(record?.createdAt).format('HH:mm:ss')}`}</span>
      ),
    },
    {
      title: <span className="dragHandler">Fecha documento obligatorio</span>,
      dataIndex: 'lastDocumentDate',
      key: 'lastDocumentDate',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => a?.lastDocumentDate?.localeCompare(b?.lastDocumentDate),
      },
      render: (text, record) => (
        <div>{record?.lastDocumentDate === null ? 'No disponible' : moment(record?.lastDocumentDate).format('DD/MM/YYYY HH:mm:ss')}</div>
      ),
    },
    {
      title: <span className="dragHandler">Analista</span>,
      dataIndex: 'analyst',
      key: 'analyst',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <div>{record?.user?.fullname}</div>,
    },

    {
      title: <span className="dragHandler">Tipo de siniestro</span>,
      dataIndex: 'claimType',
      key: 'claimType',
      width: 180,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <div>{record?.claimCause?.claimType?.name}</div>,
    },
    {
      title: <span className="dragHandler">Acción</span>,
      dataIndex: 'action',
      key: 'Accion',
      width: 100,
      align: 'center',
      render: (text, record) => {
        return (
          <Dropdown overlay={renderMenu(record)} placement="bottomLeft">
            <Button
              style={{
                border: '1px solid rgba(255, 95, 0, 1)',
                borderRadius: '100%',
                padding: 0,
                width: '30px',
                height: '30px',
              }}
            >
              <EllipsisOutlined style={{ color: 'rgba(255, 95, 0, 1)' }} />
            </Button>
          </Dropdown>
        );
      },
    },
  ];

  const [columns, setColumns] = useState(expandibleColumns);

  const onDragEnd = (fromIndex, toIndex) => {
    setColumns((prev) => {
      const nextColumns = [...prev];
      const item = nextColumns.splice(fromIndex, 1)[0];
      nextColumns.splice(toIndex, 0, item);
      return nextColumns;
    });
  };

  const handleResize = (size, index) => {
    setColumns((prev) => {
      const nextColumns = [...prev];
      nextColumns[index] = {
        ...nextColumns[index],
        width: size.width,
      };
      return nextColumns;
    });
  };

  const tableColumns = columns.map((col, index) => ({
    ...col,
    onHeaderCell: (column) => ({
      width: column.width,
      onResize: (e, { size }) => handleResize(size, index),
    }),
  }));

  const handleOpenTheft = async (record) => {
    setPutClaim(record);
    setTheftNotification(true);
    try {
      const { data } = await findTheftListByDeviceId(record?.vehicle?.deviceId);
      setTheftIdItems(data?.items);
      console.log(data, 'dataaaafromtheft');
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (statusToUpdate === 'NO ACOGIDO' || statusToUpdate === 'NULO') {
      setShowReason(true);
    } else {
      setShowReason(false);
    }
  }, [statusToUpdate]);

  const uploadProp: UploadProps = {
    name: 'file',
    action: 'https://d619k35ef6.execute-api.us-east-1.amazonaws.com/dev/api/v1/pss-bff-protected/claims/documents/',
  };

  const handleAnalystChange = (value) => {
    setPickedAnalyst(value);
  };

  const handleUnLinkOs = async () => {
    setUnLinkModal({ ...unLinkModal, loading: true });
    try {
      const response = await unlinkOsRequest(unLinkModal?.claimId ?? '');

      if (response.status === 201) {
        Notifications.success('', 'Se ha liberado la OS exitosamente');
      }
    } catch (error) {
      console.error('handleUnLinkOs error', error);
      if (error?.status === 422) {
        Notifications.error('', 'La declaración de siniestro, no tiene una OS asignada');
      } else {
        Notifications.error('', 'En este momento no es posible liberar la OS, por favor intente más tarde.');
      }
    } finally {
      setSearchingRut(false);
      setUnLinkModal({ show: false, claimId: null, loading: false });
    }
  };

  const getName = (e) => {
    e.preventDefault();
    setName(e.target.value);
  };

  const getTelf = (e) => {
    e.preventDefault();
    setTelf(e.target.value);
  };

  const getRut = (e) => {
    setRut(e.target.value);
  };

  const handleExportExcel = async () => {
    try {
      const { data } = await exportClaims(query, filters);
      setExcelUrl(data);
    } catch (error) {
      console.error(error);
    } finally {
      setTimeout(() => {
        document?.getElementById('thebutton')?.click();
      }, 2000);
    }
  };

  const showModal = async (record: any) => {
    setSelectedClaimId(record?.id);
    setReassing(record);
    setIsModalOpen(true);
  };

  const handleRegionChange = (value) => {
    setSelectedRegionId(value);
    form.setFieldsValue({ commune: null });
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setReassing({});
  };

  const handleCloseStatus = () => {
    setModalStatusOpen(false);
    setOsSelect('');
  };

  const hadleOpenStatus = () => {
    setModalStatusOpen(true);
  };

  const onVehicleFound = (e: RadioChangeEvent) => {
    setVehicleFound(e.target.value);
  };

  const onDenuncia = async (e: RadioChangeEvent) => {
    setShowDenuncia(e.target.value);
    dispatch(
      saveUpdatedClaim(
        getRequestData(
          {
            hasAPoliceReport: e.target.value,
          },
          claim
        )
      )
    );
  };

  const handleFilters = (key: string, value: any): void => {
    setFilters((prevValue: { [key: string]: any }) => ({
      ...prevValue,
      [key]: value,
    }));
  };

  const [expandTable, setExpandTable] = useState(false);

  const handleClearFilters = () => {
    dispatch(isFilterActive({ showFilters: false }));
    setCircleStatus('');
    setFilters({});
    setInputValue('');
    setSelectedDateRange([]);
  };

  const handleSearch = (value: string): void => {
    setCurrentPage(1);
    handleFilters('search', inputValue ?? value);
  };

  const handleSinisterType = (value: string): void => {
    setCurrentPage(1);
    handleFilters('claimType', value);
  };

  const handleEmails = (value) => {
    emailsStepOne?.includes(value) ? emailsStepOne?.pop() : setEmailsStepOne(value);

    dispatch(saveUpdatedClaim(getRequestData({ declarantEmail: value }, claim)));
    console.log(value);
  };

  const handleDriverEmails = (value) => {
    emailsStepTwo?.includes(value) ? emailsStepTwo?.pop() : setEmailsStepTwo(value);

    dispatch(saveUpdatedClaim(getRequestData({ driverEmail: value }, claim)));
  };

  const submitStatus = async (values) => {
    setLoadingOnStatusChange(true);
    setReloadStatus(true);
    const updateObj = {
      statusName: values?.status,
      rejectionReason: values?.rejectionReason,
    };

    /*  if (updateObj.) {
 
     } */

    const updateWithRejection = {
      statusName: statusToUpdate,
      rejectionReason: rejectionReason,
    };

    if (values.status === 'NO ACOGIDO' || statusToUpdate === 'NULO') {
      try {
        const { data } = await updateStatusByClaimId(putClaim?.id, updateWithRejection);
        console.log(data, 'DATA ON UPDATE');
        setLoadingOnStatusChange(false);
        handleCloseStatus();
        Notifications.success('', `Se ha actualizado el estado del siniestro a ${updateObj?.statusName} exitosamente`);
      } catch (error) {
        setLoadingOnStatusChange(false);
        if (error.status === 503) {
          Notifications.error(`Ocurrio un error en la plataforma 365`, 'por favor intente mas tarde.');
        }

        if (error.status === 422) {
          Notifications.error(`Para hacer este cambio de estado`, 'es necesario que estén cargados todos los documentos obligatorios');
        }
        if (error.status === 401) {
          Notifications.error('Error al cambiar', 'No tienes los permisos suficientes para realizar esta acción.');
        }

        console.error(error);
      } finally {
        setReloadStatus(false);
      }
    }

    try {
      const { data } = await updateStatusByClaimId(putClaim?.id, updateObj);
      console.log(data, 'DATA ON UPDATE');
      setLoadingOnStatusChange(true);
      handleCloseStatus();
      Notifications.success('', `Se ha actualizado el estado del siniestro a ${updateObj?.statusName} exitosamente`);

      setOsSelect('');
    } catch (error) {
      setLoadingOnStatusChange(false);
      if (error.status === 401) {
        Notifications.error('Error al cambiar', 'No tienes los permisos suficientes para realizar esta acción.');
      }

      if (error.status === 503) {
        Notifications.error(`Ocurrio un error en la plataforma 365`, 'por favor intente mas tarde.');
      }

      if (error.status === 422) {
        Notifications.error(`Para hacer este cambio de estado`, 'es necesario que estén cargados todos los documentos obligatorios');
      }
      console.error('submitStatus error: ', error);
    } finally {
      setLoadingOnStatusChange(false);
      setReloadStatus(false);
      try {
        console.log('putClaim :>> ', putClaim);
        const { data } = await getClaimById(putClaim?.id);
        setFormData(data);
        setGetOsId(claim?.serviceOrder?.osId || undefined);
        dispatch(
          saveUpdatedClaim({
            ...claim,
            thirdPartyInvolved: data?.thirdPartyInvolved,
          })
        );
        setVehicleData(putClaim?.vehicle);

        return data;
      } catch (error) {
        console.error(error);
      }

      try {
        const { data } = await getFileByCode(putClaim?.id, 'LIC');
        console.log(data, ' lic');
        setLicenseDoc(data);
      } catch (error) {
        console.error(error);
      }

      try {
        const { data } = await getFileByCode(putClaim?.id, 'DOCID');
        console.log(data, ' docid');
        setDocRut(data);
      } catch (error) {
        console.error(error);
      }
      try {
        const { data } = await getFileByCode(putClaim?.id, 'ALC');
        console.log(data, ' docid');
        setAlkolDoc(data);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handleSupervisor = (value: string): void => {
    setCurrentPage(1);
    handleFilters('contractSupervisor', value);
  };

  const handleReclamation = (value: string): void => {
    setCurrentPage(1);
    handleFilters('claimWarranty', value);
  };

  const handleClaimStatusFilter = (value: string): void => {
    dispatch(isFilterActive({ showFilters: true }));
    setCircleStatus(value);
    setCurrentPage(1);
    handleFilters('claimStatus', value);
  };

  const handleAnalist = (value: string): void => {
    console.log(value, 'VALUE');
    setCurrentPage(1);
    handleFilters('analystId', value);
  };

  const handleDateRangeChange = (dates: Moment[], dateStrings: [string, string]) => {
    setSelectedDateRange(dates);
    handleFilters('startDate', dates?.[0]?.format('DD-MM-YYYY').toString());
    handleFilters('endDate', dates?.[1]?.format('DD-MM-YYYY').toString());
  };

  const onHasKeyChange = (e: RadioChangeEvent) => {
    setHasKeys(e.target.value);
  };

  const lossDeclarationChange = (value) => {
    console.log(values);
    form.setFieldsValue({ lossLocation: null });
  };

  const onFoundReportChange = (e: RadioChangeEvent) => {
    setFoundReport(e.target.value);
    dispatch(
      saveUpdatedClaim(
        getRequestData(
          {
            foundvehiclereport: e.target.value,
          },
          claim
        )
      )
    );
  };

  const onThirdPartyChange = (e: RadioChangeEvent) => {
    setHasThirdPartyInfo(e.target.value);
  };

  const handleOsChange = (value: any) => {
    setGetOsId(value);
    setOsModalOpen(true);
  };

  const handleOsModalOk = async () => {
    setReloadDocs(false);
    setLoadingButton(true);
    try {
      const {
        osTypeDescription,
        customerName,
        customerIdentityNumber,
        contractSupervisor,
        claimWarranty,
        damageDetails,
        insuranceCompanyClaimId,
        osGroup,
        osId,
      } = filteredOs[0];

      await updateClaimById(putClaim?.id, {
        serviceOrder: {
          osId,
          osGroup,
          customerName,
          damageDetails,
          contractSupervisor,
          claimWarranty,
          insuranceCompanyClaimId,
          customerRut: customerIdentityNumber || '',
        },
      });
      setLoadingButton(false);
      setOsModalOpen(false);
      setGetOsId(formData?.serviceOrder?.osId);
      setReloadDocs(true);
    } catch (error) {
      setLoadingButton(false);
      if (error?.status === 401) return message.error('No tienes los permisos suficientes para realizar esta acción.');
      if (error?.status === 409) return message.error('La OS que intentas asignar ya se encuentra asociada a un siniestro');
      message.error('No es posible agregar la OS seleccionada, si el incidente continua comunicarse con equipo soporte Gama');
    }
  };

  const handleOsModalCancel = () => {
    form.setFieldValue('osServiceId', null);
    setFormData((formData) => {
      return { ...formData, osId: null };
    });
    setOsModalOpen(false);
  };

  useEffect(() => {
    const filterOsById = () => {
      const filteredArr = serviceOrderData?.filter((item) => item.osId === getOsId);

      setFilteredOS(filteredArr);
    };
    filterOsById();
  }, [getOsId, reloadDocs]);

  useEffect(() => {
    if (showFilters && circleStatus === 'INGRESADO') {
      handleFilters('claimStatus', 'INGRESADO');
      // setCircleStatus('INGRESADO');
    } else {
      // setCircleStatus('');
      // handleFilters('claimStatus', '');
    }
  }, [showFilters]);

  useEffect(() => {
    const getClaims = async () => {
      setLoadingTable(true);
      try {
        const { data } = await getAllClaims(query, filters);
        setTotal(data?.count);
        setClaims(data?.claims.map((claim: any) => ({ ...claim, key: Math.random() })));

        setLoadingTable(false);
      } catch (error) {
        console.error(error);
        setLoadingTable(false);
      }
    };

    getClaims();
  }, [query, filters, reloadTable]);

  const handleTheftCancel = () => {
    setTheftNotification(false);
    form.setFieldsValue({ theftId: null });
  };

  const assignAnalist = async () => {
    console.log(reassing);
    setReloadTable(true);
    const findAnalystById = analysts.find((item) => item.id === pickedAnalyst);
    console.log(findAnalystById, ' by id');
    try {
      const analystObj = {
        analystId: pickedAnalyst,
        claimId: selectedClaimId,
      };
      const { data } = await assingAnalyst(analystObj);
      setReloadTable(false);
      handleCancel();
      Notifications.success(`Se ha reasignado a ${findAnalystById?.fullname}`, `El ID ${reassing?.shortId}  exitosamente`);
      setReassing({});
    } catch (error) {
      if (error.status === 401) {
        Notifications.error('Error al asignar', 'No tienes los permisos suficientes para realizar esta acción.');
      } else {
        Notifications.error(
          `Error`,
          `Ha ocurrido un error al procesar tu solicitud, si el incidente continua por favor comunicarse con el equipo de soporte Gama.`
        );
      }
      console.error(error);
    } finally {
      setReloadTable(false);
    }
  };

  const onChangeLicense = (value) => {
    const licenseNameById = licenseTypes?.licenseTypes?.find((item) => item.id === value);
    setFilterLic(licenseNameById?.name);
    form.setFieldsValue({ licenseClass: null });
  };

  useEffect(() => {
    const getAllLicenseTypes = async () => {
      try {
        const { data } = await findAllLicenseTypes();
        setLicenseTypes(data);
      } catch (error) {
        console.error(error);
      }
    };
    const getAllLicenseClasses = async () => {
      try {
        const { data } = await findAllLicenseClasses();
        setLicenseClasses(data);
      } catch (error) {
        console.error(error);
      }
    };

    const getAllLossTypes = async () => {
      try {
        const { data } = await getLossTypes();
        setTotalLoss(data);
      } catch (error) {
        console.error(error);
      }
    };

    const getAllLocations = async () => {
      try {
        const { data } = await getLossLocations();
        setLossLocations(data);
      } catch (error) {
        console.error(error);
      }
    };
    const getAllCategories = async () => {
      try {
        const { data } = await getManagementCategories();
        setCategories(data);
      } catch (error) {
        console.error(error);
      }
    };

    const getAnalysts = async () => {
      try {
        const { data } = await getAnalystList();
        setAnalysts(data);
      } catch (error) {
        console.error(error);
      }
    };

    const getGuarantee = async () => {
      try {
        const { data } = await getServiceOrdersGuarante();
        setGuarantee(data);
      } catch (error) {
        console.error(error);
      }
    };

    const findSupervisors = async () => {
      try {
        const { data } = await findSupervisor();
        console.log(data, 'data');
        setAllSupervisors(data);
      } catch (error) {
        console.error(error);
      }
    };

    const getSeverities = async () => {
      try {
        const { data } = await getClaimSeverities();
        setSinisterSeverities(data);
      } catch (error) {
        console.error(error);
      }
    };

    getGuarantee();
    getAllCategories();
    getAllLocations();
    getAllLossTypes();

    getAllLicenseTypes();
    getAllLicenseClasses();
    getAnalysts();
    getSeverities();
    findSupervisors();
  }, []);

  useEffect(() => {
    const getStatus = async () => {
      try {
        const { data } = await getStatusReport(filters);
        setReportStatus(data);
      } catch (error) {
        console.error(error);
      }
    };
    getStatus();
  }, [reloadStatus, filters]);

  const onSubmitTheft = async (values) => {
    setReloadTable(false);
    const theftObj = {
      claimId: putClaim?.id,
      theftId: values?.theftId,
    };
    console.log(values, 'values');
    try {
      const { data } = await assignTheftToClaim(theftObj);
      setReloadTable(true);
      handleTheftCancel();
      Notifications.success(`Asignación exitosa`, `Se ha asignado el ID exitosamente.`);

      form.setFieldsValue({ theftId: null });
      console.log(data, 'dataaaa');
    } catch (error) {
      setReloadTable(false);
      if (error.status === 422) {
        Notifications.error(`Error al asignar`, `La patente del siniestro no corresponde a la declarada en el aviso de robo.`);
      } else if (error.status === 406) {
        Notifications.error(`Error al asociar`, `No puede asociar un aviso de robo a un siniestro de DAÑO o DAÑO A TERCEROS.`);
      } else if (error.status === 401) {
        Notifications.error('Error al asociar', `No tienes los permisos necesarios para realizar esa acción.`);
      } else {
        Notifications.error(
          `Error`,
          `Ha ocurrido un error al procesar tu solicitud, si el incidente continua por favor comunicarse con el equipo de soporte Gama.`
        );
      }

      console.error(error);
    }
  };

  const showDrawer = async (record: any) => {
    setOpen(true);
    setSelectedClaimId(record.id);
    setBlogRecord(record);
    setBitacoraData(record);
    try {
      const { data } = await getClaimById(record?.id);
      setFormData(data);
      setGetOsId(claim?.serviceOrder?.osId || undefined);
      dispatch(
        saveUpdatedClaim({
          ...claim,
          thirdPartyInvolved: data?.thirdPartyInvolved,
        })
      );
      setVehicleData(record.vehicle);
      return data;
    } catch (error) {
      console.error(error);
    }

    try {
      const { data } = await getFileByCode(record?.id, 'LIC');
      console.log(data, ' lic');
      setLicenseDoc(data);
    } catch (error) {
      console.error(error);
    }

    try {
      const { data } = await getFileByCode(record?.id, 'DOCID');
      console.log(data, ' docid');
      setDocRut(data);
    } catch (error) {
      console.error(error);
    }
    try {
      const { data } = await getFileByCode(record?.id, 'ALC');
      console.log(data, ' docid');
      setAlkolDoc(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleBlogPageChange = (page, pageSize) => {
    setBlogPage(page);
    console.log(page, 'page', pageSize, 'pagesizeeeeeeeeeeeeeeeeeeeeeee');
  };

  useEffect(() => {
    if (selectedClaimId) {
      const getBlogsEntry = async () => {
        try {
          const { data } = await findAllByClaimId(selectedClaimId, blogPage);
          const parsedHtmlObjects = data?.blogs.map((obj) => {
            const parser = new DOMParser();
            const htmlDocument = parser.parseFromString(obj?.observation, 'text/html');
            const bodyContent = htmlDocument.body.innerHTML;
            return { id: obj.id, html: bodyContent, username: obj.username, createdAt: obj.createdAt };
          });

          setBlogTotal(data?.count);
          setBlogEntry(parsedHtmlObjects);
        } catch (error) {
          console.error(error);
        }
      };
      getBlogsEntry();
    }
  }, [selectedClaimId, showForm, blogRecord, createdBlogId, blogPage]);

  const showCreateServiceOrder = () => {
    setOpenCreate(true);
  };

  const onClose = () => {
    setOpen(false);
  };

  const closeCreateServiceOrder = () => {
    setOpenCreate(false);
  };

  interface ColumnType {
    title: string;
    dataIndex: string;
    key: string;
    sorter?: {
      compare: (a: any, b: any) => any;
    };
    align?: 'left' | 'right' | 'center';
    render?: (text: any, record: any) => React.ReactNode;
  }

  const onChange = (e: any) => {
    console.log(e, 'e checkbox');
    setChecked(e);
  };

  const onIdentifierChange = (e: RadioChangeEvent) => {
    setIdentifier(e.target.value);
  };

  const handleLoseType = async (value: string) => {
    setLoseType(value);
    try {
      const { data } = await getDescriptions(value);
      setPtDescription(data);
      console.log(data, 'data');
    } catch (error) {
      console.error(error);
    }

    form.setFieldsValue({ lossDescription: null, createDescriptionPt: null });
  };

  const onGpsChange = (e: RadioChangeEvent) => {
    setGps(e.target.value);
  };

  const onCourtChange = (e: RadioChangeEvent) => {
    setHasCourtDate(e.target.value);
  };

  const handleRutSearch = async (value) => {
    setSearchingRut(true);
    try {
      const { data } = await validateRut(value?.replace(/\./g, ''), formData?.vehicle?.deviceId);
      console.log(data, 'data');
      if (data) {
        try {
          const { data } = await validateclient(value?.replace(/\./g, ''));
          console.log(data, 'data');
          form.setFieldsValue({ clientCustomerName: data?.Nombre_Cliente });
        } catch (error) {
          console.error(error);
        }
      }
      setIsRutValid('true');
    } catch (error) {
      console.error(error);
      if (error?.data?.codigo_respuesta === 404) {
        setIsRutValid('false');
      }
    } finally {
      setSearchingRut(false);
    }
  };

  useEffect(() => {
    // const licenseValidityStartDate = formData?.driver?.licenseValidityStartDate
    //   ? moment(
    //       formData?.driver?.licenseValidityStartDate,
    //       "YYYY-MM-DD"
    //     ).toISOString()
    //   : moment().toISOString();
    // const licenseValidityEndDate = formData?.driver?.licenseValidityEndDate
    //   ? moment(
    //       formData?.driver?.licenseValidityEndDate,
    //       "YYYY-MM-DD"
    //     ).toISOString()
    //   : moment().toISOString();

    const formDataObj = {
      osServiceId: formData?.serviceOrder?.osId ?? '',
      osGroup: 'Siniestro',
      createOsGroup: 'Siniestro',
      osDeviceId: formData?.vehicle?.deviceId,
      //info vehicle OS
      shortId: formData?.shortId,
      deviceId: formData?.vehicle?.deviceId,
      brand: formData?.vehicle?.brand,
      model: formData?.vehicle?.model,
      year: formData?.vehicle?.year,
      policyNumber: filteredOs?.[0]?.policyNumber ?? '-',
      prime: filteredOs?.[0]?.prime ?? '-',
      deductible: filteredOs?.[0]?.deductible ?? '-',

      //paso1
      declarantFullName: sameData ? formData?.declarant?.customerName : formData?.declarant?.declarantFullName,
      declarantPhoneNumber: splitPhone(formData?.declarant?.phoneNumber),
      declarantEmail: formData?.declarant?.emails || [],
      declarantDocumentType: formData?.declarant?.identifierType,

      declarantIdentityNumber:
        formData?.declarant?.identifierType === 'rut'
          ? format(formData?.declarant?.declarantIdentityNumber)
          : formData?.declarant?.declarantIdentityNumber,
      clientDocumentType: 'rut',
      clientDocumentNumber:
        formData?.declarant?.customerIdentifierType === 'rut'
          ? format(formData?.declarant?.customerIdentityNumber)
          : formData?.declarant?.customerIdentityNumber,
      clientCustomerName: formData?.declarant?.customerName,
      customerIdentifierType: formData?.declarant?.customerIdentifierType,

      //paso 2
      documentType: formData?.driver?.identifierType,
      driverEmail: formData?.driver?.emails,
      driverIdentityNumber:
        formData?.driver?.identifierType === 'rut' ? formatRut(formData?.driver?.identityNumber) : formData?.driver?.identityNumber,
      driverFullName: formData?.driver?.fullName,
      driverPhoneNumber: splitPhone(formData?.driver?.phoneNumber),
      licenseType: formData?.driver?.licenseType?.id,
      licenseClass: formData?.driver?.licenseClass?.id,
      isConsideredGuilty: formData?.driver?.isConsideredGuilty,
      hasValidLicense: formData?.driver?.hasValidLicense,
      uploadLicense: '',
      licenseValidityStartDate: formData?.driver?.licenseValidityStartDate?.includes('1969')
        ? null
        : formData?.driver?.licenseValidityStartDate
          ? dayjs(formData?.driver?.licenseValidityStartDate, 'YYYY-MM-DD', true)
          : null,
      licenseValidityEndDate: formData?.driver?.licenseValidityEndDate?.includes('1969')
        ? null
        : formData?.driver?.licenseValidityEndDate
          ? dayjs(formData?.driver?.licenseValidityEndDate, 'YYYY-MM-DD', true)
          : null,
      //paso 3

      claimDate: formData?.claimDate ? dayjs(formData?.claimDate, 'YYYY-MM-DD', true) : null,
      claimTime: formData?.claimTime,
      sinisterAddress: formData?.address?.streetAndNumber,
      region: formData?.address?.commune?.region?.id,
      commune: formData?.address?.commune?.id,
      city: formData?.address?.city,
      hasAPoliceReport: formData?.hasAPoliceReport,
      alcoholTestedConducted: formData?.policeReport?.alcoholTestConducted,
      injuriesOcurred: formData?.policeReport?.InjuriesOcurred,
      alcoholTesteFiles: '',
      policeIdentityNumber: formData?.policeReport?.policeStationReference,
      declarationDate: formData?.policeReport?.reportDate?.includes('1969')
        ? null
        : formData?.policeReport?.reportDate
          ? dayjs(formData?.policeReport?.reportDate, 'YYYY-MM-DD', true)
          : null,
      policeReportNumber: formData?.policeReport?.policeReportNumber,
      hasACourtDate: formData?.policeReport?.hasACourtDate,
      licenseRetained: formData?.policeReport?.hasARetainedLicense,

      //paso 4

      description: formData?.description,
      vehicleDamageComponents: formData?.vehicleDamageComponents,
      additionalNotes: formData?.additionalNotes,
      sinisterType: formData?.claimCause?.claimType?.id,
      sinisterCause: formData?.claimCause?.name === 'No aplica' ? null : formData?.claimCause?.id,
      accidentCause: formData?.signages?.map((item) => item.id),

      //paso 5

      /* propertyInvolved: formData?.thirdPartyInvolved?.propertyInvolved, */
      propertyInvolved: formData?.thirdPartyInvolved?.propertyInvolved,
      peopleInjured: formData?.thirdPartyInvolved?.peopleInjured,
      thirdPartyInformationAvailable: formData?.thirdPartyInvolved?.thirdPartyInformationAvailable,
      thirdPartyInvolved: ThirdPartyInvolved.id !== null ? ThirdPartyInvolved : formData?.thirdPartyInvolved,
      //paso 7
      sinisterTypeSeven: formData?.totalLossAnalysis?.lossType,
      os_group_seven: filteredOs?.[0]?.osGroup ?? 'No disponible',
      claimWarranty: filteredOs?.[0]?.claimWarranty ?? formData?.serviceOrder?.claimWarranty,
      customer_identity_number_seven: filteredOs?.[0]?.customerIdentityNumber,
      customer_name_seven: filteredOs?.[0]?.customerName,
      contractSuperVisor: filteredOs?.[0]?.contractSupervisor,
      insuranceCompanyClaimId: filteredOs?.[0]?.insuranceCompanyClaimId ?? formData?.serviceOrder?.insuranceCompanyClaimId,
      workshopEntryDateSeven: formData?.serviceOrder?.workshopDepartureDate?.includes('1969')
        ? null
        : formData?.serviceOrder?.workshopDepartureDate
          ? dayjs(formData?.serviceOrder?.workshopDepartureDate, 'YYYY-MM-DD', true)
          : null,

      workshopDepartureDateSeven: formData?.serviceOrder?.workshopDepartureDate?.includes('1969')
        ? null
        : formData?.serviceOrder?.workshopDepartureDate
          ? dayjs(formData?.serviceOrder?.workshopDepartureDate, 'YYYY-MM-DD', true)
          : null,
      daysInWorkshopSeven: formData?.serviceOrder?.daysInWorkshop ?? 0,
      claimCost: formData?.serviceOrder?.claimCost ?? 0,
      damageDetailsSeven: filteredOs?.[0]?.damageDetails ?? formData?.serviceOrder?.damageDetails,
      hasGps: formData?.totalLossAnalysis?.hasGps,
      gpsCompany: formData?.totalLossAnalysis?.gpsCompany,
      gpsStatus: formData?.totalLossAnalysis?.gpsStatus,
      sendManagement: formData?.totalLossAnalysis?.lossManage,
      stealMandate: formData?.totalLossAnalysis?.reportedTheft,
      hasKeys: formData?.totalLossAnalysis?.hasKeys,
      keyReceptionDate: formData?.totalLossAnalysis?.dateKeysReceived?.includes('1969')
        ? null
        : formData?.totalLossAnalysis?.dateKeysReceived
          ? dayjs(formData?.totalLossAnalysis?.dateKeysReceived, 'YYYY-MM-DD', true)
          : null,
      keyReceiverName: formData?.totalLossAnalysis?.receptorKeysName,
      foundVehicle: formData?.totalLossAnalysis?.foundVehicle,
      foundDate: formData?.totalLossAnalysis?.foundVehicleDate?.includes('1969')
        ? null
        : formData?.totalLossAnalysis?.foundVehicleDate
          ? dayjs(formData?.totalLossAnalysis?.foundVehicleDate, 'YYYY-MM-DD', true)
          : null,

      //gestion general
      createLegalCase: formData?.generalManagement?.createLegalCase,
      sinisterCategorySeven: formData?.generalManagement?.claimCategory,
      firstSentEmailDate: formData?.generalManagement?.mailSendingDate1
        ? moment(formData?.generalManagement?.mailSendingDate1).format('DD-MM-YYYY HH:mm:ss')
        : 'No disponible',
      secondSentEmailDate: formData?.generalManagement?.mailSendingDate2
        ? moment(formData?.generalManagement?.mailSendingDate2).format('DD-MM-YYYY HH:mm:ss')
        : 'No disponible',
      thirdSentEmailDate: formData?.generalManagement?.mailSendingDate3
        ? moment(formData?.generalManagement?.mailSendingDate3).format('DD-MM-YYYY HH:mm:ss')
        : 'No disponible',
      excepcionalGet: formData?.generalManagement?.isReceivedExceptionally,
      excepcionalGetOthers: formData?.generalManagement?.receivedExceptionallyNote ?? null,
      racNumber: formData?.generalManagement?.racReservationNumber,
      driverAuthorized: formData?.generalManagement?.authorizedDriver,
      retire_rescue_vehicles: formData?.generalManagement?.rescuedVehicle,
      rescueDate: formData?.generalManagement?.rescuedVehicleDate?.includes('1969')
        ? null
        : formData?.generalManagement?.rescuedVehicleDate
          ? dayjs(formData?.generalManagement?.rescuedVehicleDate, 'YYYY-MM-DD', true)
          : null,
      rescueSite: formData?.generalManagement?.rescuedVehicleLocation,
      lossDescription: formData?.totalLossAnalysis?.lossDescription,
      sevenCoverage: formData?.totalLossAnalysis?.coverage,
      lossDeclaredDate: formData?.totalLossAnalysis?.lossDeclaredDate?.includes('1969')
        ? null
        : formData?.totalLossAnalysis?.lossDeclaredDate
          ? dayjs(formData?.totalLossAnalysis?.lossDeclaredDate, 'YYYY-MM-DD', true)
          : null,
      lossLocation: formData?.totalLossAnalysis?.lossLocation,
      juryName: formData?.policeReport?.judicialCourt?.name,
      foundVehicleReport: formData?.totalLossAnalysis?.foundVehicleReport,
      foundVehicleReportSentBy: formData?.totalLossAnalysis?.foundVehicleReportSentby,
      courtDate: formData?.policeReport?.judicialCourt?.citationDate?.includes('1969')
        ? null
        : formData?.policeReport?.judicialCourt?.citationDate
          ? dayjs(formData?.policeReport?.judicialCourt?.citationDate, 'YYYY-MM-DD', true)
          : null,
    };

    form.setFieldsValue(formDataObj);
    const setDataInStore = getRequestData(formDataObj, formDataObj);
    dispatch(saveUpdatedClaim({ ...claim, ...setDataInStore }));
    setCauseId(formData?.claimCause?.claimType?.id);
    setSelectedRegionId(formData?.address?.commune?.region?.id);
    handleSearch(filteredOs?.[0]?.deviceId);
  }, [formData, getOsId, sameData, filteredOs, reloadStatus]);

  useEffect(() => {
    setGps(formData?.totalLossAnalysis?.hasGps);
    setDocType(formData?.declarant?.identifierType);
    setDocType2(formData?.declarant?.identifierType);
    setDocType3(formData?.driver?.identifierType);
    setHasCourtDate(formData?.policeReport?.hasACourtDate);
    setLoseType(formData?.totalLossAnalysis?.lossType);
    setVehicleFound(formData?.totalLossAnalysis?.foundVehicleDate);
    setHasKeys(formData?.totalLossAnalysis?.hasKeys);
    setValidLicense(formData?.driver?.hasValidLicense);
    setIdentifier(formData?.policeReport?.alcoholTestConducted);
    setExceptional(formData?.generalManagement?.isReceivedExceptionally);
    setRescueVehicle(formData?.generalManagement?.rescuedVehicle);
    setSelectedRegionId(formData?.address?.commune?.region?.id);
    setShowDenuncia(formData?.hasAPoliceReport);
    setHasThirdPartyInfo(formData?.thirdPartyInvolved?.thirdPartyInformationAvailable);
    setEmailsStepOne(formData?.declarant?.emails);
    setFoundReport(formData?.totalLossAnalysis?.foundVehicleReport);
    setEmailsStepTwo(formData?.driver?.emails);
    setIsRutValid(null);
    setFilterLic(formData?.driver?.licenseType?.name);
    setPersonOrVehicle(formData?.thirdPartyInvolved?.propertyInvolved);
  }, [filteredOs, formData, getOsId]);

  useEffect(() => {
    if (ThirdPartyInvolved) {
      setFormData({
        ...(formData as any),
        thirdPartyInvolved: ThirdPartyInvolved,
      });
    }
  }, [ThirdPartyInvolved]);

  const renderFiltersMenu = () => (
    <Checkbox.Group
      onChange={onChange}
      style={{
        backgroundColor: 'black',
        borderRadius: '5px',
        padding: '5px 5px 5px 5px',
        width: '170px',
      }}
    >
      <Row style={{ color: 'white' }}>
        <Col span={24}>
          <Checkbox className="background-hover-dropdown" style={{ color: 'white', width: '100%' }} value="Analista">
            Analista
          </Checkbox>
        </Col>
        <Col span={24}>
          <Checkbox className="background-hover-dropdown" style={{ color: 'white', width: '100%' }} value="Supervisor">
            Supervisor
          </Checkbox>
        </Col>
        <Col span={24}>
          <Checkbox className="background-hover-dropdown" style={{ color: 'white', width: '100%' }} value="Tipo de siniestro">
            Tipo de siniestro
          </Checkbox>
        </Col>
        <Col span={24}>
          <Checkbox className="background-hover-dropdown" style={{ color: 'white', width: '100%' }} value="# Reclamacion">
            # Reclamacion
          </Checkbox>
        </Col>
      </Row>
    </Checkbox.Group>
  );

  const handleRescueVehicle = (e: RadioChangeEvent) => setRescueVehicle(e.target.value);

  const handleFirstPreventive = async () => {
    setLoadingPreventiveOne(true);
    try {
      const { data } = await sendFirstPreventive(putClaim?.id);
      setLoadingPreventiveOne(false);
      Notifications.success('Enviado con éxito', 'El correo se ha enviado correctamente.');
      console.log(data, 'data');
    } catch (error) {
      setLoadingPreventiveOne(false);
      if (error) {
        if (error?.status === 429) {
          Notifications.error('', `Ha alcanzado el limite de peticiones por favor espere un momento y vuelva a intentarlo.`);
        }
        if (error?.status === 400) {
          Notifications.error('Ha ocurrido un error al intentar enviar el correo', 'Por favor asegúrese de que el siniestro tenga una OS asignada');
        }
      } else if (error?.status === 401) {
        Notifications.error('Error al reenviar', 'No tienes los permisos suficientes para realizar esta acción.');
      } else if (error?.status === 429) {
        Notifications.error('', `Ha alcanzado el limite de peticiones por favor espere un momento y vuelva a intentarlo.`);
      } else {
        Notifications.error(
          'Ha ocurrido un error al procesar tu solicitud',
          'Si el incidente continua por favor comunicarse con el equipo de soporte Gama.'
        );
      }
      console.error(error);
    }
  };
  const handleSecondPreventive = async () => {
    setLoadingPreventiveTwo(true);
    try {
      const { data } = await sendSecondPreventive(putClaim?.id);
      Notifications.success('Enviado con éxito', 'El correo se ha enviado correctamente.');
      setLoadingPreventiveTwo(false);
    } catch (error) {
      setLoadingPreventiveTwo(false);
      if (error?.status === 404) {
        Notifications.error(
          'Ha ocurrido un error al intentar enviar el correo',
          'Por favor asegúrese de que el siniestro se encuentre en estado "En proceso"'
        );
      } else if (error?.status === 429) {
        Notifications.error('', `Ha alcanzado el limite de peticiones por favor espere un momento y vuelva a intentarlo.`);
      } else {
        Notifications.error(
          'Ha ocurrido un error al procesar tu solicitud',
          'Si el incidente continua por favor comunicarse con el equipo de soporte Gama.'
        );
      }
      console.error(error);
    }
  };
  const handleThirdPreventive = async () => {
    setLoadingPreventiveThird(true);
    try {
      const { data } = await sendThirdPreventive(putClaim?.id);
      setLoadingPreventiveThird(false);
      Notifications.success('Enviado con éxito', 'El correo se ha enviado correctamente.');
    } catch (error) {
      setLoadingPreventiveThird(false);
      if (error?.status === 400) {
        Notifications.error(
          'Ha ocurrido un error al intentar enviar el correo',
          'Por favor asegúrese de que el estado del siniestro sea "Acogido" o "No acogido"'
        );
      } else if (error?.status === 429) {
        Notifications.error('', `Ha alcanzado el limite de peticiones por favor espere un momento y vuelva a intentarlo.`);
      } else {
        Notifications.error(
          'Ha ocurrido un error al procesar tu solicitud',
          'Si el incidente continua por favor comunicarse con el equipo de soporte Gama.'
        );
      }
      console.error(error);
    }
  };
  // console.log(statusToUpdate, " to updateeeeeeeee");

  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);

  const [statusFromAnexo, setStatusFromAnexo] = useState(null);
  const [loadingAnexo, setLoadingAnexo] = useState(false);

  const handleDownload = async () => {
    setLoadingAnexo(true);
    console.log('doing request on interval 2 seconds');
    try {
      const { data } = await getAnexoA(putClaim?.id);
      setAnexoAUrl(data?.url);
      setStatusFromAnexo(data?.status);
      console.log(data, 'datafromdescarga');
    } catch (error) {
      setLoadingAnexo(false);
      console.log(error, 'errorororor');
      if (error?.status === 504) {
        Notifications.error(
          'Error al cargar',
          'El tiempo de respuesta excede el máximo de espera, si el incidente continua por favor comunicarse con el equipo de soporte Gama'
        );
      }
      if (error.status === 404) {
        Notifications.error('El anexo aún no ha sido generado', 'asegurate de haber asignado una OS al siniestro');
      }

      console.error(error);
    }
  };

  useEffect(() => {
    if (statusFromAnexo !== null) {
      console.log('si hay status del anexo');

      if (statusFromAnexo === 'READY') {
        console.log('entrando en el timeout del click');
        setTimeout(() => {
          document?.getElementById('thebutton2')?.click();
        }, 2000);
        setStatusFromAnexo(null);
        setLoadingAnexo(false);
      } else {
        intervalRef.current = setInterval(handleDownload, 15000);
        console.log('entrando en el intervalo del ref');
      }

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null; // Resetting the ref
        }
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null; // Resetting the ref
        }
      };
    } else {
      console.log('no entra pq no hay anexo');
    }
  }, [statusFromAnexo]);

  const handleDocChange = (e) => {
    setDocType(e.target.value);
    form.setFieldsValue({ clientDocumentNumber: undefined });
  };

  const handleDocChange2 = (e) => {
    setDocType2(e.target.value);
    form.setFieldsValue({ declarantIdentityNumber: undefined });
  };

  const handleDocChange3 = (e) => {
    setDocType3(e.target.value);
  };

  const handleCancelDoc = () => {
    dispatch(getDocUrl({ docURL: null }));

    setDocModalOpen(false);
  };

  const handleOpenModal = () => {
    setDocModalOpen(true);
  };

  const handleExpandTable = () => {
    setExpandTable(!expandTable);
    columns.length <= 10 ? setColumns(expandedColumns) : setColumns(expandibleColumns);
  };

  const handleClearDocument = async (record) => {
    setIsDeleting(true);
    setReloadDocs(true);
    const docObj = {
      filename: '',
    };
    console.log(record, 'recorddddd');
    try {
      const { data } = await updateDocEntity(record?.id, docObj);
      Notifications.success('', `Se ha eliminado el documento "${record?.description}" satisfactoriamente.`);
      setIsDeleting(false);
      console.log(data, 'data');
    } catch (error) {
      console.log(error, 'error');
      if (error?.status === 401) {
        Notifications.error('Error al borrar', 'No tienes los permisos suficientes para realizar esta acción.');
      }
      setIsDeleting(false);
    } finally {
      setReloadDocs(false);
      setIsDeleting(false);
    }
  };

  const ImageComponent = () => {
    return (
      <Row justify={'center'}>
        {pdf ? <iframe style={{ width: '50%', height: '600px' }} src={docURL} /> : null}
        {imgDoc ? <img style={{ width: '50%', height: 'auto' }} src={docURL} /> : null}
        {video ? (
          <video width="640" height="360" controls>
            <source src={docURL} type="video/mp4"></source>
          </video>
        ) : null}
      </Row>
    );
  };

  const ViewDocument = useMemo(() => {
    return (
      <Modal
        style={{ width: '100%' }}
        title={
          <div>
            <Row justify="space-between" align="middle">
              <Col style={{ paddingLeft: '46px', paddingTop: '26px' }}></Col>
              <Col>
                <Button
                  style={{
                    border: 'none',
                    padding: '5px 8px',
                    color: '#FF3200',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255, 50, 0, 0.06)',
                  }}
                >
                  <CloseOutlined onClick={handleCancelDoc} />
                </Button>
              </Col>
            </Row>
          </div>
        }
        width="100%"
        bodyStyle={{ height: 'auto' }}
        footer={null}
        closable={false}
        open={docModalOpen}
      >
        <ImageComponent />

        <Row justify={'end'} style={{ paddingLeft: '46px', marginTop: '26px' }}>
          <Col style={{ marginRight: '26px' }}>
            <Button
              style={{
                width: '126px',
                borderRadius: '36px',
                color: '#FF5F00',
                borderColor: '#FF5F00',
                height: '42px',
              }}
              onClick={handleCancelDoc}
            >
              Cancelar
            </Button>
          </Col>
          <Col>
            <Button
              onClick={() => window.open(docUrl, '_blank')}
              style={{
                width: '180px',
                borderRadius: '36px',
                backgroundColor: '#FF5F00',
                color: 'white',
                height: '42px',
              }}
            >
              Descargar
            </Button>
          </Col>
        </Row>
      </Modal>
    );
  }, [docModalOpen]);

  const UpdateStatusModal = useMemo(() => {
    return (
      <Modal
        style={{ width: '556px' }}
        title={
          <div>
            <Row justify="space-between" align="middle">
              <Col style={{ paddingLeft: '46px', paddingTop: '26px' }}>Cambio de estado</Col>
              <Col>
                <Button
                  style={{
                    border: 'none',
                    padding: '5px 8px',
                    color: '#FF3200',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255, 50, 0, 0.06)',
                  }}
                >
                  <CloseOutlined onClick={handleCloseStatus} />
                </Button>
              </Col>
            </Row>
          </div>
        }
        footer={null}
        closable={false}
        destroyOnClose={true}
        open={modalStatusOpen}
      >
        <Form
          onFinish={submitStatus}
          style={{ width: '95%' }}
          name="changeStatusForm"
          labelCol={{
            span: 24,
          }}
          layout="horizontal"
        >
          <Form.Item style={{ width: '71%', marginLeft: '46px' }} label={<div>Estado</div>} name="status">
            <Select
              placeholder="Seleccionar"
              onChange={(value) => {
                statusToUpdate = value;
                setOsSelect(value);
              }}
            >
              <>
                {formData?.claimStatus?.name === 'INGRESADO' ? (
                  <>
                    <Select.Option value="EN PROCESO">En proceso</Select.Option>
                    <Select.Option value="NULO">Nulo</Select.Option>
                  </>
                ) : null}
                {formData?.claimStatus?.name === 'EN PROCESO' ? (
                  <>
                    <Select.Option value="ACOGIDO">Acogido</Select.Option>
                    <Select.Option value="ACOGIDO EXCEPCIONAL">Acogido excepcional</Select.Option>
                    <Select.Option value="NO ACOGIDO">No acogido</Select.Option>
                    <Select.Option value="SINIESTRO INTERNO">Siniestro interno</Select.Option>
                    <Select.Option value="NULO">Nulo</Select.Option>
                  </>
                ) : null}
                {(formData?.claimStatus?.name === 'SINIESTRO ACOGIDO' && userData?.role === 'PSS_ADMIN') ||
                (formData?.claimStatus?.name === 'ACOGIDO EXCEPCIONAL' && userData?.role === 'PSS_ADMIN') ||
                (formData?.claimStatus?.name === 'ACOGIDO' && userData?.role === 'PSS_ADMIN') ||
                (formData?.claimStatus?.name === 'SINIESTRO INTERNO' && userData?.role === 'PSS_ADMIN') ||
                (formData?.claimStatus?.name === 'NO DENUNCIADO' && userData?.role === 'PSS_ADMIN') ? (
                  <>
                    <Select.Option value="EN PROCESO">En proceso</Select.Option>
                  </>
                ) : null}
                {formData?.claimStatus?.name === 'NO ACOGIDO' && userData?.role === 'PSS_ADMIN' ? (
                  <>
                    <Select.Option value="EN PROCESO">En proceso</Select.Option>
                    <Select.Option value="NULO">Nulo</Select.Option>
                  </>
                ) : null}
                {formData?.claimStatus?.name === 'NULO' && userData?.role === 'PSS_ADMIN' ? (
                  <>
                    <Select.Option value="EN PROCESO">En proceso</Select.Option>
                  </>
                ) : null}
              </>
            </Select>
          </Form.Item>

          {['NO ACOGIDO', 'NULO', 'ACOGIDO EXCEPCIONAL', 'ACOGIDO'].includes(oSSelect) ? (
            <Form.Item
              rules={[
                {
                  max: 300,
                  message: 'Debe tener máximo 300 caracteres',
                },
              ]}
              style={{ width: '71%', marginLeft: '46px' }}
              label={<div>Motivo</div>}
              name="rejectionReason"
            >
              <Input.TextArea rows={6} placeholder="Escribe motivo, máximo 300 caracteres" maxLength={300} />
            </Form.Item>
          ) : null}

          <Row style={{ paddingLeft: '46px', marginTop: '26px' }}>
            <Col style={{ marginRight: '26px' }}>
              <Button
                style={{
                  width: '126px',
                  borderRadius: '36px',
                  color: '#FF5F00',
                  borderColor: '#FF5F00',
                  height: '42px',
                }}
                onClick={handleCloseStatus}
              >
                Cancelar
              </Button>
            </Col>
            <Col>
              <Button
                loading={loadingOnStatusChange}
                disabled={loadingOnStatusChange}
                htmlType="submit"
                style={{
                  width: '180px',
                  borderRadius: '36px',
                  backgroundColor: '#FF5F00',
                  color: 'white',
                  height: '42px',
                }}
              >
                Asignar
              </Button>
            </Col>
          </Row>
        </Form>
      </Modal>
    );
  }, [modalStatusOpen, formData, oSSelect, loadingOnStatusChange]);

  const getSinisterById = async (record: any) => {
    setReloadTable(true);
    setSelectedClaimId(record?.id);
    setPutClaim(record);
    try {
      const { data } = await getClaimById(record?.id);
      setFormData(data);
      setGetOsId(claim?.serviceOrder?.osId || undefined);
      dispatch(
        saveUpdatedClaim({
          ...claim,
          thirdPartyInvolved: data?.thirdPartyInvolved,
        })
      );
      console.log('getSinisterIdData', data);
      setVehicleData(record.vehicle);
      setShowForm('firstStep');

      return data;
    } catch (error) {
      console.error(error);
    }

    try {
      const { data } = await getFileByCode(record?.id, 'LIC');
      console.log(data, ' lic');
      setLicenseDoc(data);
    } catch (error) {
      console.error(error);
    }

    try {
      const { data } = await getFileByCode(record?.id, 'DOCID');
      console.log(data, ' docid');
      setDocRut(data);
    } catch (error) {
      console.error(error);
    }
    try {
      const { data } = await getFileByCode(record?.id, 'ALC');
      console.log(data, ' docid');
      setAlkolDoc(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const updateDocsOnChange = async () => {
      try {
        const { data } = await getClaimById(putClaim?.id);
        setFormData(data);
      } catch (error) {
        console.error(error);
      }
    };
    updateDocsOnChange();
  }, [reloadDocs]);

  //TODO: abstraer service order data
  useEffect(() => {
    const getServiceOrder = async () => {
      setLoadingSelector(true);
      try {
        if (formData && !getOsId) {
          const { data } = await getServiceOrderById(formData?.vehicle?.deviceId);
          console.log(data, 'service order data');
          setServiceOrderData(data);
          setGetOsId(formData?.serviceOrder?.osId);
          setLoadingSelector(false);
        }
      } catch (error) {
        if (formData?.serviceOrder) {
          form.setFieldsValue({ osServiceId: formData?.serviceOrder.osId });
        }
        setLoadingSelector(false);
        console.error(error);
      }
    };
    getServiceOrder();
  }, [formData, reload]);

  useEffect(() => {
    const getRegion = async () => {
      try {
        const { data } = await findAllRegions();
        setRegion(data);
      } catch (error) {
        console.error(error);
      }
    };
    const getCommuneById = async () => {
      try {
        const { data } = await findComuneByRegionId(selectedRegionId);
        setCommune(data);
      } catch (error) {
        console.error(error);
      }
    };

    getRegion();
    getCommuneById();
  }, [selectedRegionId]);

  useEffect(() => {
    const getDescriptionFromTotalLoss = async () => {
      if (!isEmpty(descriptionName)) {
        try {
          const { data } = await getCoverageByDescription(descriptionName);
          setCoverages(data);
        } catch (error) {
          console.error(error);
        }
      }
    };
    getDescriptionFromTotalLoss();
  }, [descriptionName]);

  const onChangeCauses = (value: any) => {
    setCauseId(value);
    form.setFieldsValue({ sinisterCause: null });
  };

  const onChangeDescription = (value: any) => {
    setDescriptionName(value);
    form.setFieldsValue({ sevenCoverage: null, lossLocation: null });
  };

  useEffect(() => {
    const getSinisterType = async () => {
      try {
        const { data } = await findAllClaimTypes();
        setTypes(data?.types);
      } catch (error) {
        console.error(error);
      }
    };
    const getAllSignages = async () => {
      try {
        const { data } = await findAllSignages();
        setSignages(data);
      } catch (error) {
        console.error(error);
      }
    };
    const getAllGpsStatus = async () => {
      try {
        const { data } = await getGpsStatus();
        setGpsStatus(data);
      } catch (error) {
        console.error(error);
      }
    };
    getAllGpsStatus();
    getSinisterType();
    getAllSignages();
  }, []);

  useEffect(() => {
    const getSinisterCauses = async () => {
      if (causeId) {
        try {
          const { data } = await findAllClaimCauses(causeId);
          console.log(data, 'CAUSESSSSSSSSSSSSSSSSSSSSSSSSSSSSS');
          setCauses(data);
        } catch (error) {
          console.error(error);
        }
      }
    };
    getSinisterCauses();
  }, [causeId]);

  const handleGuarantee = (value) => {
    setWarrantyClaim(value);
  };

  const handleCreateOS = async ({ comments = '' }) => {
    setClean(false);
    setLoading(true);
    if (warrantyClaim) {
      const serviceOrderObj = {
        deviceId: vehicleData.deviceId,
        warrantyClaim: warrantyClaim,
        customerIdentityNumber: formData?.declarant?.customerIdentityNumber?.replace(/\./g, ''),
        comments,
        claimId: formData?.id,
        userPersonalNumber: userData?.rut,
      };

      const createAndCheckStatus = async () => {
        try {
          const { data } = await createServiceOrderByDeviceId(serviceOrderObj);
          if (data?.status === 400) {
            Notifications.success(
              '',
              `ERROR: Se ha creado la Orden de Servicio 'OS-123456', pero no se ha modificado el campo comentarios 'comment'.`
            );
          }
          if (data?.status === 100) {
            setTimeout(createAndCheckStatus, 3000); // Retry after 5 seconds
          } else if (data?.status === 201) {
            try {
              const { data } = await getServiceOrderById(serviceOrderObj.deviceId);
              setServiceOrderData(data);
              setClean(true);
              setOpenCreate(false);
              setLoading(false);
              form.setFieldsValue({ comments: null, guarantee: null });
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

            Notifications.success('', data?.message);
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

  const getRequestData = (formData, currentData) => {
    const declarant = {
      identifierType: formData?.declarantDocumentType ?? currentData?.declarant?.declarantDocumentType,
      customerName: formData?.clientCustomerName ?? currentData?.declarant?.customerName,
      customerIdentityNumber:
        formData?.clientDocumentNumber?.replace(/\./g, '') ?? currentData?.declarant?.customerIdentityNumber?.replace(/\./g, ''),
      declarantIdentityNumber:
        formData?.declarantIdentityNumber?.replace(/\./g, '') ?? currentData?.declarant?.declarantIdentityNumber?.replace(/\./g, ''),
      declarantFullName: formData?.declarantFullName ?? currentData?.declarant?.declarantFullName,
      phoneNumber: formData?.declarantPhoneNumber ?? currentData?.declarant?.declarantPhoneNumber,
      emails: formData?.declarantEmail ?? currentData?.declarant?.emails,
      comments: formData?.comments ?? currentData?.declarant?.comments,
    };

    let licenseValidityStartDate = formData?.licenseValidityStartDate ?? currentData?.driver?.licenseValidityStartDate;
    let licenseValidityEndDate = formData?.licenseValidityEndDate ?? currentData?.driver?.licenseValidityEndDate;
    if (isObject(licenseValidityStartDate)) {
      licenseValidityStartDate = licenseValidityStartDate.format('YYYY-MM-DD');
    }

    if (isObject(licenseValidityEndDate)) {
      licenseValidityEndDate = licenseValidityEndDate.format('YYYY-MM-DD');
    }

    const driver: any = {
      identifierType: formData?.documentType ?? currentData?.driver?.identifierType,
      identityNumber: formData?.driverIdentityNumber?.replace(/\./g, '') ?? currentData?.driver?.identityNumber?.replace(/\./g, ''),
      fullName: formData?.driverFullName ?? currentData?.driver?.fullName,
      phoneNumber: formData?.driverPhoneNumber ?? currentData?.driver?.phoneNumber,
      isConsideredGuilty: formData?.isConsideredGuilty ?? currentData?.driver?.isConsideredGuilty,
      licenseTypeId: formData?.licenseType ?? currentData?.driver?.licenseTypeId,
      licenseClassId: formData?.licenseClass ?? currentData?.driver?.licenseClassId,
      hasValidLicense: formData?.hasValidLicense ?? currentData?.driver?.hasValidLicense,
      licenseValidityStartDate,
      licenseValidityEndDate,
      emails: formData?.driverEmail ?? currentData?.driver?.emails,
    };

    const address = {
      streetAndNumber: formData?.sinisterAddress ?? currentData?.address?.streetAndNumber,
      city: formData?.city ?? currentData?.address?.city,
      communeId: formData?.commune ?? currentData?.address?.communeId,
    };

    let reportDate = formData?.declarationDate ?? currentData?.policeReport?.declarationDate;

    if (isObject(reportDate)) {
      reportDate = reportDate.format('YYYY-MM-DD');
    }

    let declarationDate = formData?.claimDate ?? currentData?.claimDate;

    if (isObject(declarationDate)) {
      declarationDate = declarationDate.format('YYYY-MM-DD');
    }

    let citationDate = formData?.courtDate ?? currentData?.policeReport?.judicialCourt?.citationDate;

    if (isObject(citationDate)) {
      citationDate = citationDate.format('YYYY-MM-DD');
    }

    const judicialCourt = {
      name: formData?.juryName ?? currentData?.policeReport?.judicialCourt?.name,
      citationDate,
    };

    const policeReport = {
      policeStationReference: formData?.policeIdentityNumber ?? currentData?.policeReport?.policeStationReference,
      policeReportNumber: formData?.policeReportNumber ?? currentData?.policeReport?.policeReportNumber,
      hasACourtDate: formData?.hasACourtDate ?? currentData?.policeReport?.hasACourtDate,
      reportDate: reportDate,
      alcoholTestConducted: formData?.alcoholTestedConducted ?? currentData?.policeReport?.alcoholTestConducted,
      InjuriesOcurred: formData?.injuriesOcurred ?? currentData?.policeReport?.InjuriesOcurred,
      judicialCourt,
      hasARetainedLicense: formData?.licenseRetained ?? currentData?.policeReport?.hasARetainedLicense,
    };

    let workshopEntryDate = formData?.workshopEntryDateSeven ?? currentData?.serviceOrder?.workshopEntryDate;

    if (isObject(workshopEntryDate)) {
      workshopEntryDate = workshopEntryDate.format('YYYY-MM-DD');
    }

    let workshopDepartureDate = formData?.workshopDepartureDateSeven ?? currentData?.serviceOrder?.workshopDepartureDate;

    if (isObject(workshopDepartureDate)) {
      workshopDepartureDate = workshopDepartureDate.format('YYYY-MM-DD');
    }

    const hasAPoliceReport = formData?.hasAPoliceReport ?? currentData?.hasAPoliceReport;

    const serviceOrder = {
      osId: getOsId ?? currentData?.serviceOrder?.osId,
      osGroup: formData?.osGroupSeven ?? currentData?.serviceOrder?.osGroup,
      claimWarranty: formData?.claimWarranty ?? currentData?.serviceOrder?.claimWarranty,
      customerRut: formData?.customer_identity_number_seven?.replaceAll('.', '').replaceAll('-', '') ?? currentData?.serviceOrder?.customerRut,
      customerName: formData?.customer_name_seven ?? currentData?.serviceOrder?.customerName,
      contractSupervisor: formData?.contractSuperVisor ?? currentData?.serviceOrder?.contractSupervisor,
      contractSupervisorEmail: null,
      policyNumber: formData?.policyNumber ?? currentData?.serviceOrder?.policyNumber,
      prime: formData?.prime ?? currentData?.serviceOrder?.prime,
      deductible: formData?.deductible ?? currentData?.serviceOrder?.deductible,
      insuranceCompanyClaimId: formData?.insuranceCompanyClaimId ?? currentData?.serviceOrder?.insuranceCompanyClaimId,
      workshopEntryDate,
      workshopDepartureDate,

      daysInWorkshop: parseInt(formData?.daysInWorkshopSeven) ?? parseInt(currentData?.serviceOrder?.daysInWorkshop),
      claimCost: parseInt(formData?.claimCost) ?? parseInt(currentData?.serviceOrder?.claimCost),
      damageDetails: formData?.damageDetails ?? currentData?.serviceOrder?.damageDetails,
    };

    let lossDeclaredDate = formData?.lossDeclaredDate ?? currentData?.totalLossAnalysis?.lossDeclaredDate;

    if (isObject(lossDeclaredDate)) {
      lossDeclaredDate = lossDeclaredDate.format('YYYY-MM-DD');
    }

    let dateKeysReceived = formData?.keyReceptionDate ?? currentData?.totalLossAnalysis?.dateKeysReceived;

    if (isObject(dateKeysReceived)) {
      dateKeysReceived = dateKeysReceived.format('YYYY-MM-DD');
    }

    let foundVehicleDate = formData?.foundDate ?? currentData?.totalLossAnalysis?.foundVehicleDate;

    if (isObject(foundVehicleDate)) {
      foundVehicleDate = foundVehicleDate.format('YYYY-MM-DD');
    }

    const totalLossAnalysis = {
      lossType: formData?.sinisterTypeSeven ?? currentData?.totalLossAnalysis?.lossType,
      lossDescription: formData?.lossDescription ?? currentData?.totalLossAnalysis?.lossDescription,
      coverage: formData?.sevenCoverage ?? currentData?.totalLossAnalysis?.coverage,
      lossDeclaredDate,
      lossLocation: formData?.lossLocation ?? currentData?.totalLossAnalysis?.lossLocation,
      reportedTheft: formData?.stealMandate ?? currentData?.totalLossAnalysis?.reportedTheft,
      hasGps: formData?.hasGps ?? currentData?.totalLossAnalysis?.hasGps,
      gpsCompany: formData?.gpsCompany ?? currentData?.totalLossAnalysis?.gpsCompany,
      gpsStatus: formData?.gpsStatus ?? currentData?.totalLossAnalysis?.gpsStatus,
      lossManage: formData?.sendManagement ?? currentData?.totalLossAnalysis?.lossManage,
      hasKeys: formData?.hasKeys ?? currentData?.totalLossAnalysis?.hasKeys,
      dateKeysReceived,
      receptorKeysName: formData?.keyReceiverName ?? currentData?.totalLossAnalysis?.receptorKeysName,
      foundVehicle: formData?.foundVehicle ?? currentData?.totalLossAnalysis?.foundVehicle,
      foundVehicleDate,
      foundVehicleReport: formData?.foundvehiclereport ?? currentData?.totalLossAnalysis?.foundvehiclereport,
      foundVehicleReportSentBy: formData?.foundvehiclereportsentby ?? currentData?.totalLossAnalysis?.foundvehiclereportsentby,
    };

    let rescuedVehicleDate = formData?.rescueDate ?? currentData?.generalManagement?.rescuedVehicleDate;

    if (isObject(rescuedVehicleDate)) {
      rescuedVehicleDate = rescuedVehicleDate.format('YYYY-MM-DD');
    }

    const generalManagement = {
      createLegalCase: formData?.createLegalCase ?? currentData?.generalManagement?.createLegalCase,
      claimCategory: formData?.sinisterCategorySeven ?? currentData?.generalManagement?.claimCategory,
      isReceivedExceptionally: formData?.excepcionalGet ?? currentData?.generalManagement?.isReceivedExceptionally,
      receivedExceptionallyNote: formData?.excepcionalGetOthers ?? currentData?.generalManagement?.receivedExceptionallyNote,
      racReservationNumber: formData?.racNumber ?? currentData?.generalManagement?.racReservationNumber,
      authorizedDriver: formData?.driverAuthorized ?? currentData?.generalManagement?.authorizedDriver,
      rescuedVehicle: formData?.retire_rescue_vehicles ?? currentData?.generalManagement?.rescuedVehicle,
      rescuedVehicleDate,
      rescuedVehicleLocation: formData?.rescueSite ?? currentData?.generalManagement?.rescuedVehicleLocation,
    };

    const signages = isArray(formData?.accidentCause)
      ? formData?.accidentCause.map((item) => item.id) ?? currentData?.signages
      : formData?.accidentCause
        ? [formData?.accidentCause]
        : currentData?.signages;

    const fourthStep = {
      claimCauseId: formData?.sinisterCause ?? currentData?.claimCauseId,
      description: formData?.description ?? currentData?.description,
      vehicleDamageComponents: formData?.vehicleDamageComponents ?? currentData?.vehicleDamageComponents,
      additionalNotes: formData?.additionalNotes ?? currentData?.additionalNotes,
      signages,
    };

    const thirdPartyInvolved = currentData?.thirdPartyInvolved;

    const request = {
      declarant,
      hasAPoliceReport,
      driver,
      address,
      policeReport,
      serviceOrder,
      totalLossAnalysis,
      generalManagement,
      thirdPartyInvolved,
      ...fourthStep,
    };

    return pruneEmpty(request);
  };

  const onSubmit = async (values: any) => {
    const data1 = getRequestData(values, claim);

    const {
      declarant,
      driver,
      thirdPartyInvolved,
      generalManagement,
      policeReport,
      serviceOrder,
      totalLossAnalysis,
      additionalNotes,
      claimCauseId,
      description,
      hasAPoliceReport,
      vehicleDamageComponents,
      address,
    } = data1;

    /// new Items on información del tercero involucrados
    if (data1?.thirdPartyInvolved?.thirdPartyInvolvedInformation?.length > 0) {
      const thirdPartyInvolvedInformationNews = data1?.thirdPartyInvolved?.thirdPartyInvolvedInformation?.map((item) => {
        if (item?.id?.length === 13) {
          const newSubItem = {
            ...item,
            id: undefined,
            thirdPartyVehicleInformationId: null,
            thirdPartyPersonOrPropertyInformationId: null,
            thirdPartyInvolvedId: undefined,
          };
          return newSubItem;
        }
        return item;
      });

      if (thirdPartyInvolvedInformationNews?.length > 0) {
        data1.thirdPartyInvolved.thirdPartyInvolvedInformation = [...thirdPartyInvolvedInformationNews];
      }
    }
    /// new Items on información del tercero involucrados
    dispatch(saveUpdatedClaim(getRequestData(values, claim)));
    if (showForm === 'firstStep') {
      try {
        setLoading(true);
        setReloadDocs(true);
        const declarantObj = {
          declarant: {
            ...declarant,
            phoneNumber: concatPhone(declarant.phoneNumber),
            customerIdentifierType: values?.customerIdentifierType,
          },
        };

        const { data, status } = await updateClaimById(putClaim?.id, declarantObj);
        console.log('form onSubmit ok: ', { data, status });
        setReloadDocs(false);
        setLoading(false);
        if (data.id && status === 200) {
          Notifications.success('', 'Se han actualizado los datos correctamente');
        }

        try {
          const { data } = await getClaimById(putClaim?.id);
          setFormData(data);
          setGetOsId(claim?.serviceOrder?.osId || undefined);
          dispatch(
            saveUpdatedClaim({
              ...claim,
              thirdPartyInvolved: data?.thirdPartyInvolved,
            })
          );
          setVehicleData(putClaim?.vehicle);

          return data;
        } catch (error) {
          console.error(error);
        }
      } catch (error) {
        if (error?.status === 401) return message.error('No tienes los permisos suficientes para realizar esta acción.');
        setLoading(false);
        setReloadDocs(false);

        console.log('form onSubmit error: ', error);
        if (error.status === 409) {
          Notifications.error('Error al actualizar el siniestro', 'La orden de servicio ya esta asignada a otro siniestro.');
        } else {
          Notifications.error('', 'En este momento no podemos procesar la solicitud.');
        }
      }
    }

    if (showForm === 'secondStep') {
      try {
        setLoading(true);
        const driverObj = {
          driver: {
            ...driver,
            phoneNumber: concatPhone(driver.phoneNumber),
          },
        };

        const { data, status } = await updateClaimById(putClaim?.id, driverObj);
        console.log('form onSubmit ok: ', { data, status });
        setLoading(false);
        if (data.id && status === 200) {
          Notifications.success('', `Se han actualizado los datos correctamente`);
        }

        try {
          const { data } = await getClaimById(putClaim?.id);
          setFormData(data);
          setGetOsId(claim?.serviceOrder?.osId || undefined);
          dispatch(
            saveUpdatedClaim({
              ...claim,
              thirdPartyInvolved: data?.thirdPartyInvolved,
            })
          );
          setVehicleData(putClaim?.vehicle);

          return data;
        } catch (error) {
          console.error(error);
        }
      } catch (error) {
        if (error?.status === 401) return message.error('No tienes los permisos suficientes para realizar esta acción.');
        setLoading(false);

        console.log('form onSubmit error: ', error);
        if (error.status === 409) {
          Notifications.error('Error al actualizar el siniestro', 'La orden de servicio ya esta asignada a otro siniestro.');
        } else {
          Notifications.error('', 'En este momento no podemos procesar la solicitud.');
        }
      }
    }

    if (showForm === 'thirdStep') {
      try {
        setLoading(true);
        const sinisterObj = {
          address: {
            ...data1?.address,
          },
          claimTime: values?.claimTime ? values?.claimTime : undefined,
          claimDate: values?.claimDate ? moment(values?.claimDate?.$d)?.format('YYYY-MM-DD') : undefined,
          hasAPoliceReport,
          policeReport: { ...data1?.policeReport },
        };

        const { data, status } = await updateClaimById(putClaim?.id, sinisterObj);

        const docObj = {
          state: hasAPoliceReport,
        };

        const findPTP = formData?.documents?.find((item) => item.documentType.code === 'PTP');

        const response = await updateDocEntity(findPTP?.id, docObj);
        console.log(response, 'repospeosp');
        console.log('form onSubmit ok: ', { data, status });

        setLoading(false);
        if (data.id && status === 200) {
          Notifications.success('', `Se han actualizado los datos correctamente`);
        }

        try {
          const { data } = await getClaimById(putClaim?.id);
          setFormData(data);
          setGetOsId(claim?.serviceOrder?.osId || undefined);
          dispatch(
            saveUpdatedClaim({
              ...claim,
              thirdPartyInvolved: data?.thirdPartyInvolved,
            })
          );
          setVehicleData(putClaim?.vehicle);

          return data;
        } catch (error) {
          console.error(error);
        }
      } catch (error) {
        if (error?.status === 401) return message.error('No tienes los permisos suficientes para realizar esta acción.');
        setLoading(false);

        console.log('form onSubmit error: ', error);
        if (error.status === 409) {
          Notifications.error('Error al actualizar el siniestro', 'La orden de servicio ya esta asignada a otro siniestro.');
        } else {
          Notifications.error('', 'En este momento no podemos procesar la solicitud.');
        }
      }
    }

    if (showForm === 'fourthStep') {
      try {
        setLoading(true);
        const accidentBackground = {
          additionalNotes: values?.additionalNotes,
          vehicleDamageComponents: values?.vehicleDamageComponents,
          description: values?.description,
          signages: typeof values?.accidentCause === 'string' ? [values?.accidentCause] : values?.accidentCause,
          claimCauseId: values?.sinisterCause,
          sinisterType: values?.sinisterType,
        };

        const { data, status } = await updateClaimById(putClaim?.id, accidentBackground);
        console.log('form onSubmit ok: ', { data, status });
        setLoading(false);

        if (data.id && status === 200) {
          Notifications.success('', `Se han actualizado los datos correctamente`);
        }

        try {
          const { data } = await getClaimById(putClaim?.id);
          setFormData(data);
          setGetOsId(claim?.serviceOrder?.osId || undefined);
          dispatch(
            saveUpdatedClaim({
              ...claim,
              thirdPartyInvolved: data?.thirdPartyInvolved,
            })
          );
          console.log('getSinisterIdData', data);
          setVehicleData(putClaim?.vehicle);

          return data;
        } catch (error) {
          console.error(error);
        }
      } catch (error) {
        if (error?.status === 401) return message.error('No tienes los permisos suficientes para realizar esta acción.');
        setLoading(false);

        if (error.status === 409) {
          Notifications.error('Error al actualizar el siniestro', 'La orden de servicio ya esta asignada a otro siniestro.');
        } else {
          Notifications.error('', 'En este momento no podemos procesar la solicitud.');
        }
      }
    }

    // thirdPartyInvolved.thirdPartyInvolvedInformation
    const concatPhoneInThirdParty = (thirdPartyInvolvedInformation) => {
      return thirdPartyInvolvedInformation?.map((thirdParty) => {
        console.log(thirdParty, 'thirdparty');
        if (thirdParty?.damageType === 'VEHICLE') {
          const thirdPartyVehicleInformation = thirdParty?.thirdPartyVehicleInformation?.phoneNumber;
          if (thirdPartyVehicleInformation) {
            const phoneNumber = thirdParty.thirdPartyVehicleInformation.phoneNumber;
            const concatenatedPhone = concatPhone(phoneNumber);
            thirdParty.thirdPartyVehicleInformation.phoneNumber = concatenatedPhone ? concatenatedPhone : undefined;
          }
        } else {
          const thirdPartyPersonOrPropertyInformation = thirdParty?.thirdPartyPersonOrPropertyInformation?.phoneContact;
          if (thirdPartyPersonOrPropertyInformation) {
            thirdParty.thirdPartyPersonOrPropertyInformation.phoneContact = concatPhone(
              thirdParty.thirdPartyPersonOrPropertyInformation.phoneContact
            );
            const phoneContact = thirdParty.thirdPartyPersonOrPropertyInformation.phoneContact;
            if (phoneContact !== null) {
              const concatenatedPhone = concatPhone(phoneContact);
              thirdParty.thirdPartyPersonOrPropertyInformation.phoneContact = concatenatedPhone || phoneContact;
            } else {
              thirdParty.thirdPartyPersonOrPropertyInformation.phoneContact = undefined;
            }
          }
        }

        return thirdParty;
      });
    };

    // thirdPartyInvolved.thirdPartyInvolvedInformation

    if (showForm === 'fifthStep') {
      try {
        setLoading(true);
        const thirdObj = {
          thirdPartyInvolved: {
            propertyInvolved: values?.propertyInvolved,
            peopleInjured: values?.peopleInjured,
            thirdPartyInformationAvailable: values?.thirdPartyInformationAvailable,
            thirdPartyInvolvedInformation: concatPhoneInThirdParty(data1?.thirdPartyInvolved?.thirdPartyInvolvedInformation), //Concatenar
          },
        };

        const { data, status } = await updateClaimById(putClaim?.id, thirdObj);
        console.log('form onSubmit ok: ', { data, status });
        setLoading(false);

        if (data.id && status === 200) {
          Notifications.success('', `Se han actualizado los datos correctamente`);
        }

        try {
          const { data } = await getClaimById(putClaim?.id);
          setFormData(data);
          setGetOsId(claim?.serviceOrder?.osId || undefined);
          dispatch(
            saveUpdatedClaim({
              ...claim,
              thirdPartyInvolved: data?.thirdPartyInvolved,
            })
          );
          setVehicleData(putClaim?.vehicle);

          return data;
        } catch (error) {
          console.error(error);
        }
      } catch (error) {
        if (error?.status === 401) return message.error('No tienes los permisos suficientes para realizar esta acción.');
        setLoading(false);

        console.log('form onSubmit error: ', error);
        if (error.status === 409) {
          Notifications.error('Error al actualizar el siniestro', 'La orden de servicio ya esta asignada a otro siniestro.');
        } else {
          Notifications.error('', 'En este momento no podemos procesar la solicitud.');
        }
      }
    }

    if (showForm === 'seventhStep') {
      try {
        setLoading(true);

        const sevenObj = {
          totalLossAnalysis: data1?.totalLossAnalysis,
          generalManagement: data1?.generalManagement,
          serviceOrder: data1?.serviceOrder,
        };

        const { data, status } = await updateClaimById(putClaim?.id, sevenObj);
        console.log('form onSubmit ok: ', { data, status });
        setLoading(false);

        if (data.id && status === 200) {
          Notifications.success('', `Se han actualizado los datos correctamente`);
        }

        try {
          const { data } = await getClaimById(putClaim?.id);
          setFormData(data);
          setGetOsId(claim?.serviceOrder?.osId || undefined);
          dispatch(
            saveUpdatedClaim({
              ...claim,
              thirdPartyInvolved: data?.thirdPartyInvolved,
            })
          );
          setVehicleData(putClaim?.vehicle);

          return data;
        } catch (error) {
          console.error(error);
        }
      } catch (error) {
        if (error?.status === 401) return message.error('No tienes los permisos suficientes para realizar esta acción.');
        setLoading(false);

        console.log('form onSubmit error: ', error);
        if (error.status === 409) {
          Notifications.error('Error al actualizar el siniestro', 'La orden de servicio ya esta asignada a otro siniestro.');
        } else {
          Notifications.error('', 'En este momento no podemos procesar la solicitud.');
        }
      }
    }
  };

  const handleDoubleClick = (record: any) => {
    console.log(record, 'Record');
    setBitacoraData(record);
    setPutClaim(record);
    setShowForm('firstStep');
    getSinisterById(record);
  };

  const handleResendEmail = async () => {
    setLoadingOnResend(true);
    console.log(putClaim, ' put claim');
    if (putClaim) {
      try {
        const { data } = await resendEmail(putClaim.id);
        setLoadingOnResend(false);
        console.log(data, 'data from resend');
        Notifications.success('', 'Se ha reenviado el correo de forma exitosa.');
      } catch (error) {
        if (error?.status === 429) {
          Notifications.error('', `Ha alcanzado el limite de peticiones por favor espere un momento y vuelva a intentarlo.`);
        } else {
          Notifications.error(
            'Ha ocurrido un error al procesar tu solicitud',
            'Si el incidente continua por favor comunicarse con el equipo de soporte Gama.'
          );
        }
        setLoadingOnResend(false);
        console.error(error);
      }
    }
  };

  const renderMenu = (record: any) => {
    return (
      <Menu className="ant-table-dropdown-menu">
        <Menu.Item key={'1'} onClick={() => getSinisterById(record)}>
          Gestionar
        </Menu.Item>
        {userData?.permissions?.includes('PSS_REMOVE_OS_FROM_CLAIM') && record.claimStatus.name === 'NO DENUNCIADO' && (
          <Menu.Item
            key={'2'}
            onClick={() =>
              setUnLinkModal({
                show: true,
                claimId: record.id,
              })
            }
          >
            Liberar OS
          </Menu.Item>
        )}
        {userData?.permissions?.includes('PSS_CLAIM_ANALYSIS_REASSIGN_ANALYST') ? (
          <Menu.Item key={'2'} onClick={() => showModal(record)}>
            Reasignar analista
          </Menu.Item>
        ) : null}
        <Menu.Item key={'3'} onClick={() => showDrawer(record)}>
          Visualizar Bitácora
        </Menu.Item>
        {record?.claimCause?.name === 'Robo habido (vehículo encontrado)' ||
        record?.claimCause?.name === 'Robo no habido (vehículo no encontrado)' ? (
          <Menu.Item key={'4'} onClick={() => handleOpenTheft(record)}>
            Asignar aviso robo
          </Menu.Item>
        ) : null}
      </Menu>
    );
  };
  const expandedColumns: ColumnType[] = [
    {
      title: <span className="dragHandler">ID</span>,
      dataIndex: 'shortId',
      key: 'shortId',
      width: 100,
      sorter: {
        compare: (a: any, b: any) => a?.shortId?.localeCompare(b?.shortId),
      },
    },
    {
      title: <span className="dragHandler">Estado</span>,
      dataIndex: 'claimStatus',
      key: 'claimStatus',
      width: 150,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <span>{record?.claimStatus?.name}</span>,
    },
    {
      title: <span className="dragHandler">Patente</span>,
      dataIndex: 'deviceId',
      key: 'deviceId',
      width: 100,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <span>{record?.vehicle?.deviceId}</span>,
    },

    {
      title: <span className="dragHandler">Fecha de siniestro</span>,
      dataIndex: 'claimDate',
      key: 'claimDate',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span>{`${record?.claimDate ? moment(record?.claimDate).format('DD/MM/YYYY') : '-'} ${record?.claimTime ? record?.claimTime : '-'}`}</span>
      ),
    },
    {
      title: <span className="dragHandler">Fecha de declaración</span>,
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => (
        <span>{`${moment(record?.createdAt.slice(0, 10)).format('DD/MM/YYYY')} ${moment(record?.createdAt).format('HH:mm:ss')}`}</span>
      ),
    },
    {
      title: <span className="dragHandler">Fecha documento obligatorio</span>,
      dataIndex: 'lastDocumentDate',
      key: 'lastDocumentDate',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => a?.lastDocumentDate?.localeCompare(b?.lastDocumentDate),
      },
      render: (text, record) => (
        <div>{record?.lastDocumentDate === null ? 'No disponible' : moment(record?.lastDocumentDate).format('DD/MM/YYYY HH:mm:ss')}</div>
      ),
    },

    {
      title: <span className="dragHandler">Analista</span>,
      dataIndex: 'analyst',
      key: 'analyst',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <div>{record?.user?.fullname}</div>,
    },

    {
      title: <span className="dragHandler">Tipo de siniestro</span>,
      dataIndex: 'claimType',
      key: 'claimType',
      width: 180,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <div>{record?.claimCause?.claimType?.name}</div>,
    },
    {
      title: <span className="dragHandler">Rut</span>,
      dataIndex: 'customerIdentityNumber',
      key: 'customerIdentityNumber',
      width: 150,
      render: (_value, record) => {
        return record?.declarant?.customerIdentityNumber;
      },
      sorter: {
        compare: (a: any, b: any) => true,
      },
    },
    {
      title: <span className="dragHandler">Cliente</span>,
      dataIndex: 'customerName',
      key: 'customerName',
      width: 200,
      render: (_value, record) => {
        return record?.declarant?.customerName;
      },
      sorter: {
        compare: (a: any, b: any) => true,
      },
    },
    {
      title: <span className="dragHandler">OS</span>,
      dataIndex: 'os',
      key: 'os',
      width: 150,
      sorter: {
        compare: (a: any, b: any) => a?.record?.serviceOrder?.osId.localeCompare(b?.record?.serviceOrder?.osId),
      },
      render: (text, record) => <div>{record?.serviceOrder?.osId ? record?.serviceOrder?.osId : 'No disponible'}</div>,
    },
    {
      title: <span className="dragHandler"># Reclamación</span>,
      dataIndex: 'claimWarranty',
      key: 'claimWarranty',
      width: 150,
      sorter: {
        compare: (a: any, b: any) => a?.claimWarranty?.localeCompare(b?.claimWarranty),
      },
      render: (text, record) => <div>{record?.serviceOrder?.claimWarranty ? record?.serviceOrder?.claimWarranty : 'No disponible'}</div>,
    },
    {
      title: <span className="dragHandler">Supervisor</span>,
      dataIndex: 'contractSupervisor',
      key: 'contractSupervisor',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => a?.serviceOrder?.contractSupervisor?.localeCompare(b?.serviceOrder?.contractSupervisor),
      },
      render: (text, record) => <div>{record?.serviceOrder?.contractSupervisor ? record?.serviceOrder?.contractSupervisor : 'No disponible'}</div>,
    },
    {
      title: <span className="dragHandler">Terceros</span>,
      dataIndex: 'thirdPartyInvolved',
      key: 'thirdPartyInvolved',
      width: 100,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => {
        if (record?.thirdPartyInvolved?.propertyInvolved) {
          return <div>Si</div>;
        } else {
          return <div>No</div>;
        }
      },
    },
    {
      title: <span className="dragHandler">Causa del siniestro</span>,
      dataIndex: 'claimCause',
      key: 'claimCause',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <span>{record?.claimCause?.name}</span>,
    },
    {
      title: <span className="dragHandler">ID notificación robo</span>,
      dataIndex: 'theft',
      key: 'theft',
      width: 100,
      sorter: {
        compare: (a: any, b: any) => a?.theft?.shortId?.localeCompare(b?.theft?.shortId),
      },
      render: (text, record) => <div>{record?.theft?.shortId ? record?.theft?.shortId : 'No disponible'}</div>,
    },
    {
      title: <span className="dragHandler"># Caso legal</span>,
      dataIndex: 'legalCase',
      key: 'legalCase',
      width: 150,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <div>{record?.generalManagement?.createLegalCase ? 'Si' : 'No'}</div>,
    },

    {
      title: <span className="dragHandler"># Gestión PT</span>,
      dataIndex: 'totalLossManage',
      key: 'totalLossManage',
      width: 200,
      sorter: {
        compare: (a: any, b: any) => true,
      },
      render: (text, record) => <div>{record?.totalLossAnalysis?.lossManage ? 'Si' : 'No'}</div>,
    },
    {
      title: <span className="dragHandler">Acción</span>,
      dataIndex: 'action',
      key: 'Accion',
      align: 'center',
      width: 100,
      render: (text, record) => {
        return (
          <Dropdown overlay={renderMenu(record)} placement="bottomLeft">
            <Button
              style={{
                border: '1px solid rgba(255, 95, 0, 1)',
                borderRadius: '100%',
                padding: 0,
                width: '30px',
                height: '30px',
              }}
            >
              <EllipsisOutlined style={{ color: 'rgba(255, 95, 0, 1)' }} />
            </Button>
          </Dropdown>
        );
      },
    },
  ];

  const dataSource = [
    {
      key: '1',
      name: 'Mike',
      age: 32,
      address: 'Licencia conducir/Boleta de citación/Permiso provisorio',
    },
    {
      key: '1',
      name: 'Mike',
      age: 32,
      address: 'Documento de identificación conductor ',
    },
    {
      key: '2',
      name: 'John',
      age: 42,
      address: 'Cuestionario de robo',
    },
    {
      key: '1',
      name: 'Mike',
      age: 32,
      address: 'Formulario de declaración firmada',
    },
    {
      key: '2',
      name: 'John',
      age: 42,
      address: 'Croquis',
    },
    {
      key: '1',
      name: 'Mike',
      age: 32,
      address: 'Alcoholemia',
    },
    {
      key: '2',
      name: 'John',
      age: 42,
      address: 'Parte policial / Denuncia',
    },
    {
      key: '2',
      name: 'John',
      age: 42,
      address: 'Documento adicional ',
    },
  ];

  const dataSource2 = [
    {
      key: '1',
      name: 'Mike',
      age: 32,
      address: '1- Foto daños vehículo',
    },
  ];

  const handleRequired: CheckboxProps['onChange'] = async (e, record) => {
    setReloadDocs(true);
    try {
      const { data } = await toggleDocState(record?.id);
      console.log(data, 'reco');
    } catch (error) {
      if (error?.status === 401) {
        Notifications.error('Error al actualizar', `No tienes los permisos necesarios para realizar esa acción.`);
      }
    } finally {
      setReloadDocs(false);
    }
  };

  const [fileTooBig, setFileTooBig] = useState(false);
  useEffect(() => {
    if (fileTooBig) {
      Notifications.error('Error al cargar', 'El peso del archivo supera el máximo de 10MB.');
    }
  }, [fileTooBig]);

  const handleUploadDocument = async (record: any, e: any) => {
    // console.log('Dod: ', record);
    setFileTooBig(false);

    setReloadDocs(true);
    try {
      const { data } = await uploadFile(
        record?.id,
        e.fileList?.slice(-1).map((file: any) => file.originFileObj)
      );
      console.log(data, 'data');
      Notifications.success('', `Se ha subido el documento "${record.documentName}" satisfactoriamente.`);
      setDownloadFile(data?.[0]?.url);
    } catch (error) {
      console.log(error);
      if (error?.status === 413) {
        setFileTooBig(true);
      }
      if (error?.status === 401) {
        Notifications.error('Error al subir', 'No tienes los permisos suficientes para realizar esta acción.');
      }
    } finally {
      setReloadDocs(false);
    }
  };

  const [video, setVideo] = useState(false);
  const [imgDoc, setImgDoc] = useState(false);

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

  const handleGetDocument = async (record: any) => {
    console.log('record', { record, selectedClaimId });
    setReloadDocs(true);
    try {
      const response = await getUrlFileBase64FromPSS2(selectedClaimId ?? '', record.id);
      const fileExtension = contentTypeMap[record?.filename.split('.').pop().toLowerCase()];
      const byteCharacters = atob(response.data.buffer);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);

      const file = new Blob([byteArray], {
        type: fileExtension,
      });

      const fileURL = URL.createObjectURL(file);
      window.open(fileURL);
    } catch (error) {
      console.error(error);
      if (error.status === 404) {
        Notifications.error('No se encontro el archivo', 'Por favor intente mas tarde.');
      }
      console.log(error, 'eROR');
    } finally {
      setReloadDocs(false);
    }
  };

  const handleGoBack = () => {
    if (showForm === 'showBitacora') {
      setShowForm('firstStep');
    } else {
      setCircleStatus('');
      setFilters({});
      setShowForm('mainView');
      setGetOsId(undefined);
      setServiceOrderData([]);
      setIsRutValid(null);
      setVehicleData(null);
      setReloadTable(false);
    }
  };

  const uploadDocumentsColum = [
    {
      title: 'Obligatorio',
      dataIndex: 'required',
      key: 'required',
      align: 'center',
      width: 100,
      render: (text, record) => (
        <Checkbox
          onChange={(e) =>
            (record?.state && formData?.claimStatus?.name === 'EN PROCESO' && userData?.role === 'PSS_ADMIN') ||
            (record?.state && formData?.claimStatus?.name === 'INGRESADO' && userData?.role === 'PSS_ADMIN')
              ? handleRequired(e, record)
              : {}
          }
          checked={record?.state ? record?.required : false}
        />
      ),
    },
    {
      title: 'Opcional',
      dataIndex: 'required',
      key: 'required',
      align: 'center',
      width: 100,
      render: (text, record) => (
        <Checkbox
          onChange={(e) =>
            (record?.state && formData?.claimStatus?.name === 'EN PROCESO' && userData?.role === 'PSS_ADMIN') ||
            (record?.state && formData?.claimStatus?.name === 'INGRESADO' && userData?.role === 'PSS_ADMIN' ? handleRequired(e, record) : {})
          }
          checked={record?.state ? !record?.required : false}
        />
      ),
    },
    {
      title: 'Nombre',
      dataIndex: 'description',
      key: 'description',
      align: 'left',
      width: 400,
      render: (text, record) =>
        record?.code === 'CROB' ? (
          <div>
            <Row>
              <Col>
                <div onClick={() => console.log(record, 'record')} style={{ color: record?.state ? '' : '#8C8C8C', textAlign: 'left' }}>
                  {record?.documentName}
                </div>
              </Col>
              <Col style={{ marginLeft: '6px' }}>
                <a style={{ textDecoration: 'underline', color: '#FF5F00' }} href={Cuestionario} download="cuestionario_robo.pdf">
                  Descargar cuestionario
                </a>
              </Col>
            </Row>
            {/* <div onClick={() => console.log(record, 'record')} style={{ color: record?.state ? '' : '#8C8C8C', textAlign: 'left' }}>
              {record?.documentName.includes('Documento adicional') ? record?.description : record?.documentName}
            </div> */}
          </div>
        ) : record?.code === 'FDF' ? (
          <div>
            <Row>
              <Col>
                <div onClick={() => console.log(record, 'record')} style={{ color: record?.state ? '' : '#8C8C8C', textAlign: 'left' }}>
                  {record?.documentName}
                </div>
              </Col>
              <Col style={{ marginLeft: '6px' }}>
                <BlobProvider document={<SignatureDeclarations state={formData} />}>
                  {({ blob, url, loading, error }) => {
                    return (
                      <a href={url as string} download="FDF.pdf" style={{ textDecoration: 'underline', color: '#FF5F00' }}>
                        {' '}
                        Descargar declaración
                      </a>
                    );
                  }}
                </BlobProvider>
              </Col>
            </Row>
          </div>
        ) : (
          <div onClick={() => console.log(record, 'record')} style={{ color: record?.state ? '' : '#8C8C8C', textAlign: 'left' }}>
            {record?.documentName.includes('Documento adicional') ? record?.description : record?.documentName}
          </div>
        ),
    },
    {
      title: 'Visualizar',
      dataIndex: 'address',
      align: 'center',
      key: 'address',
      width: 80,
      render: (text, record) =>
        record?.state && record?.filename !== null ? (
          <EyeOutlined
            onClick={() => (record?.filename !== null ? handleGetDocument(record) : {})}
            style={{ fontSize: '18px', color: '#FF5F00', cursor: 'pointer' }}
          />
        ) : (record?.state === true && record?.filename === null) || record?.state === false ? (
          <EyeInvisibleOutlined style={{ fontSize: '18px', color: '#8C8C8C' }} />
        ) : (
          <EyeInvisibleOutlined style={{ fontSize: '18px', color: '#FFC53D' }} />
        ),
    },
    {
      title: 'Adjuntar',
      dataIndex: 'address',
      align: 'center',
      key: 'address',
      width: 100,
      render: (text, record) => (
        <Upload
          customRequest={() => {}}
          onChange={(e) =>
            (record?.state && formData?.claimStatus?.name === 'EN PROCESO') || (record?.state && formData?.claimStatus?.name === 'INGRESADO')
              ? handleUploadDocument(record, e)
              : {}
          }
          showUploadList={false}
        >
          {(record?.state && formData?.claimStatus?.name === 'EN PROCESO') || (record?.state && formData?.claimStatus?.name === 'INGRESADO') ? (
            <UploadOutlined style={{ fontSize: '18px', color: '#FF5F00', cursor: 'pointer' }} />
          ) : (
            <UploadOutlined style={{ fontSize: '18px', color: '#8C8C8C' }} />
          )}
        </Upload>
      ),
    },
    {
      title: 'Estado documento',
      dataIndex: 'address',
      align: 'center',
      width: 120,
      key: 'address',
      render: (text, record) => (
        <>
          {record?.state === true && record?.filename !== null ? (
            <div
              style={{
                padding: '4px 8px 4px 8px',
                backgroundColor: '#F6FFED',
                border: '1px solid #B7EB8F',
                color: '#52C41A',
                borderRadius: '6px',
                textAlign: 'center',
              }}
            >
              Ingresado
            </div>
          ) : null}
          {record?.state === true && record?.filename === null ? (
            <div
              style={{
                padding: '4px 8px 4px 8px',
                backgroundColor: '#FFF1F0',
                border: '1px solid #FFA39E',
                color: '#FF4D4F',
                borderRadius: '6px',
                textAlign: 'center',
              }}
            >
              Pendiente
            </div>
          ) : null}
          {record?.state === false ? (
            <div
              style={{
                padding: '4px 8px 4px 8px',
                backgroundColor: '#FAFAFA',
                border: '1px solid #BFBFBF',
                color: '#8C8C8C',
                borderRadius: '6px',
                textAlign: 'center',
              }}
            >
              No aplica
            </div>
          ) : null}
        </>
      ),
    },
    {
      title: '',
      dataIndex: 'address',
      align: 'center',
      key: 'address',
      width: 100,
      render: (text, record) =>
        record?.documentName?.includes('Documento adicional') ? (
          <DeleteOutlined
            onClick={() =>
              (record?.filename !== null && formData?.claimStatus?.name === 'EN PROCESO') ||
              (record?.filename !== null && formData?.claimStatus?.name === 'INGRESADO')
                ? handleClearDocument(record)
                : {}
            }
            style={{
              fontSize: '18px',
              color:
                (record?.filename !== null && formData?.claimStatus?.name === 'EN PROCESO') ||
                (record?.filename !== null && formData?.claimStatus?.name === 'INGRESADO')
                  ? '#FF5F00'
                  : '#8C8C8C',
              cursor: 'pointer',
            }}
          />
        ) : (
          <ClearOutlined
            onClick={() =>
              (record?.filename !== null && formData?.claimStatus?.name === 'EN PROCESO') ||
              (record?.filename !== null && formData?.claimStatus?.name === 'INGRESADO')
                ? handleClearDocument(record)
                : {}
            }
            style={{
              fontSize: '18px',
              color:
                (record?.filename !== null && formData?.claimStatus?.name === 'EN PROCESO') ||
                (record?.filename !== null && formData?.claimStatus?.name === 'INGRESADO')
                  ? '#FF5F00'
                  : '#8C8C8C',
              cursor: 'pointer',
            }}
          />
        ),
    },
  ];

  const handlePanel = (key: string | string[]) => {
    console.log(key);
  };

  const handleDocumentType = (e: any) => {
    setSameData(e.target.checked);
  };

  const exceptionalGet = (e: RadioChangeEvent) => {
    setExceptional(e.target.value);
  };

  const personOrVehicleInvolved = (e: RadioChangeEvent) => {
    setPersonOrVehicle(e.target.value);
  };

  return (
    <>
      <AppLayout>
        {isDeleting && <Spin fullscreen />}
        {showForm === 'mainView' ? (
          <div style={{ display: 'flex', backgroundColor: '#F7F5F5' }}>
            <div
              style={{
                display: 'flex',
                width: '100%',
                minHeight: '100%',
                marginTop: '30px',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '700', fontSize: '24px' }}>Declaración de siniestros / Análisis de siniestro</Text>
                {(userData?.permissions?.includes('PSS_CLAIM_ANALYSIS_CREATE_CLAIM') && userData?.role === 'PSS_ADMIN') ||
                userData?.role === 'PSS_ANALYSTS_CLAIMS' ? (
                  <Button
                    onClick={() => setShowForm('createSinister')}
                    style={{
                      marginRight: '30px',
                      backgroundColor: '#FF5F00',
                      color: 'white',
                      width: '206px',
                      height: '38px',
                      borderRadius: '36px',
                    }}
                    icon={<PlusOutlined />}
                  >
                    {' '}
                    Crear siniestro
                  </Button>
                ) : null}
              </div>

              <div
                style={{
                  backgroundColor: 'white',
                  width: '98%',
                  height: '250px',
                  marginRight: '18px',
                  marginTop: '30px',
                  borderRadius: '10px',
                }}
              >
                <div
                  style={{
                    fontWeight: '700',
                    marginTop: '18px',
                    marginLeft: '18px',
                  }}
                >
                  Declaración de siniestros
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-evenly',
                    alignItems: 'center',
                    marginTop: '22px',
                  }}
                >
                  <div
                    onClick={() => handleClaimStatusFilter('INGRESADO')}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      backgroundColor: circleStatus === 'INGRESADO' ? '#FF7A45' : '',
                      borderRadius: '100%',
                      width: '166px',
                      height: '166px',
                      justifyContent: 'center',
                      border: circleStatus === 'INGRESADO' ? '' : '12px solid #FF7A45',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: '40px',
                        color: circleStatus === 'INGRESADO' ? 'white' : '#FF7A45',
                      }}
                    >
                      {reportStatus?.joined || '-'}
                    </Text>
                    <span
                      style={{
                        fontSize: '18px',
                        color: circleStatus === 'INGRESADO' ? 'white' : '#FF7A45',
                        marginBottom: '25px',
                      }}
                    >
                      Ingresados
                    </span>
                  </div>
                  <div
                    onClick={() => handleClaimStatusFilter('EN PROCESO')}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      backgroundColor: circleStatus === 'EN PROCESO' ? '#FFC53D' : '',
                      borderRadius: '100%',
                      width: '166px',
                      height: '166px',
                      justifyContent: 'center',
                      border: circleStatus === 'EN PROCESO' ? '' : '12px solid #FFC53D',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: '45px',
                        color: circleStatus === 'EN PROCESO' ? 'white' : '#FFC53D',
                      }}
                    >
                      {reportStatus?.inProgress || '-'}
                    </Text>
                    <span
                      style={{
                        fontSize: '18px',
                        color: circleStatus === 'EN PROCESO' ? 'white' : '#FFC53D',
                        marginBottom: '25px',
                      }}
                    >
                      En proceso
                    </span>
                  </div>
                  <div
                    onClick={() => handleClaimStatusFilter('ACOGIDO')}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      borderRadius: '100%',
                      width: '166px',
                      height: '166px',
                      justifyContent: 'center',
                      backgroundColor: circleStatus === 'ACOGIDO' ? '#73D13D' : '',
                      border: circleStatus === 'ACOGIDO' ? '' : '12px solid #73D13D',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: '40px',
                        color: circleStatus === 'ACOGIDO' ? 'white' : '#73D13D',
                      }}
                    >
                      {reportStatus?.accepted || '-'}
                    </Text>
                    <span
                      style={{
                        fontSize: '18px',
                        color: circleStatus === 'ACOGIDO' ? 'white' : '#73D13D',
                        marginBottom: '25px',
                      }}
                    >
                      Acogidos
                    </span>
                  </div>
                  <div
                    onClick={() => handleClaimStatusFilter('NO ACOGIDO')}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',

                      borderRadius: '100%',
                      width: '166px',
                      height: '166px',
                      justifyContent: 'center',
                      backgroundColor: circleStatus === 'NO ACOGIDO' ? '#40A9FF' : '',
                      border: circleStatus === 'NO ACOGIDO' ? '' : '12px solid #40A9FF',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: '40px',
                        color: circleStatus === 'NO ACOGIDO' ? 'white' : '#40A9FF',
                      }}
                    >
                      {reportStatus?.notAccepted || '-'}
                    </Text>
                    <span
                      style={{
                        fontSize: '18px',
                        color: circleStatus === 'NO ACOGIDO' ? 'white' : '#40A9FF',
                        marginBottom: '25px',
                      }}
                    >
                      No acogidos
                    </span>
                  </div>
                  <div
                    onClick={() => handleClaimStatusFilter('NULO')}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',

                      borderRadius: '100%',
                      width: '166px',
                      height: '166px',
                      justifyContent: 'center',
                      backgroundColor: circleStatus === 'NULO' ? '#FF4D4F' : '',
                      border: circleStatus === 'NULOS' ? '' : '12px solid #FF4D4F',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: '40px',
                        color: circleStatus === 'NULO' ? 'white' : '#FF4D4F',
                      }}
                    >
                      {reportStatus?.nulls || '-'}
                    </Text>
                    <span
                      style={{
                        fontSize: '18px',
                        color: circleStatus === 'NULO' ? 'white' : '#FF4D4F',
                        marginBottom: '25px',
                      }}
                    >
                      Nulos
                    </span>
                  </div>
                </div>
              </div>
              <div
                style={{
                  background: 'white',
                  marginTop: '15px',
                  width: '98%',
                  borderRadius: '10px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    paddingTop: '24px',
                    paddingLeft: '24px',
                    paddingBottom: '24px',
                  }}
                >
                  <div>
                    <img alt="orange-circle-status" style={{ marginRight: '8px' }} src={orangeCircle} />
                  </div>
                  <div
                    style={{
                      fontWeight: '600',
                    }}
                  >
                    Declaración de siniestros {filters?.claimStatus?.toLowerCase()}
                  </div>
                </div>

                <div style={{ display: 'flex' }}>
                  <div style={{ width: '100%' }}>
                    <Search
                      value={inputValue}
                      placeholder="Buscar"
                      onSearch={handleSearch}
                      onChange={(e) => setInputValue(e.target.value)}
                      style={{ width: '19%', marginLeft: '24px' }}
                    />
                    <Divider type="vertical" />
                    <RangePicker
                      format="DD-MM-YYYY"
                      onChange={handleDateRangeChange}
                      value={selectedDateRange}
                      style={{ width: '26%', marginRight: '10px' }}
                    />
                    {checked.includes('Analista') ? (
                      <Select
                        value={filters.analystId || undefined}
                        placeholder="Analista"
                        style={{ width: '15%', marginRight: '10px' }}
                        onChange={(value) => handleAnalist(value)}
                      >
                        {analysts?.map((item) => {
                          return (
                            <Select.Option key={Math.random()} value={item.id}>
                              {item.fullname}
                            </Select.Option>
                          );
                        })}
                      </Select>
                    ) : null}

                    <span
                      onClick={handleClearFilters}
                      style={{
                        textDecoration: 'underline',
                        color: '#FF5F00',
                        cursor: 'pointer',
                      }}
                    >
                      Limpiar
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      marginRight: '15px',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: 'rgba(255, 95, 0, 0.06)',
                        padding: '8px 8px 8px 8px',
                        borderRadius: '6px',
                        marginRight: '15px',
                      }}
                    >
                      <Dropdown trigger={['click']} overlay={renderFiltersMenu}>
                        <img alt="dropdown-menu" style={{ height: '16px', width: '19px' }} src={ColumnIcon} />
                      </Dropdown>
                    </div>
                    <Button
                      onClick={handleExportExcel}
                      style={{
                        width: '164px',
                        height: '38px',
                        backgroundColor: 'white',
                        border: '1px solid #FF5F00',
                        color: '#FF5F00',
                        borderRadius: '36px',
                        marginRight: '15px',
                      }}
                      icon={<FileExcelOutlined />}
                    >
                      <span style={{ fontWeight: '600' }}>Exportar</span>
                    </Button>
                    <div
                      onClick={handleExpandTable}
                      style={{
                        backgroundColor: expandTable ? '#FF5F00' : 'rgba(255, 95, 0, 0.06)',
                        padding: '8px 8px 8px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      <FileSearchOutlined
                        style={{
                          color: expandTable ? 'white' : '#FF5F00',
                          fontSize: '22px',
                        }}
                      />
                    </div>
                  </div>
                </div>
                {checked?.includes('Supervisor') ? (
                  <Select
                    value={filters?.contractSupervisor || undefined}
                    onChange={(value) => handleSupervisor(value)}
                    placeholder="Supervisor"
                    style={{
                      width: '18%',
                      marginRight: '10px',
                      paddingLeft: '25px',
                    }}
                  >
                    {allSupervisors?.map((item) => {
                      return <Select.Option value={item}>{item}</Select.Option>;
                    })}
                  </Select>
                ) : null}

                {checked?.includes('Tipo de siniestro') ? (
                  <Select
                    value={filters?.claimType || undefined}
                    onChange={(value) => handleSinisterType(value)}
                    placeholder="Tipo de siniestro"
                    style={{
                      width: '18%',
                      marginRight: '10px',
                      marginLeft: '22px',
                    }}
                  >
                    {types?.map((item) => {
                      return (
                        <Select.Option key={item.id} value={item.name}>
                          {item.name}
                        </Select.Option>
                      );
                    })}
                  </Select>
                ) : null}
                {checked?.includes('# Reclamacion') ? (
                  <Select
                    value={filters?.claimWarranty || undefined}
                    onChange={(value) => handleReclamation(value)}
                    placeholder="# Reclamación"
                    style={{ width: '18%', marginRight: '10px' }}
                  >
                    {guarantee?.map((item) => {
                      return (
                        <Select.Option key={Math.random()} value={item}>
                          {item}
                        </Select.Option>
                      );
                    })}
                  </Select>
                ) : null}
                <Row>
                  <Col style={{ width: '100%' }}>
                    <ReactDragListView.DragColumn
                      onDragEnd={onDragEnd}
                      nodeSelector="th"
                      handleSelector="dragHandler"
                      ignoreSelector="react-resizable-handle"
                    >
                      <Table
                        bordered
                        onRow={(record, rowIndex) => {
                          return {
                            onClick: (event) => {
                              if (event.detail === 2) handleDoubleClick(record);
                            }, // click row
                          };
                        }}
                        style={{
                          marginTop: '18px',
                        }}
                        dataSource={claims}
                        components={components}
                        loading={loadingTable}
                        columns={tableColumns}
                        onChange={handlePaginationChange}
                        scroll={{ x: 'max-content' }}
                        pagination={{
                          current: currentPage,
                          pageSize,
                          total,
                          position: ['bottomCenter'],
                          showSizeChanger: false,
                        }}
                      />
                    </ReactDragListView.DragColumn>
                  </Col>
                </Row>
                {isModalOpen ? (
                  <ReassignAnalystModal
                    isModalOpen={isModalOpen}
                    handleCancel={handleCancel}
                    handleAnalystChange={handleAnalystChange}
                    assignAnalist={assignAnalist}
                    reassing={reassing}
                    analysts={analysts}
                  />
                ) : null}

                {unLinkModal.show ? (
                  <UnlinkOsModal
                    isModalOpen={unLinkModal.show}
                    handleCancel={() => setUnLinkModal({ show: false, claimId: null, loading: false })}
                    handleUnLinkOs={handleUnLinkOs}
                    loading={unLinkModal.loading}
                  />
                ) : null}

                <MainDrawerView
                  onCreatedBlog={(id) => setCreatedBlogId(id)}
                  blogRecord={blogRecord}
                  form={form}
                  onClose={onClose}
                  open={open}
                  blogEntry={blogEntry}
                  setShowForm={setShowForm}
                  bitacoraData={bitacoraData}
                  putClaim={putClaim}
                />
              </div>
            </div>
          </div>
        ) : null}
        {showForm === 'showBitacora' ? (
          <div style={{ width: '80%', maxHeight: '800px' }}>
            <BitacoraScreen
              onClose={onClose}
              blogEntry={blogEntry}
              bitacoraData={bitacoraData}
              claimId={selectedClaimId}
              setShowForm={setShowForm}
              onCreatedBlog={(id) => setCreatedBlogId(id)}
              putClaim={putClaim}
              handleGoBack={handleGoBack}
              blogTotal={blogTotal}
              handleBlogPageChange={handleBlogPageChange}
            />
          </div>
        ) : null}

        {showForm !== 'mainView' && showForm !== 'showBitacora' && (
          <GoBack
            showActions={showForm !== 'createSinister' ? true : false}
            hadleOpenStatus={hadleOpenStatus}
            setShowForm={setShowForm}
            handleGoBack={handleGoBack}
            title={showForm !== 'createSinister' ? 'Gestionar' : 'Crear siniestro'}
            setModalStatusOpen={setModalStatusOpen}
            handleDownload={handleDownload}
            loadingAnexo={loadingAnexo}
            handleResendEmail={handleResendEmail}
            showReason={showReason}
            loadingOnResend={loadingOnResend}
          />
        )}

        <Form
          onFinish={onSubmit}
          style={{ width: '95%' }}
          form={form} // Here
          name="management"
          labelCol={{
            span: 24,
          }}
          layout="horizontal"
          // onChange={() => {
          //   if (showForm !== "seventhStep") {
          //     form.submit();
          //   }
          // }}
        >
          {showForm === 'firstStep' ? (
            <div style={{ width: '100%' }}>
              <ManagementViewFirstForm
                loadingSelector={loadingSelector}
                searchingRut={searchingRut}
                isRutValid={isRutValid}
                handleRutSearch={handleRutSearch}
                handleEmails={handleEmails}
                emailsStepOne={emailsStepOne}
                handleDownload={handleDownload}
                loadingAnexo={loadingAnexo}
                handleResendEmail={handleResendEmail}
                setClientName={setClientName}
                handleDocChange={handleDocChange}
                handleDocChange2={handleDocChange2}
                docType={docType}
                setDocNumber={setDocNumber}
                setDocType={setDocType}
                handleDocumentType={handleDocumentType}
                form={form}
                setModalStatusOpen={setModalStatusOpen}
                hadleOpenStatus={hadleOpenStatus}
                handleOsChange={handleOsChange}
                emails={emails}
                setEmails={setEmails}
                serviceOrderData={serviceOrderData}
                closeCreateServiceOrder={closeCreateServiceOrder}
                setShowForm={setShowForm}
                showForm={showForm}
                formData={formData}
                showCreateServiceOrder={showCreateServiceOrder}
                selectedServiceOrder={selectedServiceOrder}
                setSelectedServiceOrder={setSelectedServiceOrder}
                setGetOsId={setGetOsId}
                filteredOs={filteredOs}
                getRut={getRut}
                getName={getName}
                getTelf={getTelf}
                guarantee={guarantee}
                openCreate={openCreate}
                handleCancel={handleCancel}
                handleGuarantee={handleGuarantee}
                handleCreateOS={handleCreateOS}
                clean={clean}
                vehicleData={vehicleData}
                loading={loading}
                setOpenCreate={setOpenCreate}
                docType2={docType2}
                getRequestData={getRequestData}
                handleOsModalOk={handleOsModalOk}
                osModalOpen={osModalOpen}
                handleOsModalCancel={handleOsModalCancel}
                loadingButton={loadingButton}
              />
            </div>
          ) : null}
          {showForm === 'secondStep' ? (
            <div style={{ width: '100%' }}>
              <ManagementViewSecondForm
                loadingSelector={loadingSelector}
                filterLic={filterLic}
                handleDriverEmails={handleDriverEmails}
                emailsStepTwo={emailsStepTwo}
                onChangeLicense={onChangeLicense}
                docType3={docType3}
                validLicense={validLicense}
                setDocType3={setDocType3}
                handleDocChange3={handleDocChange3}
                form={form}
                docRut={docRut}
                handleDownload={handleDownload}
                loadingAnexo={loadingAnexo}
                handleResendEmail={handleResendEmail}
                licenseDoc={licenseDoc}
                setModalStatusOpen={setModalStatusOpen}
                handleOsChange={handleOsChange}
                emails={emails}
                hadleOpenStatus={hadleOpenStatus}
                setEmails={setEmails}
                licenseTypes={licenseTypes}
                licenseClasses={licenseClasses}
                identifier={identifier}
                uploadProp={uploadProp}
                onIdentifierChange={onIdentifierChange}
                serviceOrderData={serviceOrderData}
                setShowForm={setShowForm}
                showForm={showForm}
                formData={formData}
                showCreateServiceOrder={showCreateServiceOrder}
                guarantee={guarantee}
                openCreate={openCreate}
                handleCancel={handleCancel}
                handleGuarantee={handleGuarantee}
                handleCreateOS={handleCreateOS}
                clean={clean}
                vehicleData={vehicleData}
                loading={loading}
                setOpenCreate={setOpenCreate}
                fileListRut={fileListRut}
                setFileListRut={setFileListRut}
                fileListLicense={fileListLicense}
                setFileListLicense={setFileListLicense}
                getRequestData={getRequestData}
                handleOsModalOk={handleOsModalOk}
                osModalOpen={osModalOpen}
                handleOsModalCancel={handleOsModalCancel}
                filteredOs={filteredOs}
                loadingButton={loadingButton}
              />
            </div>
          ) : null}
          {showForm === 'thirdStep' ? (
            <div style={{ width: '100%' }}>
              <ManagementViewThirdForm
                loadingSelector={loadingSelector}
                form={form}
                showDenuncia={showDenuncia}
                fileListAlkol={fileListAlkol}
                setFileListAlkol={setFileListAlkol}
                handleDownload={handleDownload}
                loadingAnexo={loadingAnexo}
                handleResendEmail={handleResendEmail}
                setModalStatusOpen={setModalStatusOpen}
                hadleOpenStatus={hadleOpenStatus}
                uploadProp={uploadProp}
                handleOsChange={handleOsChange}
                identifier={identifier}
                onIdentifierChange={onIdentifierChange}
                serviceOrderData={serviceOrderData}
                setShowForm={setShowForm}
                showForm={showForm}
                formData={formData}
                region={region}
                commune={commune}
                handleRegionChange={handleRegionChange}
                showCreateServiceOrder={showCreateServiceOrder}
                guarantee={guarantee}
                openCreate={openCreate}
                handleCancel={handleCancel}
                handleGuarantee={handleGuarantee}
                handleCreateOS={handleCreateOS}
                clean={clean}
                vehicleData={vehicleData}
                loading={loading}
                setOpenCreate={setOpenCreate}
                getRequestData={getRequestData}
                onCourtChange={onCourtChange}
                hasCourtDate={hasCourtDate}
                alkolDoc={alkolDoc}
                onDenuncia={onDenuncia}
                handleOsModalOk={handleOsModalOk}
                osModalOpen={osModalOpen}
                handleOsModalCancel={handleOsModalCancel}
                filteredOs={filteredOs}
                loadingButton={loadingButton}
              />
            </div>
          ) : null}
          {showForm === 'fourthStep' ? (
            <div style={{ width: '100%' }}>
              <ManagementViewFourthForm
                loadingSelector={loadingSelector}
                form={form}
                handleDownload={handleDownload}
                loadingAnexo={loadingAnexo}
                handleResendEmail={handleResendEmail}
                setModalStatusOpen={setModalStatusOpen}
                hadleOpenStatus={hadleOpenStatus}
                handleOsChange={handleOsChange}
                serviceOrderData={serviceOrderData}
                setShowForm={setShowForm}
                showForm={showForm}
                formData={formData}
                signages={signages}
                showCreateServiceOrder={showCreateServiceOrder}
                onChangeCauses={onChangeCauses}
                types={types}
                causes={causes}
                guarantee={guarantee}
                openCreate={openCreate}
                handleCancel={handleCancel}
                handleGuarantee={handleGuarantee}
                handleCreateOS={handleCreateOS}
                clean={clean}
                vehicleData={vehicleData}
                loading={loading}
                setOpenCreate={setOpenCreate}
                handleOsModalOk={handleOsModalOk}
                osModalOpen={osModalOpen}
                handleOsModalCancel={handleOsModalCancel}
                filteredOs={filteredOs}
                loadingButton={loadingButton}
              />
            </div>
          ) : null}
          {showForm === 'fifthStep' ? (
            <div style={{ width: '100%' }}>
              <ManagementViewFifthForm
                loadingSelector={loadingSelector}
                personOrVehicleInvolved={personOrVehicleInvolved}
                personOrVehicle={personOrVehicle}
                form={form}
                handleDownload={handleDownload}
                loadingAnexo={loadingAnexo}
                handleResendEmail={handleResendEmail}
                setModalStatusOpen={setModalStatusOpen}
                hadleOpenStatus={hadleOpenStatus}
                handleOsChange={handleOsChange}
                serviceOrderData={serviceOrderData}
                setShowForm={setShowForm}
                onIdentifierChange={onIdentifierChange}
                identifier={identifier}
                showForm={showForm}
                formData={formData}
                onChange={onChange}
                hasThirdPartyInfo={hasThirdPartyInfo}
                showCreateServiceOrder={showCreateServiceOrder}
                onThirdPartyChange={onThirdPartyChange}
                guarantee={guarantee}
                openCreate={openCreate}
                handleCancel={handleCancel}
                handleGuarantee={handleGuarantee}
                handleCreateOS={handleCreateOS}
                clean={clean}
                vehicleData={vehicleData}
                loading={loading}
                setOpenCreate={setOpenCreate}
                handleOsModalOk={handleOsModalOk}
                osModalOpen={osModalOpen}
                handleOsModalCancel={handleOsModalCancel}
                filteredOs={filteredOs}
                loadingButton={loadingButton}
              />
            </div>
          ) : null}
          {showForm === 'sixthStep' ? (
            <div style={{ width: '100%' }}>
              <ManagementViewSixthForm
                clean={clean}
                loadingSelector={loadingSelector}
                form={form}
                setReloadDocs={setReloadDocs}
                handleDownload={handleDownload}
                loadingAnexo={loadingAnexo}
                handleResendEmail={handleResendEmail}
                setModalStatusOpen={setModalStatusOpen}
                hadleOpenStatus={hadleOpenStatus}
                handleOsChange={handleOsChange}
                serviceOrderData={serviceOrderData}
                setShowForm={setShowForm}
                dataSource={dataSource}
                dataSource2={dataSource2}
                showForm={showForm}
                uploadDocumentsColum={uploadDocumentsColum}
                formData={formData}
                showCreateServiceOrder={showCreateServiceOrder}
                documents={formData?.documents}
                guarantee={guarantee}
                openCreate={openCreate}
                handleCancel={handleCancel}
                handleGuarantee={handleGuarantee}
                handleCreateOS={handleCreateOS}
                vehicleData={vehicleData}
                loading={loading}
                setOpenCreate={setOpenCreate}
                handleOsModalOk={handleOsModalOk}
                osModalOpen={osModalOpen}
                handleOsModalCancel={handleOsModalCancel}
                filteredOs={filteredOs}
                loadingButton={loadingButton}
              />
            </div>
          ) : null}
          {showForm === 'seventhStep' ? (
            <div style={{ width: '100%' }}>
              <ManagementViewSeventhForm
                clean={clean}
                loadingSelector={loadingSelector}
                ptDescription={ptDescription}
                form={form}
                onVehicleFound={onVehicleFound}
                handleDownload={handleDownload}
                loadingAnexo={loadingAnexo}
                handleResendEmail={handleResendEmail}
                exceptionalGet={exceptionalGet}
                exceptional={exceptional}
                handleRescueVehicle={handleRescueVehicle}
                rescueVehicle={rescueVehicle}
                setModalStatusOpen={setModalStatusOpen}
                hadleOpenStatus={hadleOpenStatus}
                handleOsChange={handleOsChange}
                handlePanel={handlePanel}
                serviceOrderData={serviceOrderData}
                onIdentifierChange={onIdentifierChange}
                identifier={identifier}
                setShowForm={setShowForm}
                showForm={showForm}
                formData={formData}
                showCreateServiceOrder={showCreateServiceOrder}
                handleLoseType={handleLoseType}
                loseType={loseType}
                onGpsChange={onGpsChange}
                gps={gps}
                onHasKeyChange={onHasKeyChange}
                hasKeys={hasKeys}
                onFoundReportChange={onFoundReportChange}
                foundReport={foundReport}
                vehicleFound={vehicleFound}
                totalLoss={totalLoss}
                totalLossGpsStatus={filteredOs?.[0]}
                onChangeDescription={onChangeDescription}
                coverages={coverages}
                lossLocations={lossLocations}
                gpsStatus={gpsStatus}
                categories={categories}
                loadingPreventiveOne={loadingPreventiveOne}
                loadingPreventiveTwo={loadingPreventiveTwo}
                loadingPreventiveThird={loadingPreventiveThird}
                handleFirstPreventive={handleFirstPreventive}
                handleSecondPreventive={handleSecondPreventive}
                handleThirdPreventive={handleThirdPreventive}
                guarantee={guarantee}
                openCreate={openCreate}
                handleCancel={handleCancel}
                handleGuarantee={handleGuarantee}
                handleCreateOS={handleCreateOS}
                vehicleData={vehicleData}
                loading={loading}
                setOpenCreate={setOpenCreate}
                getRequestData={getRequestData}
                handleOsModalOk={handleOsModalOk}
                osModalOpen={osModalOpen}
                handleOsModalCancel={handleOsModalCancel}
                filteredOs={filteredOs}
                loadingButton={loadingButton}
                lossDeclarationChange={lossDeclarationChange}
              />
            </div>
          ) : null}
        </Form>
        {showForm === 'createSinister' ? (
          <div style={{ width: '100%' }}>
            <CreateSinister
              setClean={setClean}
              clean={clean}
              setDescriptionName={setDescriptionName}
              setLoseType={setLoseType}
              loadingButton={loadingButton}
              hadleOpenStatus={hadleOpenStatus}
              analysts={analysts}
              handleOsChange={handleOsChange}
              emails={emails}
              setEmails={setEmails}
              guarantee={guarantee}
              vehicleData={vehicleData}
              setVehicleData={setVehicleData}
              serviceOrderData={serviceOrderData}
              closeCreateServiceOrder={closeCreateServiceOrder}
              openCreate={openCreate}
              handleCancel={handleCancel}
              setShowForm={setShowForm}
              showForm={showForm}
              formData={formData}
              showCreateServiceOrder={showCreateServiceOrder}
              handleGuarantee={handleGuarantee}
              setGetOsId={setGetOsId}
              filteredOs={filteredOs}
              getRut={getRut}
              getName={getName}
              getTelf={getTelf}
              handleLoseType={handleLoseType}
              loseType={loseType}
              onGpsChange={onGpsChange}
              gps={gps}
              onHasKeyChange={onHasKeyChange}
              hasKeys={hasKeys}
              onVehicleFound={onVehicleFound}
              vehicleFound={vehicleFound}
              totalLoss={totalLoss}
              onChangeDescription={onChangeDescription}
              coverages={coverages}
              lossLocations={lossLocations}
              gpsStatus={gpsStatus}
              categories={categories}
              sinisterSeverities={sinisterSeverities}
              claimTypes={types}
              selectedServiceOrder={selectedServiceOrder}
              setSelectedServiceOrder={setSelectedServiceOrder}
              descriptionName={descriptionName}
              loading={loading}
              setLoading={setLoading}
              setOpenCreate={setOpenCreate}
              setWarrantyClaim={setWarrantyClaim}
              warrantyClaim={warrantyClaim}
              setServiceOrderData={setServiceOrderData}
            />
          </div>
        ) : null}

        <a style={{ display: 'none' }} id="thebutton" download="Tabla de siniestros.pdf" onClick={() => window.open(excelUrl?.url, '_blank')}>
          {' '}
          Download Here{' '}
        </a>

        <a style={{ display: 'none' }} id="thebutton2" onClick={() => window.open(anexoAUrl, '_blank')}>
          {' '}
          Download Here{' '}
        </a>

        <a style={{ display: 'none' }} id="thebutton3" href={docURL} target="_blank" rel="noreferrer">
          {' '}
          Download Here{' '}
        </a>

        {UpdateStatusModal}
        {ViewDocument}
        <Modal
          title={
            <div style={{ paddingLeft: '60px', paddingRight: '70px', paddingTop: '32px' }}>
              <Row justify="space-between" align="middle">
                <Col style={{ fontSize: '18px', fontWeight: '700' }}>Asignar aviso de robo</Col>
                <Col>
                  <Button
                    onClick={handleTheftCancel}
                    style={{
                      border: 'none',
                      padding: '5px 8px',
                      color: '#FF3200',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(255, 50, 0, 0.06)',
                    }}
                  >
                    <CloseOutlined />
                  </Button>
                </Col>
              </Row>
            </div>
          }
          width={576}
          footer={null}
          closable={false}
          open={theftNotification}
          onCancel={handleTheftCancel}
        >
          <div style={{ paddingLeft: '60px', paddingRight: '80px' }}>
            <p style={{ margin: 0 }}>ID siniestro: {putClaim?.shortId ?? 'No disponible'} </p>
            <p style={{ margin: 0 }}>Patente: {putClaim?.vehicle?.deviceId}</p>
            <p style={{ margin: 0, paddingTop: '16px', paddingBottom: '8px' }}>Asociar ID de robo</p>
            <Form
              onFinish={onSubmitTheft}
              form={form}
              style={{ width: '95%' }}
              name="theftNotification"
              labelCol={{
                span: 24,
              }}
              layout="horizontal"
            >
              <Form.Item name="theftId">
                <Select
                  options={theftIdItems?.map((item) => {
                    return {
                      label: item.shortId,
                      value: item.id,
                    };
                  })}
                  placeholder="Seleccionar"
                  style={{ width: '90%' }}
                />
              </Form.Item>

              <Row style={{ marginTop: '26px', marginBottom: '40px' }}>
                <Col style={{ marginRight: '26px' }}>
                  <Button
                    style={{
                      width: '168px',
                      borderRadius: '36px',
                      color: '#FF5F00',
                      borderColor: '#FF5F00',
                      height: '42px',
                    }}
                    onClick={handleTheftCancel}
                  >
                    Cancelar
                  </Button>
                </Col>
                <Col>
                  <Button
                    onClick={() => form.submit()}
                    style={{
                      width: '168px',
                      borderRadius: '36px',
                      backgroundColor: '#FF5F00',
                      color: 'white',
                      height: '42px',
                    }}
                  >
                    Asignar
                  </Button>
                </Col>
              </Row>
            </Form>
          </div>
        </Modal>
      </AppLayout>
    </>
  );
}
