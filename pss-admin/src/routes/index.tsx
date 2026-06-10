import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from '../domain/Dashboard';
import Management from '../domain/Management';
import Misappropriations from '../domain/Misappropriations';
import TheftWarningReport from '../domain/TheftWarningReport';
import ThirdPartyClaim from '../domain/ThirdPartyClaim';
import LegalCauses from '../domain/LegalCauses';
import ExpensesRecovery from '../domain/ExpensesRecovery';
import VehiclesRecovery from '../domain/VehiclesRecovery';
import BillingManagement from '../domain/BillingManagement';
import MailRecipients from '../domain/MailRecipients';
import { ValidatePage } from '../components/ValidatePage';
import ProtectedRoute from './ProtectedRoutes/ProtectedRoute';

const RoutesWrapper = () => {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/gestion"
            element={
              <ProtectedRoute>
                <Management />
              </ProtectedRoute>
            }
          />
          <Route
            path="/apropiaciones-indebidas"
            element={
              <ProtectedRoute>
                <Misappropriations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/informe-de-robo"
            element={
              <ProtectedRoute>
                <TheftWarningReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reclamo-terceros"
            element={
              <ProtectedRoute>
                <ThirdPartyClaim />
              </ProtectedRoute>
            }
          />
          <Route
            path="/causas-legales"
            element={
              <ProtectedRoute>
                <LegalCauses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recupero-de-gastos"
            element={
              <ProtectedRoute>
                <ExpensesRecovery />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recupero-de-vehiculos"
            element={
              <ProtectedRoute>
                <VehiclesRecovery />
              </ProtectedRoute>
            }
          />
          <Route
            path="/gestion-facturacion"
            element={
              <ProtectedRoute>
                <BillingManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/maestro-de-correos"
            element={
              <ProtectedRoute>
                <MailRecipients />
              </ProtectedRoute>
            }
          />
          <Route path="/validate" element={<ValidatePage />} />
        </Routes>
      </BrowserRouter>
    </>
  );
};

export default RoutesWrapper;
