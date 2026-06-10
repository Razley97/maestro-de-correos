import Validator from '@/common/validators';
import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Form, Input } from 'antd';

type EmailListProps = {
  error?: string | null;
};

const EmailList = ({ error }: EmailListProps) => {
  return (
    <ConfigProvider
      theme={{
        components: {
          Input: {
            addonBg: '#F5F5F5',
          },
        },
      }}>
      <Form.List name="emails">
        {(fields, { add, remove }) => (
          <div>
            <p className="mb-3">Correo electrónico</p>
            {fields.map(({ key, name, ...restField }) => (
              <Form.Item
                key={key}
                {...restField}
                name={[name, 'email']}
                rules={[
                  {
                    required: true,
                    message: 'Debe ingresar al menos un correo electrónico',
                  },
                  () => ({
                    validator(_, value) {
                      return Validator.emailValidor(_, value);
                    },
                  }),
                ]}
                {...(error && {
                  help: error,
                  validateStatus: error ? 'error' : 'success',
                })}>
                <Input
                  size="large"
                  addonAfter={
                    fields.length > 1 && (
                      <DeleteOutlined
                        className="text-black"
                        onClick={() => remove(name)}
                      />
                    )
                  }
                />
              </Form.Item>
            ))}
            <Button
              type="link"
              className="text-primary m-0 p-0 hover:text-primary"
              onClick={() => add()}
              icon={<PlusCircleOutlined className="text-primary" />}>
              Agregar otro correo
            </Button>
          </div>
        )}
      </Form.List>
    </ConfigProvider>
  );
};

export default EmailList;
