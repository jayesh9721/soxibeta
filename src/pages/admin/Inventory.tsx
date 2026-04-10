import React, { useState, useMemo } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import './Inventory.css';

export default function Inventory() {
  const { inventory } = useDatabase();
  const [filter, setFilter] = useState('All Items');

  const today = new Date();
  
  const isExpiringSoon = (dateStr: string) => {
    const expDate = new Date(dateStr);
    const timeDiff = expDate.getTime() - today.getTime();
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    return daysDiff <= 7 && daysDiff >= 0;
  };

  const isExpired = (dateStr: string) => {
    return new Date(dateStr).getTime() < today.getTime();
  };

  const lowStockItems = useMemo(() => inventory.filter(m => m.stock < 10), [inventory]);
  const expiringItems = useMemo(() => inventory.filter(m => isExpiringSoon(m.expiryDate) || isExpired(m.expiryDate)), [inventory]);
  const totalValue = useMemo(() => inventory.reduce((sum, m) => sum + (m.stock * m.price), 0), [inventory]);

  const filteredInventory = useMemo(() => {
    if (filter === 'All Items') return inventory;
    if (filter === 'Low Stock') return lowStockItems;
    if (filter === 'Expiring Soon') return expiringItems;
    if (filter === 'Cold Chain') return inventory.filter(m => m.category === 'Cold Chain');
    if (filter === 'Controlled') return inventory.filter(m => m.category === 'Controlled');
    if (filter === 'Perishable') return inventory.filter(m => m.isPerishable);
    return inventory;
  }, [filter, inventory, lowStockItems, expiringItems]);

  const getStatusBadge = (med: any) => {
    if (isExpired(med.expiryDate)) return <span className="badge badge-danger">Expired</span>;
    if (isExpiringSoon(med.expiryDate)) return <span className="badge badge-danger" style={{ backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5' }}>Expiring Soon</span>;
    if (med.stock === 0) return <span className="badge badge-danger">Out of Stock</span>;
    if (med.stock < 3) return <span className="badge badge-danger" style={{ fontWeight: 'bold' }}>Critical Stock</span>;
    if (med.stock < 10) return <span className="badge badge-warning" style={{ backgroundColor: '#ffedd5', color: '#ea580c' }}>Low Stock</span>;
    if (med.isPerishable) return <span className="badge badge-info" style={{ backgroundColor: '#eff6ff', color: '#1d4ed8' }}>Perishable</span>;
    if (med.category === 'Controlled') return <span className="badge badge-info" style={{ backgroundColor: '#eff6ff', color: '#1d4ed8' }}>Controlled</span>;
    return <span className="badge badge-success" style={{ backgroundColor: '#dcfce7', color: '#166534' }}>OK</span>;
  };

  const formatCurrency = (val: number) => {
    if (val >= 1000) return (val / 1000).toFixed(1) + 'K';
    return val.toString();
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="inventory-container">
      <div className="flex-between inventory-header">
        <h1>Inventory</h1>
        <div className="inventory-actions">
          <button className="btn btn-outline">Cycle Count</button>
          <button className="btn btn-outline">Expiry Report</button>
          <button className="btn btn-primary">+ Receive Stock</button>
        </div>
      </div>

      <div className="inventory-metrics">
        <div className="metric-card panel">
          <p className="metric-title">Total Inventory Value</p>
          <h2 className="metric-value">AED {formatCurrency(totalValue)}</h2>
          <p className="metric-subtitle text-success">Retail Value</p>
        </div>
        <div className="metric-card panel">
          <p className="metric-title">Total SKUs</p>
          <h2 className="metric-value">{inventory.length}</h2>
          <p className="metric-subtitle text-muted">Items tracked</p>
        </div>
        <div className="metric-card panel">
          <p className="metric-title">Low Stock Items</p>
          <h2 className={`metric-value ${lowStockItems.some(i => i.stock < 3) ? 'text-danger' : 'text-warning'}`}>{lowStockItems.length}</h2>
          <p className="metric-subtitle text-muted">Threshold: &lt; 10</p>
        </div>
        <div className="metric-card panel">
          <p className="metric-title">Expiring (7d)</p>
          <h2 className={`metric-value ${expiringItems.length > 0 ? 'text-danger' : 'text-success'}`}>{expiringItems.length}</h2>
          <p className="metric-subtitle text-muted">High urgency</p>
        </div>
      </div>

      <div className="inventory-filters">
        {['All Items', 'Low Stock', 'Expiring Soon', 'Cold Chain', 'Controlled', 'Perishable'].map(f => (
          <button 
            key={f} 
            className={`cat-btn ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="panel p-0 overflow-hidden" style={{ maxHeight: '500px', overflowY: 'auto' }}>
        <table className="inventory-table">
          <thead style={{ position: 'sticky', top: 0, backgroundColor: '#fafafa', zIndex: 10 }}>
            <tr>
              <th>MEDICINE</th>
              <th>BATCH</th>
              <th>QTY ON HAND</th>
              <th>EXPIRY</th>
              <th>STORAGE</th>
              <th>REORDER PT</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filteredInventory.map(med => (
              <tr key={med.id}>
                <td>
                  <div className="med-info">
                    <strong>{med.name}</strong>
                    <span className="text-muted">{med.sku} · {med.category}</span>
                  </div>
                </td>
                <td>{med.batch}</td>
                <td className={med.stock < 10 ? 'text-danger font-bold' : med.stock < 20 ? 'text-warning font-medium' : ''}>
                  {med.stock}
                </td>
                <td className={(isExpired(med.expiryDate) || isExpiringSoon(med.expiryDate)) ? 'text-danger font-bold' : ''}>
                  {formatDate(med.expiryDate)}
                </td>
                <td>{med.storage}</td>
                <td>{med.reorderPoint}</td>
                <td>{getStatusBadge(med)}</td>
                <td>
                  <button className={`btn btn-sm ${med.stock <= med.reorderPoint ? 'btn-primary' : 'btn-outline'}`}>
                    {med.stock <= med.reorderPoint ? 'Reorder' : 'Manage'}
                  </button>
                </td>
              </tr>
            ))}
            {filteredInventory.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>No medicines found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
