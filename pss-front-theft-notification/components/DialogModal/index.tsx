import React, { Dispatch, SetStateAction } from 'react';
import { Modal } from 'antd';
import ModalContentProps from '@/common/types/modalContentProps';
import ModalTypes from '@/common/enums/modalTypes';

interface DialogModalProps {
  isOpen: boolean;
  // eslint-disable-next-line no-unused-vars
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  modalContent: ModalContentProps;
  confirmAction: () => void;
}

const DialogModal = ({
  isOpen,
  setIsOpen,
  confirmAction,
  modalContent,
}: DialogModalProps) => {
  const handleOk = () => {
    confirmAction();
  };

  const handleCancel = () => {
    setIsOpen(false);
  };

  return (
    <Modal
      title={modalContent.title}
      open={isOpen}
      onOk={modalContent.type === ModalTypes.success ? handleCancel : handleOk}
      onCancel={handleCancel}
      style={{ padding: '20px' }}
      classNames={{
        body: 'mb-10',
        footer: 'flex justify-center',
      }}
      width={600}
      cancelButtonProps={{
        size: 'small',
        className: 'btn btn-outline rounded-full w-1/2',
      }}
      cancelText={
        modalContent.type === ModalTypes.confirm ? 'Volver a revisar' : null
      }
      okButtonProps={{
        className: 'btn btn-primary text-white rounded-full w-1/3',
        size: 'small',
      }}
      okText={
        modalContent.type === ModalTypes.confirm ? 'Confirmar' : 'Aceptar'
      }
      footer={(_, { OkBtn, CancelBtn }) => (
        <>
          {modalContent.type === ModalTypes.confirm ? <CancelBtn /> : null}
          <OkBtn />
        </>
      )}>
      {modalContent.body}
    </Modal>
  );
};

export default DialogModal;
