import { Input as AntInput, Form } from 'antd';
import { InputProps } from 'antd/lib/input';
import { useState } from 'react';
import './form_input_phone.scss';

type AdInputFormProps = {
  label: string;
  name: string;
  messageForRequired?: string;
  required?: boolean;
} & InputProps;

export const cleanPhone = (phone: string | undefined) => {
  return phone?.replace(/\+56/g, '');
};

const FormInputPhone = ({
  label,
  name,
  messageForRequired = 'Debe ingresar número de teléfono móvil',
  required = true,
  className = '',
  ...rest
}: AdInputFormProps) => {
  const [valuePhone, setValuePhone] = useState('');
  const validatePhoneNumber = (rule: any, value: string, callback: Function) => {
    const phoneNumberRegex = /^\d+$/;
    const validationRegex = phoneNumberRegex.test(value);
    const digitsWithoutSpaces = value.replace(/\s/g, '');
    const lengthPhone = digitsWithoutSpaces.length;
    if (!validationRegex || (digitsWithoutSpaces.startsWith('9') && lengthPhone !== 9)) {
      callback('¡Por favor, introduce un número de teléfono móvil válido, debe tener al menor 9 dígitos');
    } else if (!validationRegex || lengthPhone < 9 || lengthPhone > 20) {
      callback('¡Por favor, introduce un número de teléfono válido con entre 9 y 20 dígitos!');
    } else {
      callback();
    }
  };

  return (
    <Form.Item
      label={label}
      name={name}
      rules={[
        required || valuePhone.length > 0
          ? {
              validator: validatePhoneNumber,
            }
          : {},
        required || valuePhone.length > 0
          ? {
              required: true,
              message: `${messageForRequired}`,
            }
          : {},
      ]}
    >
      <AntInput
        value={valuePhone}
        className={`${className} phone`}
        addonBefore="+56"
        {...rest}
        placeholder="9 9999 9999"
        onChange={(e) => setValuePhone(e.target.value)}
        maxLength={20}
      />
    </Form.Item>
  );
};

export default FormInputPhone;
