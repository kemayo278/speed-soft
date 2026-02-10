import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '@/axios-client';
import { 
  Printer, 
  Plus, 
  Search, 
  Filter, 
  ShoppingCart,
  Eye,
  Calendar,
  User,
  Hash,
  Palette
} from 'lucide-react';
import Swal from 'sweetalert2';

const PrintingOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const statusColors = {
    pending: { bg: '#fef3c7', text: '#92400e', label: 'En attente' },
    processing: { bg: '#dbeafe', text: '#1e40af', label: 'En cours' },
    ready: { bg: '#d1fae5', text: '#065f46', label: 'Prêt' },
    delivered: { bg: '#f3f4f6', text: '#374151', label: 'Livré' },
    cancelled: { bg: '#fee2e2', text: '#991b1b', label: 'Annulé' }
  };

  const printTypes = {
    printing_a4: { name: 'Impression A4', icon: '📄' },
    printing_a3: { name: 'Impression A3', icon: '📋' },
    banner: { name: 'Banderole', icon: '🎯' },
    flyer: { name: 'Flyer', icon: '📝' },
    business_card: { name: 'Carte de Visite', icon: '💳' },
    poster: { name: 'Affiche', icon: '🖼️' },
    booklet: { name: 'Brochure', icon: '📖' },
    other: { name: 'Autre', icon: '🖨️' }
  };

  useEffect(() => {
    getOrders();
  }, []);

  const getOrders = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get('/printing-orders');
      setOrders(response.data.data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des commandes:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible de charger les commandes d\'impression'
      });
    }
    setLoading(false);
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.service_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const matchesType = filterType === 'all' || order.service_type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XAF'
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getColorLabel = (colorOption) => {
    switch(colorOption) {
      case 'color': return 'Couleur';
      case 'bw': return 'N&B';
      case 'both': return 'Couleur + N&B';
      default: return colorOption;
    }
  };

  return (
    <div className="printing-orders-page">
      <div className="page-header">
        <div className="header-content">
          <div className="title-section">
            <h1 className="page-title">
              <Printer className="title-icon" size={28} />
              Commandes Impression
            </h1>
            <p className="page-subtitle">
              Gestion des commandes d'impression et suivi des travaux
            </p>
          </div>
          <Link 
            to="/printing/new" 
            className="add-button"
          >
            <Plus size={20} />
            Nouvelle Commande
          </Link>
        </div>
      </div>

      <div className="content-container">
        <div className="filters-bar">
          <div className="search-container">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Rechercher une commande..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-container">
            <Filter className="filter-icon" size={18} />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">Tous les statuts</option>
              {Object.entries(statusColors).map(([key, status]) => (
                <option key={key} value={key}>{status.label}</option>
              ))}
            </select>
          </div>

          <div className="filter-container">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select"
            >
              <option value="all">Tous les types</option>
              {Object.entries(printTypes).map(([key, type]) => (
                <option key={key} value={key}>{type.name}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Chargement des commandes...</p>
          </div>
        ) : (
          <div className="orders-grid">
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => {
                const status = statusColors[order.status] || statusColors.pending;
                const printType = printTypes[order.service_type] || printTypes.other;
                return (
                  <div key={order.id} className="order-card">
                    <div className="card-header">
                      <div className="order-info">
                        <div className="order-number">
                          <Hash size={16} />
                          <span>{order.order_number}</span>
                        </div>
                        <div className="service-type">
                          <span className="type-emoji">{printType.icon}</span>
                          <span className="type-name">{printType.name}</span>
                        </div>
                      </div>
                      <div 
                        className="status-badge" 
                        style={{ 
                          backgroundColor: status.bg, 
                          color: status.text 
                        }}
                      >
                        {status.label}
                      </div>
                    </div>
                    
                    <div className="card-content">
                      <h3 className="service-name">{order.service_name}</h3>
                      
                      <div className="order-details">
                        <div className="detail-item">
                          <User size={16} />
                          <span className="detail-label">Client:</span>
                          <span className="detail-value">{order.customer_name}</span>
                        </div>
                        
                        <div className="detail-item">
                          <ShoppingCart size={16} />
                          <span className="detail-label">Quantité:</span>
                          <span className="detail-value">{order.quantity} {order.unit || 'unités'}</span>
                        </div>
                        
                        {order.paper_size && (
                          <div className="detail-item">
                            <span className="detail-label">Format:</span>
                            <span className="detail-value">{order.paper_size}</span>
                          </div>
                        )}
                        
                        {order.color_option && (
                          <div className="detail-item">
                            <Palette size={16} />
                            <span className="detail-label">Couleur:</span>
                            <span className="detail-value">{getColorLabel(order.color_option)}</span>
                          </div>
                        )}
                        
                        <div className="detail-item">
                          <Calendar size={16} />
                          <span className="detail-label">Commande:</span>
                          <span className="detail-value">{formatDate(order.created_at)}</span>
                        </div>
                        
                        {order.delivery_date && (
                          <div className="detail-item">
                            <Calendar size={16} />
                            <span className="detail-label">Livraison prévue:</span>
                            <span className="detail-value">{formatDate(order.delivery_date)}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="price-section">
                        <div className="price-breakdown">
                          <span className="unit-price">{formatPrice(order.unit_price)} x {order.quantity}</span>
                          <span className="total-price">{formatPrice(order.total_amount)}</span>
                        </div>
                      </div>
                      
                      {order.notes && (
                        <div className="notes-section">
                          <p className="notes">{order.notes}</p>
                        </div>
                      )}
                      
                      {order.file_attachments && order.file_attachments.length > 0 && (
                        <div className="files-section">
                          <span className="files-label">📎 {order.file_attachments.length} fichier(s) attaché(s)</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="card-actions">
                      <button
                        onClick={() => navigate(`/printing/view/${order.id}`)}
                        className="view-btn"
                        title="Voir les détails"
                      >
                        <Eye size={16} />
                        Détails
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-state">
                <Printer size={64} className="empty-icon" />
                <h3>Aucune commande trouvée</h3>
                <p>
                  {searchTerm || filterStatus !== 'all' || filterType !== 'all'
                    ? 'Aucune commande ne correspond à vos critères de recherche'
                    : 'Aucune commande d\'impression n\'a encore été passée'
                  }
                </p>
                {!searchTerm && filterStatus === 'all' && filterType === 'all' && (
                  <Link to="/printing/new" className="empty-action-btn">
                    <Plus size={20} />
                    Première commande
                  </Link>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .printing-orders-page {
          padding: 20px;
          background: #f8fafc;
          min-height: 100vh;
        }

        .page-header {
          background: white;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }

        .title-section {
          flex: 1;
        }

        .page-title {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 28px;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 8px 0;
        }

        .title-icon {
          color: #3b82f6;
        }

        .page-subtitle {
          color: #6b7280;
          font-size: 16px;
          margin: 0;
        }

        .add-button {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #3b82f6;
          color: white;
          padding: 12px 20px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.2s;
        }

        .add-button:hover {
          background: #2563eb;
          transform: translateY(-1px);
        }

        .content-container {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .filters-bar {
          display: flex;
          gap: 16px;
          padding: 20px;
          border-bottom: 1px solid #e5e7eb;
          background: #f9fafb;
        }

        .search-container, .filter-container {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-container {
          flex: 1;
          max-width: 400px;
        }

        .search-icon, .filter-icon {
          position: absolute;
          left: 12px;
          color: #9ca3af;
          z-index: 1;
        }

        .search-input, .filter-select {
          width: 100%;
          padding: 10px 12px 10px 40px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          transition: border-color 0.2s;
        }

        .filter-select {
          padding-left: 12px;
          min-width: 150px;
        }

        .search-input:focus, .filter-select:focus {
          outline: none;
          border-color: #3b82f6;
        }

        .orders-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
          gap: 20px;
          padding: 20px;
        }

        .order-card {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          transition: all 0.2s;
          overflow: hidden;
        }

        .order-card:hover {
          border-color: #3b82f6;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          border-bottom: 1px solid #f3f4f6;
          background: #f9fafb;
        }

        .order-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .order-number {
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 600;
          color: #374151;
        }

        .service-type {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #6b7280;
        }

        .type-emoji {
          font-size: 14px;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
        }

        .card-content {
          padding: 16px;
        }

        .service-name {
          font-size: 18px;
          font-weight: 700;
          color: #111827;
          margin: 0 0 16px 0;
        }

        .order-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }

        .detail-item svg {
          color: #6b7280;
          flex-shrink: 0;
        }

        .detail-label {
          color: #6b7280;
          font-weight: 500;
          min-width: 80px;
        }

        .detail-value {
          color: #111827;
          font-weight: 600;
        }

        .price-section {
          padding: 12px;
          background: #f9fafb;
          border-radius: 6px;
          margin-bottom: 16px;
        }

        .price-breakdown {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .unit-price {
          color: #6b7280;
          font-size: 13px;
        }

        .total-price {
          color: #059669;
          font-weight: 700;
          font-size: 16px;
        }

        .notes-section {
          margin-bottom: 16px;
        }

        .notes {
          font-size: 14px;
          color: #6b7280;
          font-style: italic;
          margin: 0;
          padding: 8px;
          background: #f3f4f6;
          border-radius: 4px;
        }

        .files-section {
          margin-bottom: 16px;
        }

        .files-label {
          font-size: 12px;
          color: #059669;
          background: #d1fae5;
          padding: 4px 8px;
          border-radius: 4px;
          display: inline-block;
        }

        .card-actions {
          padding: 16px;
          border-top: 1px solid #f3f4f6;
          display: flex;
          justify-content: flex-end;
        }

        .view-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #f0f9ff;
          color: #0284c7;
          padding: 8px 16px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .view-btn:hover {
          background: #e0f2fe;
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #e5e7eb;
          border-top: 3px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          text-align: center;
        }

        .empty-icon {
          color: #d1d5db;
          margin-bottom: 16px;
        }

        .empty-state h3 {
          font-size: 20px;
          color: #374151;
          margin: 0 0 8px 0;
        }

        .empty-state p {
          color: #6b7280;
          font-size: 16px;
          margin: 0 0 24px 0;
          max-width: 400px;
        }

        .empty-action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #3b82f6;
          color: white;
          padding: 12px 20px;
          border-radius: 6px;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.2s;
        }

        .empty-action-btn:hover {
          background: #2563eb;
        }

        @media (max-width: 768px) {
          .orders-grid {
            grid-template-columns: 1fr;
          }
          
          .filters-bar {
            flex-direction: column;
          }
          
          .header-content {
            flex-direction: column;
            align-items: stretch;
          }
        }
      `}</style>
    </div>
  );
};

export default PrintingOrders;