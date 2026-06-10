export interface NotificationType {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

export interface RecipientType {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

export interface MailRecipient {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
  isDeleted: boolean;
  recipientType: RecipientType;
  notificationTypes: NotificationType[];
}

export interface MailRecipientFormValues {
  fullName: string;
  email: string;
  phoneNumber?: string;
  recipientTypeId: string;
  notificationTypeIds: string[];
  isActive?: boolean;
}

export interface MailRecipientsResponse {
  recipients: MailRecipient[];
  count: number;
}
