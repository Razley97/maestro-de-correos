interface UserInterface {
  id: string;
  createdAt: string;
  updatedAt: string;
  cognitoId: string;
  fullname: string;
  rut: string;
  email: string;
  profileImageUrl: string | null;
  userType: string;
  password_reset_required: boolean;
  isActive: boolean;
}
