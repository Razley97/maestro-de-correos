export class ResourcePermissionDto {
  resource: string;
  permissions: string[];
}

export class ApplicationPermissionsDto {
  application: string;
  role: string;
  resources: ResourcePermissionDto[];
}

export class OrganizationPermissionsDto {
  organizationId: string;
  applications: ApplicationPermissionsDto[];
}

export enum UserTypeEnumDto {
  GAMA = 'Gama',
  CLIENT = 'Cliente',
}

export class UserPermissionsDto {
  userId: string;
  userType: UserTypeEnumDto;
  organizationsPermissions: OrganizationPermissionsDto[];
}
