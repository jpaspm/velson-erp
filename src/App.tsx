import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard       from './components/dashboard/Dashboard';
import ServiceModule   from './components/service/ServiceModule';
import TechnicalModule from './components/technical/TechnicalModule';
import ProductionModule from './components/production/ProductionModule';
import BOMModule       from './components/bom/BOMModule';
import CCMSModule      from './components/ccms/CCMSModule';
import PurchaseModule  from './components/purchase/PurchaseModule';
import StoreModule     from './components/store/StoreModule';
import DCModule        from './components/dc/DCModule';
import NCModule        from './components/nc/NCModule';
import QuotationModule from './components/quotation/QuotationModule';
import SalesModule     from './components/sales/SalesModule';
import MaintenanceModule from './components/maintenance/MaintenanceModule';
import AccountsModule  from './components/accounts/AccountsModule';
import ReportsModule   from './components/reports/ReportsModule';
import MastersModule   from './components/masters/MastersModule';
import AutoReorderModule from './components/auto-reorder/AutoReorderModule';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"   element={<Dashboard />} />
          <Route path="service"     element={<ServiceModule />} />
          <Route path="technical"   element={<TechnicalModule />} />
          <Route path="production"  element={<ProductionModule />} />
          <Route path="bom"         element={<BOMModule />} />
          <Route path="ccms"        element={<CCMSModule />} />
          <Route path="purchase"    element={<PurchaseModule />} />
          <Route path="store"       element={<StoreModule />} />
          <Route path="auto-reorder" element={<AutoReorderModule />} />
          <Route path="dc"          element={<DCModule />} />
          <Route path="nc"          element={<NCModule />} />
          <Route path="quotation"   element={<QuotationModule />} />
          <Route path="sales"       element={<SalesModule />} />
          <Route path="maintenance" element={<MaintenanceModule />} />
          <Route path="accounts"    element={<AccountsModule />} />
          <Route path="reports"     element={<ReportsModule />} />
          <Route path="masters"     element={<MastersModule />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
