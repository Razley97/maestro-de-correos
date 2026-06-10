export const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('pss-t');

  if (!token) {
    //return window.location.replace(process.env.REACT_APP_MAIN_LOGIN_URL ?? '');
  }

  return children;
};

export default ProtectedRoute;
