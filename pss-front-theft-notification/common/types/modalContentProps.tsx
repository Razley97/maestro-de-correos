import React from 'react';
import ModalTypes from '../enums/modalTypes';

type ModalContentProps = {
  icon: React.ReactNode | null;
  title: string;
  body: React.ReactNode;
  type: ModalTypes;
};

export default ModalContentProps;
