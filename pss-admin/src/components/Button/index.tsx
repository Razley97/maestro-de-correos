import React, { ReactNode, MouseEvent } from 'react';
import { Button as AntButton, ButtonProps } from 'antd';
import './index.less';

interface CustomButtonProps extends ButtonProps {
  icon?: ReactNode;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  className?: string;
}

const Button: React.FC<CustomButtonProps> = ({ icon, children, onClick, className = 'gama-button', ...rest }) => {
  return (
    <AntButton className={className} onClick={onClick} type={rest.type || 'primary'} {...rest}>
      {icon}
      {children}
    </AntButton>
  );
};

export default Button;
