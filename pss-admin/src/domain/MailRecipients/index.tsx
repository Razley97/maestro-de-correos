import React, { useMemo, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import {
  Badge,
  Button,
  Col,
  Divider,
  Dropdown,
  Input,
  Row,
  Select,
  Table,
  Typography,
} from 'antd';
import { useMediaPredicate } from 'react-media-hook';
import { EllipsisOutlined, PlusOutlined } from '@ant-design/icons';
import useTableQuery from '../../Hooks/useTableQuery';
import useMailRecipients from './hooks/useMailRecipients';
import useFilters from './hooks/useFilters';
import RecipientFormModal from './components/RecipientFormModal';
import ConfirmActionModal from './components/ConfirmActionModal';
import Notifications from '../../components/Notifications';
import {
  createMailRecipient,
  updateMailRecipient,
  deleteMailRecipient,
} from '../../requests/mail-recipients';
import { MailRecipient, MailRecipientFormValues } from './types';

const { Search } = Input;

function MailRecipients() {
  const biggerThan900 = useMediaPredicate('(min-width: 900px)');

  // --- Filters & pagination ---
  const { filters, handleFilters, clearFilters } = useFilters();
  const { currentPage, handlePaginationChange, setCurrentPage, query } = useTableQuery();
  const [inputValue, setInputValue] = useState('');
  const [reloadFlag, setReloadFlag] = useState(false);

  // --- Data ---
  const memoizedQuery = useMemo(() => ({ ...query, pageSize: 10 }), [query]);
  const { recipients, total, loading, notificationTypes, recipientTypes } = useMailRecipients({
    query: memoizedQuery,
    filters,
    reloadFlag,
  });

  // --- Modal state ---
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [editingRecipient, setEditingRecipient] = useState<MailRecipient | null>(null);

  // --- Confirm modal state ---
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    type: 'toggle' | 'delete' | null;
    recipient: MailRecipient | null;
  }>({ open: false, type: null, recipient: null });
  const [confirmLoading, setConfirmLoading] = useState(false);

  // --- Search ---
  const handleSearch = (value: string): void => {
    setCurrentPage(1);
    handleFilters('search', inputValue ?? value);
  };

  const handleNotificationFilter = (value: string): void => {
    setCurrentPage(1);
    handleFilters('notificationTypeId', value);
  };

  const handleClearFilters = () => {
    clearFilters();
    setInputValue('');
  };

  // --- CRUD handlers ---
  const triggerReload = () => setReloadFlag((prev) => !prev);

  const openCreateModal = () => {
    setEditingRecipient(null);
    setFormModalOpen(true);
  };

  const openEditModal = (record: MailRecipient) => {
    setEditingRecipient(record);
    setFormModalOpen(true);
  };

  const closeFormModal = () => {
    setFormModalOpen(false);
    setEditingRecipient(null);
  };

  const handleFormSubmit = async (values: MailRecipientFormValues) => {
    setFormLoading(true);
    try {
      if (editingRecipient) {
        await updateMailRecipient(editingRecipient.id, values);
        Notifications.success(
          'Destinatario actualizado',
          'El usuario fue editado correctamente'
        );
      } else {
        await createMailRecipient(values);
        Notifications.success(
          'Destinatario creado',
          'El usuario fue creado correctamente'
        );
      }
      closeFormModal();
      triggerReload();
    } catch (error: any) {
      console.error(error);
      if (error?.status === 401) {
        Notifications.error('Sin permisos', 'No tienes los permisos suficientes para realizar esta acción.');
      } else {
        Notifications.error(
          'Error',
          'Hubo un error, vuelva a intentarlo. Si el problema persiste contactar a la mesa de ayuda'
        );
      }
    } finally {
      setFormLoading(false);
    }
  };

  // --- Toggle / Delete confirm ---
  const openConfirmModal = (type: 'toggle' | 'delete', recipient: MailRecipient) => {
    setConfirmModal({ open: true, type, recipient });
  };

  const closeConfirmModal = () => {
    setConfirmModal({ open: false, type: null, recipient: null });
  };

  const handleConfirmAction = async () => {
    const { type, recipient } = confirmModal;
    if (!recipient || !type) return;

    setConfirmLoading(true);
    try {
      if (type === 'toggle') {
        await updateMailRecipient(recipient.id, { isActive: !recipient.isActive });
        Notifications.success(
          `Destinatario ${recipient.isActive ? 'desactivado' : 'activado'}`,
          `El usuario fue ${recipient.isActive ? 'desactivado' : 'activado'} correctamente`
        );
      } else if (type === 'delete') {
        await deleteMailRecipient(recipient.id);
        Notifications.success(
          'Destinatario eliminado',
          'El usuario fue eliminado correctamente'
        );
      }
      closeConfirmModal();
      triggerReload();
    } catch (error: any) {
      console.error(error);
      if (error?.status === 401) {
        Notifications.error('Sin permisos', 'No tienes los permisos suficientes para realizar esta acción.');
      } else {
        Notifications.error('Error', 'Hubo un error, vuelva a intentarlo. Si el problema persiste contactar a la mesa de ayuda');
      }
    } finally {
      setConfirmLoading(false);
    }
  };

  const getConfirmModalProps = () => {
    const { type, recipient } = confirmModal;
    if (type === 'delete') {
      return {
        title: '¿Estás seguro de eliminar este destinatario?',
        description: `Se eliminará permanentemente a "${recipient?.fullName}" del maestro de correos.`,
        confirmText: 'Eliminar',
      };
    }
    const action = recipient?.isActive ? 'desactivar' : 'activar';
    return {
      title: `¿Estás seguro de ${action} este destinatario?`,
      description: `Se ${recipient?.isActive ? 'desactivarán' : 'activarán'} las notificaciones para "${recipient?.fullName}".`,
      confirmText: recipient?.isActive ? 'Desactivar' : 'Activar',
    };
  };

  // --- Row action menu ---
  const getMenuItems = (record: MailRecipient) => ({
    items: [
      {
        key: 'edit',
        label: <span style={{ color: '#262626' }}>Editar</span>,
        onClick: () => openEditModal(record),
      },
      {
        key: 'toggle',
        label: <span style={{ color: '#262626' }}>{record.isActive ? 'Desactivar' : 'Activar'}</span>,
        onClick: () => openConfirmModal('toggle', record),
      },
      {
        key: 'delete',
        label: <span style={{ color: '#262626' }}>Eliminar</span>,
        onClick: () => openConfirmModal('delete', record),
      },
    ],
  });

  // --- Columns ---
  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: { compare: () => true },
      render: (text: string, record: MailRecipient) => (
        <span style={{ color: record.isActive ? 'black' : '#8C8C8C' }}>
          {record.fullName}
        </span>
      ),
    },
    {
      title: 'Correo',
      dataIndex: 'email',
      key: 'email',
      sorter: { compare: () => true },
      render: (text: string, record: MailRecipient) => (
        <span style={{ color: record.isActive ? 'black' : '#8C8C8C' }}>
          {record.email}
        </span>
      ),
    },
    {
      title: 'Notificación',
      dataIndex: 'notificationTypes',
      key: 'notificationTypes',
      render: (_text: any, record: MailRecipient) => (
        <span style={{ color: record.isActive ? 'black' : '#8C8C8C' }}>
          {record.notificationTypes?.map((nt) => nt.name).join(', ')}
        </span>
      ),
    },
    {
      title: 'Teléfono',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      render: (text: string, record: MailRecipient) => (
        <span style={{ color: record.isActive ? 'black' : '#8C8C8C' }}>
          {record.phoneNumber || '-'}
        </span>
      ),
    },
    {
      title: 'Estado',
      dataIndex: 'isActive',
      key: 'isActive',
      align: 'center' as const,
      render: (_text: any, record: MailRecipient) => (
        <Badge
          color={record.isActive ? '#3CC68A' : '#D9D9D9'}
          text={
            <span style={{ color: record.isActive ? '#3CC68A' : '#8C8C8C' }}>
              {record.isActive ? 'Activo' : 'Inactivo'}
            </span>
          }
        />
      ),
    },
    {
      title: 'Tipo destinatario',
      dataIndex: 'recipientType',
      key: 'recipientType',
      render: (_text: any, record: MailRecipient) => (
        <span style={{ color: record.isActive ? 'black' : '#8C8C8C' }}>
          {record.recipientType?.name}
        </span>
      ),
    },
    {
      title: 'Acción',
      dataIndex: 'action',
      key: 'action',
      align: 'center' as const,
      render: (_text: any, record: MailRecipient) => (
        <Dropdown menu={getMenuItems(record)} placement="bottomLeft">
          <Button
            style={{
              border: '1px solid rgba(60, 198, 138, 1)',
              borderRadius: '100%',
              padding: 0,
              width: '30px',
              height: '30px',
              backgroundColor: 'rgba(60, 198, 138, 0.08)',
            }}
          >
            <EllipsisOutlined style={{ color: 'rgba(60, 198, 138, 1)' }} />
          </Button>
        </Dropdown>
      ),
    },
  ];

  return (
    <AppLayout>
      <Typography
        style={{
          marginLeft: '16px',
          fontWeight: '700',
          fontSize: '24px',
          marginTop: '16px',
        }}
      >
        Mantenedor de correos
      </Typography>
      <p
        style={{
          marginLeft: '16px',
          marginTop: '4px',
          marginBottom: '0px',
          color: '#8C8C8C',
          fontSize: '14px',
        }}
      >
        Administra los destinatarios fijos de los correos del flujo de siniestros (Preventivo 1 y 2 a la compañía de seguros, copias y copias ocultas). Puedes agregar varios correos por tipo; los inactivos no se incluyen en los envíos.
      </p>

      {/* Filters + Create button */}
      <Row
        align="middle"
        justify="space-between"
        style={{
          backgroundColor: '#FFFFFF',
          margin: '16px 16px 0px 16px',
          borderTopLeftRadius: '10px',
          borderTopRightRadius: '10px',
          padding: '24px 24px 24px 24px',
        }}
      >
        <Col
          style={{
            display: 'flex',
            flexDirection: biggerThan900 ? 'row' : 'column',
            alignItems: biggerThan900 ? 'center' : 'stretch',
            flex: 1,
          }}
        >
          <Col span={biggerThan900 ? 5 : 24}>
            <Search
              value={inputValue}
              placeholder="Buscar por nombre o correo"
              onSearch={handleSearch}
              onChange={(e) => setInputValue(e.target.value)}
              style={{ width: '100%' }}
            />
          </Col>

          {biggerThan900 ? <Divider style={{ height: '25px' }} type="vertical" /> : null}

          <Col span={biggerThan900 ? 5 : 24}>
            <Select
              value={filters?.notificationTypeId || undefined}
              onChange={handleNotificationFilter}
              placeholder="Tipo de notificación"
              allowClear
              style={{
                width: '100%',
                marginTop: biggerThan900 ? '' : '16px',
                marginLeft: biggerThan900 ? '8px' : '',
              }}
            >
              {notificationTypes.map((item) => (
                <Select.Option key={item.id} value={item.id}>
                  {item.name}
                </Select.Option>
              ))}
            </Select>
          </Col>

          {biggerThan900 ? (
            <Col
              onClick={handleClearFilters}
              style={{
                textDecoration: 'underline',
                color: '#3CC68A',
                cursor: 'pointer',
                marginLeft: '16px',
              }}
              span={2}
            >
              Limpiar
            </Col>
          ) : (
            <Button
              onClick={handleClearFilters}
              style={{
                backgroundColor: 'white',
                borderRadius: '36px',
                color: '#3CC68A',
                border: '1px solid #3CC68A',
                marginTop: '16px',
                marginBottom: '16px',
                width: '100%',
                height: '38px',
              }}
              type="primary"
            >
              Limpiar filtros
            </Button>
          )}
        </Col>

        <Col>
          <Button
            onClick={openCreateModal}
            icon={<PlusOutlined />}
            style={{
              borderRadius: '36px',
              backgroundColor: '#3CC68A',
              color: 'white',
              height: '42px',
              border: 'none',
              paddingLeft: '24px',
              paddingRight: '24px',
              marginTop: biggerThan900 ? '' : '16px',
              width: biggerThan900 ? 'auto' : '100%',
            }}
          >
            Agregar correo
          </Button>
        </Col>
      </Row>

      {/* Table */}
      <Row>
        <Row style={{ width: '100%' }}>
          <Col span={24}>
            <Table
              rowKey="id"
              pagination={{
                current: currentPage,
                pageSize: 10,
                position: ['bottomCenter'],
                total,
                showSizeChanger: false,
              }}
              onChange={handlePaginationChange}
              style={{ marginRight: '16px', marginLeft: '16px' }}
              dataSource={recipients}
              columns={columns}
              scroll={{ x: 'max-content' }}
              loading={loading}
            />
          </Col>
        </Row>
      </Row>

      {/* Create / Edit modal */}
      <RecipientFormModal
        open={formModalOpen}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
        recipient={editingRecipient}
        notificationTypes={notificationTypes}
        recipientTypes={recipientTypes}
        loading={formLoading}
      />

      {/* Confirm action modal (toggle status / delete) */}
      <ConfirmActionModal
        open={confirmModal.open}
        onClose={closeConfirmModal}
        onConfirm={handleConfirmAction}
        loading={confirmLoading}
        {...getConfirmModalProps()}
      />
    </AppLayout>
  );
}

export default MailRecipients;
