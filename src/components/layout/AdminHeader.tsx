import React from 'react';
import { Search, CalendarDays, Building2 } from 'lucide-react';
import './AdminHeader.css';

export default function AdminHeader({ title = "Dashboard" }: { title?: string }) {
  return (
    <div className="admin-header">
      <div className="header-title">
        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{title}</h2>
      </div>
      
      <div className="header-actions">
        <div className="search-bar">
          <Search size={16} className="text-muted" />
          <input type="text" placeholder="Search medicines, patients, orders.." />
        </div>
        
        <div className="header-badge alert-badge">
          <div className="dot danger"></div>
          <span>7 Alerts</span>
        </div>
        
        <div className="header-badge">
          <CalendarDays size={16} className="text-primary" />
          <span>Apr 9, 2026</span>
        </div>
        
        <div className="header-badge">
          <Building2 size={16} className="text-primary" />
          <span>Main Branch</span>
        </div>
        
        <div className="avatar">
          AR
        </div>
      </div>
    </div>
  );
}
