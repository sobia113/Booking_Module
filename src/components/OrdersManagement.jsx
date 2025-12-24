import { useEffect, useState } from 'react';
import { FaCar, FaClipboardList, FaHotel, FaPlane, FaTicketAlt } from 'react-icons/fa';
import {
  FiAlertTriangle,
  FiCalendar,
  FiCheck,
  FiChevronDown,
  FiDownload,
  FiEdit,
  FiFilter,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiX
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { orderAPI } from '../services/api';
import './OrdersManagement.css';

function OrdersManagement() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  // Fetch orders from API
  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    
    try {
      const params = {
        page: pagination.current_page,
        per_page: 10,
      };

      if (searchTerm) params.search = searchTerm;
      if (filterStatus !== 'all') params.status = filterStatus;

      const response = await orderAPI.getOrders(params);
      
      if (response.success) {
        // Transform data to match frontend format
        const transformedOrders = response.data.map(order => ({
          id: order.order_number,
          customerName: order.customer_name,
          initials: order.customer_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
          type: order.type,
          amount: parseFloat(order.amount),
          status: order.status,
          date: new Date(order.created_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          }),
          color: getRandomColor(),
          originalId: order.id,
        }));

        setOrders(transformedOrders);
        setPagination(response.pagination);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch orders');
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch orders on component mount and when filters change
  useEffect(() => {
    fetchOrders();
  }, [searchTerm, filterStatus, pagination.current_page]);

  // Generate random color for avatars
  const getRandomColor = () => {
    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#06b6d4', '#10b981'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'status-confirmed';
      case 'pending':
        return 'status-pending';
      case 'completed':
        return 'status-completed';
      case 'canceled':
      case 'cancelled':
        return 'status-canceled';
      default:
        return '';
    }
  };

  const getTypeIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'hotel':
        return <FaHotel />;
      case 'flight':
        return <FaPlane />;
      case 'rental':
        return <FaCar />;
      case 'tour':
        return <FaTicketAlt />;
      default:
        return <FaClipboardList />;
    }
  };

  const handleNewOrder = () => {
    navigate('/create-order');
  };

  const handleEditOrder = (order) => {
    navigate('/create-order', { state: { order, isEdit: true } });
  };

  const handleDeleteClick = (order) => {
    setOrderToDelete(order);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (orderToDelete) {
      try {
        await orderAPI.deleteOrder(orderToDelete.originalId);
        // Refresh orders list
        fetchOrders();
        setShowDeleteModal(false);
        setOrderToDelete(null);
      } catch (err) {
        alert('Failed to delete order: ' + err.message);
      }
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setOrderToDelete(null);
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'Confirmed', label: 'Confirmed' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Completed', label: 'Completed' },
    { value: 'Canceled', label: 'Canceled' }
  ];

  return (
    <div className="orders-container">
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={handleCancelDelete}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon-danger">
              <FiAlertTriangle className="danger-icon" size={48} />
            </div>
            <h2 className="modal-title">Delete Order #{orderToDelete?.id}?</h2>
            <p className="modal-message">
              This action cannot be undone. Are you sure you want to delete this order? This will permanently remove the order from your database.
            </p>
            <div className="modal-actions">
              <button onClick={handleCancelDelete} className="modal-btn-cancel">
                No, Keep Order
              </button>
              <button onClick={handleConfirmDelete} className="modal-btn-delete">
                <FiTrash2 /> Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="orders-header">
        <div>
          <h1 className="orders-title">Orders Management</h1>
          <p className="orders-subtitle">View and manage all customer booking orders.</p>
        </div>
        <div className="header-actions">
          <button className="export-btn">
            <FiDownload /> Export
          </button>
          <button className="new-order-btn" onClick={handleNewOrder}>
            <FiPlus /> New Order
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-group">
          {/* Status Filter Dropdown */}
          <div className="filter-dropdown">
            <button 
              className="filter-btn"
              onClick={() => setShowStatusDropdown(!showStatusDropdown)}
            >
              <FiFilter /> Filter by Status <FiChevronDown />
            </button>
            {showStatusDropdown && (
              <div className="dropdown-menu">
                {statusOptions.map(option => (
                  <div
                    key={option.value}
                    className={`dropdown-item ${filterStatus === option.value ? 'active' : ''}`}
                    onClick={() => {
                      setFilterStatus(option.value);
                      setShowStatusDropdown(false);
                    }}
                  >
                    {option.label}
                    {filterStatus === option.value && <FiCheck className="check-mark" />}
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <button className="filter-btn">
            <FiCalendar /> Date Range
          </button>
        </div>
        
        {/* Search Box */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Search order ID or customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <FiSearch className="search-icon" />
        </div>
      </div>

      {/* Active Filters Display */}
      {(filterStatus !== 'all' || searchTerm) && (
        <div className="active-filters">
          <span className="filter-label">Active Filters:</span>
          {filterStatus !== 'all' && (
            <span className="filter-tag">
              Status: {filterStatus}
              <button onClick={() => setFilterStatus('all')}><FiX /></button>
            </span>
          )}
          {searchTerm && (
            <span className="filter-tag">
              Search: "{searchTerm}"
              <button onClick={() => setSearchTerm('')}><FiX /></button>
            </span>
          )}
          <button 
            className="clear-all-btn"
            onClick={() => {
              setFilterStatus('all');
              setSearchTerm('');
            }}
          >
            Clear All
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p>Loading orders...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#dc2626' }}>
          <p>Error: {error}</p>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <div className="table-container">
          {orders.length > 0 ? (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>ORDER #</th>
                  <th>CUSTOMER NAME</th>
                  <th>TYPE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                  <th>CREATED DATE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.originalId}>
                    <td className="order-id">{order.id}</td>
                    <td>
                      <div className="customer-info">
                        <div 
                          className="customer-avatar" 
                          style={{ backgroundColor: order.color }}
                        >
                          {order.initials}
                        </div>
                        <span>{order.customerName}</span>
                      </div>
                    </td>
                    <td>
                      <span className="type-badge">
                        {getTypeIcon(order.type)} {order.type}
                      </span>
                    </td>
                    <td className="amount">${order.amount.toFixed(2)}</td>
                    <td>
                      <span className={`status-badge ${getStatusClass(order.status)}`}>
                        <FiCheck /> {order.status}
                      </span>
                    </td>
                    <td className="date">{order.date}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="action-btn edit-btn" 
                          title="Edit"
                          onClick={() => handleEditOrder(order)}
                        >
                          <FiEdit />
                        </button>
                        <button 
                          className="action-btn delete-btn" 
                          title="Delete"
                          onClick={() => handleDeleteClick(order)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="no-results">
              <div className="no-results-icon">
                <FiSearch size={48} />
              </div>
              <h3>No orders found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      <div className="pagination">
        <div className="pagination-info">
          Showing {orders.length} of {pagination.total} results
        </div>
        <div className="pagination-controls">
          <button 
            className="page-btn" 
            disabled={pagination.current_page === 1}
            onClick={() => setPagination({...pagination, current_page: pagination.current_page - 1})}
          >
            ‹
          </button>
          {[...Array(pagination.last_page)].map((_, i) => (
            <button 
              key={i + 1}
              className={`page-btn ${pagination.current_page === i + 1 ? 'active' : ''}`}
              onClick={() => setPagination({...pagination, current_page: i + 1})}
            >
              {i + 1}
            </button>
          ))}
          <button 
            className="page-btn"
            disabled={pagination.current_page === pagination.last_page}
            onClick={() => setPagination({...pagination, current_page: pagination.current_page + 1})}
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrdersManagement;