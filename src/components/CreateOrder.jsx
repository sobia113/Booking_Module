import { useEffect, useState } from 'react';
import {
  FaBox,
  FaCalendarAlt,
  FaCar,
  FaClipboardList,
  FaFileAlt,
  FaHotel,
  FaLightbulb,
  FaPlane,
  FaTicketAlt
} from 'react-icons/fa';
import {
  FiEdit,
  FiHome,
  FiSave,
  FiSearch,
  FiUser,
  FiX
} from 'react-icons/fi';
import { useLocation, useNavigate } from 'react-router-dom';
import { orderAPI } from '../services/api';
import './CreateOrder.css';

function CreateOrder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { order, isEdit } = location.state || {};
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    customerName: '',
    orderType: '',
    estimatedAmount: '',
    status: 'Pending'
  });

  // Load order data if editing
  useEffect(() => {
    if (isEdit && order) {
      setFormData({
        customerName: order.customerName,
        orderType: order.type,
        estimatedAmount: order.amount.toString(),
        status: order.status
      });
    }
  }, [isEdit, order]);

  const orderTypes = [
    { value: 'Hotel', label: 'Hotel', icon: <FaHotel /> },
    { value: 'Flight', label: 'Flight', icon: <FaPlane /> },
    { value: 'Rental', label: 'Rental', icon: <FaCar /> },
    { value: 'Tour', label: 'Tour', icon: <FaTicketAlt /> }
  ];

  const recentDrafts = [
    { id: 'ORD-9450', type: 'hotel', icon: <FaHotel />, color: '#3b82f6' },
    { id: 'ORD-9451', type: 'tour', icon: <FaTicketAlt />, color: '#ec4899' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveOrder = async () => {
    // Validation
    if (!formData.customerName || !formData.orderType || !formData.estimatedAmount) {
      alert('Please fill all required fields!');
      return;
    }

    // Amount validation
    if (parseFloat(formData.estimatedAmount) <= 0) {
      alert('Amount must be greater than 0!');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const orderData = {
        customer_name: formData.customerName,
        type: formData.orderType,
        amount: parseFloat(formData.estimatedAmount),
        status: formData.status,
      };

      if (isEdit) {
        // Update existing order
        const response = await orderAPI.updateOrder(order.originalId, orderData);
        if (response.success) {
          alert(`Order ${order.id} updated successfully!`);
          navigate('/orders');
        }
      } else {
        // Create new order
        const response = await orderAPI.createOrder(orderData);
        if (response.success) {
          alert('Order created successfully!');
          navigate('/orders');
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to save order');
      alert('Error: ' + (err.message || 'Failed to save order'));
      console.error('Save order error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? Unsaved changes will be lost.')) {
      navigate('/orders');
    }
  };

  return (
    <div className="create-order-container">
      {/* Header */}
      <header className="create-order-header">
        <div className="header-left">
          <div className="logo-section">
            <div className="logo-icon">
              <FaCalendarAlt />
            </div>
            <span className="logo-text">Booking App</span>
          </div>
          <nav className="header-nav">
            <a href="#dashboard" className="nav-link">Dashboard</a>
            <a href="#orders" className="nav-link active" onClick={(e) => {
              e.preventDefault();
              navigate('/orders');
            }}>Orders</a>
            <a href="#reports" className="nav-link">Reports</a>
          </nav>
        </div>
        <div className="header-right">
          <div className="search-box-header">
            <input type="text" placeholder="Search orders..." />
            <FiSearch className="search-icon" />
          </div>
          <div className="user-avatar">
            <FiUser />
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="breadcrumb">
        <a href="#" onClick={(e) => {
          e.preventDefault();
          navigate('/orders');
        }}>
          <FiHome /> Home
        </a>
        <span className="separator">›</span>
        <a href="#" onClick={(e) => {
          e.preventDefault();
          navigate('/orders');
        }}>Orders</a>
        <span className="separator">›</span>
        <span className="current">{isEdit ? `Edit Order ${order?.id}` : 'Create Order'}</span>
      </div>

      {/* Main Content */}
      <div className="create-order-content">
        {/* Left Side - Form */}
        <div className="form-section">
          <h1 className="page-title">
            {isEdit ? `Edit Order ${order?.id}` : 'Create Booking Order'}
          </h1>
          <p className="page-subtitle">
            Fill in the details below to {isEdit ? 'update the' : 'initialize a new'} logistics order. Fields marked with * are required
          </p>

          {/* Error Message */}
          {error && (
            <div style={{ 
              backgroundColor: '#fee2e2', 
              border: '1px solid #fecaca', 
              padding: '1rem', 
              borderRadius: '6px', 
              marginBottom: '1rem',
              color: '#dc2626',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <FiX size={20} />
              <span>{error}</span>
            </div>
          )}

          {/* Customer Information */}
          <div className="form-card">
            <div className="card-header">
              <h3><FaClipboardList /> Customer Information</h3>
            </div>
            <div className="form-group">
              <label>
                Customer Name <span className="required">*</span>
              </label>
              <input
                type="text"
                name="customerName"
                value={formData.customerName}
                onChange={handleInputChange}
                placeholder="e.g. Acme Logistics Corp"
                className="form-input"
                disabled={loading}
                required
              />
              <p className="input-hint">Enter the full legal name of the client</p>
            </div>
          </div>

          {/* Order Details */}
          <div className="form-card">
            <div className="card-header">
              <h3><FaBox /> Order Details</h3>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>
                  Order Type <span className="required">*</span>
                </label>
                <select
                  name="orderType"
                  value={formData.orderType}
                  onChange={handleInputChange}
                  className="form-select"
                  disabled={loading}
                  required
                >
                  <option value="">Select a type...</option>
                  {orderTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>
                  Estimated Amount <span className="required">*</span>
                </label>
                <div className="amount-input-wrapper">
                  <span className="currency-symbol">$</span>
                  <input
                    type="number"
                    name="estimatedAmount"
                    value={formData.estimatedAmount}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    className="form-input amount-input"
                    step="0.01"
                    min="0"
                    disabled={loading}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Initial Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="form-select"
                disabled={loading}
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Canceled">Canceled</option>
              </select>
              <p className="input-hint">Most new orders should be set to "Pending"</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="form-actions">
            <button 
              onClick={handleCancel} 
              className="btn-cancel" 
              disabled={loading}
              type="button"
            >
              <FiX /> Cancel
            </button>
            <button 
              onClick={handleSaveOrder} 
              className="btn-save" 
              disabled={loading}
              type="button"
            >
              <FiSave /> {loading ? 'Saving...' : (isEdit ? 'Update Order' : 'Save Order')}
            </button>
          </div>
        </div>

        {/* Right Side - Tips & Info */}
        <div className="sidebar-section">
          {/* Tips Card */}
          <div className="tips-card">
            <h3><FaLightbulb /> Tips</h3>
            <div className="tip-item">
              <h4>Order Types</h4>
              <p>Choose the appropriate booking type: Hotel, Flight, Rental, or Tour package.</p>
            </div>
            <div className="tip-item">
              <h4>Amount Accuracy</h4>
              <p>Ensure the estimated amount is accurate for better financial tracking.</p>
            </div>
            <div className="tip-item">
              <h4>Status Management</h4>
              <p>Use "Pending" for new orders that require review before confirmation.</p>
            </div>
          </div>

          {/* Recent Drafts - Only show when creating new order */}
          {!isEdit && (
            <div className="drafts-card">
              <h3><FaFileAlt /> Recent Drafts</h3>
              {recentDrafts.map(draft => (
                <div key={draft.id} className="draft-item">
                  <div 
                    className="draft-icon" 
                    style={{ backgroundColor: draft.color, color: 'white' }}
                  >
                    {draft.icon}
                  </div>
                  <div className="draft-info">
                    <p className="draft-id">{draft.id}</p>
                    <p className="draft-type">{draft.type}</p>
                  </div>
                  <button className="draft-edit-btn" title="Edit draft">
                    <FiEdit />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Edit Mode Info - Only show when editing */}
          {isEdit && (
            <div className="edit-info-card">
              <h3><FiEdit /> Editing Mode</h3>
              <div className="edit-info-content">
                <p className="edit-order-id">
                  Order ID: <strong>{order?.id}</strong>
                </p>
                <p className="edit-created">
                  Created: {order?.date}
                </p>
                <p className="edit-created">
                  Customer: {order?.customerName}
                </p>
                <p className="edit-hint">
                  You are currently editing this order. Changes will be saved when you click "Update Order".
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateOrder;