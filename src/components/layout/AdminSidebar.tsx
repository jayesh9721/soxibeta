import React, { useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  ShieldPlus, LayoutDashboard, Bell, Grip, 
  Archive, ClipboardCheck, FileSignature, 
  ThermometerSnowflake, DollarSign, Percent, CheckCircle, LogOut
} from 'lucide-react';
import { useDatabase } from '../../context/DatabaseContext';
import './AdminSidebar.css';

export default function AdminSidebar() {
  const { inventory, reviewedAlerts, logout } = useDatabase();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const alertsCount = useMemo(() => {
    let count = 0;
    const today = new Date();
    inventory.forEach(m => {
      // Skip if reviewed
      if (reviewedAlerts.includes(m.id)) return;

      const expDate = new Date(m.expiryDate);
      const daysDiff = (expDate.getTime() - today.getTime()) / (1000 * 3600 * 24);
      
      const isLowStock = m.stock < 10;
      const isExpiring = daysDiff <= 7;
      const needsStorageAlert = m.isPerishable;
      
      if (isLowStock || isExpiring || needsStorageAlert) {
        count++;
      }
    });
    return count;
  }, [inventory, reviewedAlerts]);

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <ShieldPlus size={24} color="white" />
        </div>
        <div>
          <h2 className="brand-title">PharmaCore</h2>
          <span className="brand-subtitle">Main Branch · Dubai</span>
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="nav-section">
          <h3 className="nav-section-title">OVERVIEW</h3>
          <NavLink to="/admin/dashboard" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/admin/alerts" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <Bell size={18} />
            <span>Alerts</span>
            {alertsCount > 0 && <span className="nav-badge">{alertsCount}</span>}
          </NavLink>
        </div>

        <div className="nav-section">
          <h3 className="nav-section-title">OPERATIONS</h3>
          <NavLink to="/admin/pos" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <Grip size={18} />
            <span>POS / Sales</span>
          </NavLink>
          <NavLink to="/admin/inventory" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <Archive size={18} />
            <span>Inventory</span>
          </NavLink>
          <div className="nav-item">
            <ClipboardCheck size={18} />
            <span>GRN Receiving</span>
          </div>
          <NavLink to="/admin/rx-validation" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <FileSignature size={18} />
            <span>Rx Validation</span>
          </NavLink>
          <div className="nav-item">
            <ThermometerSnowflake size={18} />
            <span>Cold Store</span>
          </div>
        </div>

        <div className="nav-section">
          <h3 className="nav-section-title">FINANCE</h3>
          <div className="nav-item">
            <DollarSign size={18} />
            <span>Treasury / Cash</span>
          </div>
          <div className="nav-item">
            <Percent size={18} />
            <span>VAT & Returns</span>
          </div>
          <div className="nav-item">
            <CheckCircle size={18} />
            <span>Compliance</span>
          </div>
        </div>

        <div className="nav-section mt-auto" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
          <button className="nav-item text-danger" onClick={handleLogout} style={{ border: 'none', background: 'none', width: '100%', cursor: 'pointer' }}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
