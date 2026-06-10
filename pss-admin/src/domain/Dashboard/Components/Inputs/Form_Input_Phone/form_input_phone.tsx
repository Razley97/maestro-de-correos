import { Form, Input, Select, Space } from 'antd';
import { InputProps } from 'antd/lib/input';
import { useEffect, useState } from 'react';
import { countries } from './countries-data';
import './form_input_phone.scss';

export type phoneNumberCountryType = {
  phone_code: string;
  stringValue: string;
};

type AdInputForm2Props = {
  prevalue: phoneNumberCountryType;
  label: string;
  name: string;
  messageForRequired?: string;
  required?: boolean;
  isDisabled?: boolean;
} & InputProps;

export const concatPhone = ({ phone_code, stringValue }: phoneNumberCountryType): string | null => {
  if (stringValue) {
    return phone_code ? `${phone_code} ${stringValue}` : `+56 ${stringValue}`;
  }
  return null;
};

export const splitPhone = (phone: string): phoneNumberCountryType => {
  if (phone?.hasOwnProperty('phone_code') && phone?.hasOwnProperty('stringValue')) {
    return {
      phone_code: phone['phone_code'],
      stringValue: phone['stringValue'],
    };
  }

  const regexGetCode = /^\+([0-9]+)/;
  const matchCode = regexGetCode.exec(phone);
  const phone_code = matchCode?.length ? matchCode[0] : '+56';

  const regexGetPhone = /(?:\+\d{1,4}\s*)?([\(\)\d\s-]+)/g; // Modified regular expression
  const matchPhone = regexGetPhone.exec(phone);
  const stringValue = matchPhone?.length ? matchPhone[1] : '';

  return {
    phone_code,
    stringValue,
  };
};

const FormInputPhone = ({
  prevalue,
  label,
  name,
  isDisabled,
  messageForRequired = 'Debe ingresar número de teléfono móvil',
  required = true,
  className = '',
  style,
  ...rest
}: AdInputForm2Props) => {
  const [valuePhone, setValuePhone] = useState<phoneNumberCountryType>({ ...prevalue });

  const validatePhoneNumber = (rule: any, value: string, callback: Function) => {
    const phoneNumberRegex = /^(?=(?:[^\d]*\d){9})[0-9\-\\(\\) ]{1,15}$/;
    const validationRegex = phoneNumberRegex.test(value);

    if (!validationRegex) {
      callback('¡Por favor, introduce un número de teléfono móvil válido, debe tener al menos 9 dígitos numéricos');
    } else {
      callback();
    }
  };

  useEffect(() => {
    console.log('prevalue', prevalue);
  }, []);

  return (
    <Form.Item
      label={label}
      style={{
        height: '32px',
        width: '33%',
        ...style,
      }}
      labelCol={{
        span: 24,
      }}
    >
      <Space.Compact
        style={{
          width: '100%',
        }}
      >
        <Form.Item name={[name, 'phone_code']} noStyle>
          <Select
            disabled={isDisabled}
            style={{ width: '15%', minWidth: '95px' }}
            value={valuePhone.phone_code}
            defaultValue={valuePhone.phone_code}
            showSearch
            onChange={(e) => setValuePhone({ ...valuePhone, phone_code: `${e}` })}
          >
            {countries.map((item) => (
              <option key={item.phone_code} value={item.phone_code}>
                {item.flag} {item.phone_code}
              </option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item
          name={[name, 'stringValue']}
          noStyle
          rules={[
            required || valuePhone?.stringValue?.length > 0
              ? {
                  validator: validatePhoneNumber,
                }
              : {},
            required || valuePhone?.stringValue?.length > 0
              ? {
                  required: true,
                  message: `${messageForRequired}`,
                }
              : {},
          ]}
        >
          <Input
            disabled={isDisabled}
            value={valuePhone?.stringValue}
            defaultValue={prevalue?.stringValue}
            className={`${className} phone`}
            style={{ width: '85%' }}
            {...rest}
            placeholder="226934277"
            onChange={(e) => setValuePhone({ ...valuePhone, stringValue: e.target.value })}
            maxLength={17}
          />
        </Form.Item>
      </Space.Compact>
    </Form.Item>
  );
};

export default FormInputPhone;
