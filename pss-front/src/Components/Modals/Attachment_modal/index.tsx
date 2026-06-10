import { Button, Col, Input, Modal, Row, UploadProps } from 'antd';
import React, { useState } from 'react';
import newFile from '../../../Assets/icons/new_file.svg';
import './attachment_modal.scss';
import Dragger from 'antd/es/upload/Dragger';
import { InboxOutlined } from '@ant-design/icons';
import { message, Upload } from 'antd';

type ModalProps = {
  isOpen: boolean;
  handleClose: () => void;
};

// type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

const getBase64 = (img: any, callback: (url: string) => void) => {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result as string));
  reader.readAsDataURL(img);
};

const beforeUpload = (file: any) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
  if (!isJpgOrPng) {
    message.error('You can only upload JPG/PNG file!');
  }
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    message.error('Image must smaller than 2MB!');
  }
  return isJpgOrPng && isLt2M;
};

const AttachmentModal: React.FC<ModalProps> = ({ isOpen, handleClose }) => {
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [imageUrl, setImageUrl] = useState<string>();

  // Props example
  const props: UploadProps = {
    name: 'file',
    multiple: false,
    action: 'https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188',
    onChange(info) {
      const { status } = info.file;
      if (status !== 'uploading') {
        console.log(info.file, info.fileList);
      }
      if (status === 'done') {
        message.success(`${info.file.name} file uploaded successfully.`);
      } else if (status === 'error') {
        message.error(`${info.file.name} file upload failed.`);
      }
    },
    onDrop(e) {
      console.log('Dropped files', e.dataTransfer.files);
      if (e.dataTransfer.files.length && e.dataTransfer.items[0].kind === 'file') {
        setFileName(e.dataTransfer.files[0].name);
      }
    },
  };

  const handleChange: UploadProps['onChange'] = (info) => {
    if (info.file.status === 'uploading') {
      setLoading(true);
      return;
    }
    if (info.file.status === 'done') {
      // Get this url from response in real world.
      getBase64(info.file.originFileObj as any, (url) => {
        setLoading(false);
        setImageUrl(url);
      });
    }
  };

  return (
    <Modal
      className="attachment_modal"
      width={576}
      styles={{ body: { height: 426, padding: '30px 50px' } }}
      open={isOpen}
      onCancel={handleClose}
      footer={null}
    >
      <div className="container">
        <div className="title">Adjuntar documento</div>
        <Row>
          <Col className="subTitle">Agregue el documento y asegúrese que toda la información esté correcta.</Col>
        </Row>
        <Row>
          <Col xs={24}>
            <div>
              <div className="titleFile">Nombre</div>
              <Input value={fileName} disabled />
            </div>
          </Col>
        </Row>
        <Dragger {...props} height={95} className="uploadContainer" showUploadList={false} onChange={handleChange}>
          <img src={newFile} alt="agregar archivo" className="uploadContainerImage" />
          <p className="uploadContainerText">Agregar archivo</p>
        </Dragger>
        <div className="buttonContainer">
          <Button type="primary" className="btnCancel" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit" className="btnAttach">
            Cargar documento
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AttachmentModal;
