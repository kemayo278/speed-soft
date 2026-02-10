import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '@/axios-client';
import { 
  Printer, 
  FileImage, 
  FileText, 
  Image, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Download,
  Eye
} from 'lucide-react';
import Swal from 'sweetalert2';
import AppLayout from '../../layouts/appLayout';
import '@assets/css/print-services-page.css';

const PrintServicesList = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const serviceTypes = {
    photocopy: { name: 'Photocopie', icon: <FileText size={20} />, color: '#3b82f6' },
    printing_a4: { name: 'Impression A4', icon: <FileImage size={20} />, color: '#10b981' },
    printing_a3: { name: 'Impression A3', icon: <FileImage size={20} />, color: '#f59e0b' },
    banner: { name: 'Banderole', icon: <Image size={20} />, color: '#8b5cf6' },
    flyer: { name: 'Flyer', icon: <FileText size={20} />, color: '#ef4444' },
    business_card: { name: 'Carte de Visite', icon: <FileText size={20} />, color: '#06b6d4' },
    poster: { name: 'Affiche', icon: <Image size={20} />, color: '#f97316' },
    booklet: { name: 'Brochure', icon: <FileText size={20} />, color: '#84cc16' },
    other: { name: 'Autre', icon: <Printer size={20} />, color: '#6b7280' }
  };

  useEffect(() => {
    getServices();
  }, []);

  const getServices = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get('/services');
      console.log('Services fetched:', response.data);
      setServices(response.data.data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des services:', error);
      // Swal.fire({
      //   icon: 'error',
      //   title: 'Erreur',
      //   text: 'Impossible de charger les services d\'impression'
      // });
    }
    setLoading(false);
  };

  const handleDelete = async (id, serviceName) => {
    const result = await Swal.fire({
      title: 'Confirmer la suppression',
      text: `Êtes-vous sûr de vouloir supprimer le service "${serviceName}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    });

    if (result.isConfirmed) {
      try {
        await axiosClient.delete(`/print-services/${id}`);
        Swal.fire({
          icon: 'success',
          title: 'Supprimé!',
          text: 'Le service a été supprimé avec succès.',
          timer: 2000
        });
        getServices();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Impossible de supprimer le service'
        });
      }
    }
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = 
    // service.createdAt?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.createdAt?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || service.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XAF'
    }).format(price);
  };

  return (
    <AppLayout>
        <div className="print-services-page">
        <div className="page-header">
            <div className="header-content">
            <div className="title-section">
                <h1 className="page-title">
                <Printer className="title-icon" size={28} />
                Services d'Impression
                </h1>
                <p className="page-subtitle">
                Gestion complète de vos services
                </p>
            </div>
            <Link 
                to="/print-service/new"  
                className="add-button login"
            >
                <Plus size={20} color='white' />
                Nouveau Service
            </Link>
            </div>
        </div>

        <div className="content-container">
            <div className="filters-bar">
              <div className="search-container">
                  <Search className="search-icon" size={18} />
                  <input
                    type="text"
                    placeholder="Rechercher un service..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                    />
              </div>
              
              <div className="filter-container">
                  <Filter className="filter-icon" size={18} style={{ marginLeft:"14px" }} />
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="filter-select"
                  >
                  <option value="all">Tous les types</option>
                  {Object.entries(serviceTypes).map(([key, type]) => (
                      <option key={key} value={key}>{type.name}</option>
                  ))}
                  </select>
              </div>
              </div>

              {loading ? (
              <div className="loading-container">
                  <div className="spinner"></div>
                  <p>Chargement des services...</p>
              </div>
              ) : (
              <div className="services-grid">
                  {filteredServices.length > 0 ? (
                  filteredServices.map((service) => {
                      const serviceType = serviceTypes[service.type] || serviceTypes.other;
                      return (
                      <div key={service.id} className="service-card">
                          <div className="card-header">
                          <div className="service-type" style={{ color: serviceType.color }}>
                              {serviceType.icon}
                              <span className="type-name">{serviceType.name}</span>
                          </div>
                          <div className="card-actions">
                              <button
                              onClick={() => navigate(`/print-service/edit/${service.id}`)}
                              className="action-btn edit-btn"
                              title="Modifier"
                              >
                              <Edit size={16} />
                              </button>
                              <button
                              onClick={() => handleDelete(service.id, service.name)}
                              className="action-btn delete-btn"
                              title="Supprimer"
                              >
                              <Trash2 size={16} />
                              </button>
                          </div>
                          </div>
                          
                          <div className="card-content">
                          <h3 className="service-name">{service.name}</h3>
                          <p className="service-description">{service.description}</p>
                          
                          <div className="service-details">
                              <div className="detail-item">
                              <span className="detail-label">Montant :</span>
                              <span className="detail-value price">{formatPrice(service.totalAmount)}</span>
                              </div>
                              
                              {service.paperSize && (
                              <div className="detail-item">
                                  <span className="detail-label">Format:</span>
                                  <span className="detail-value">{service.paperSize}</span>
                              </div>
                              )}
                              
                              {service.colorOption && (
                              <div className="detail-item">
                                  <span className="detail-label">Couleur:</span>
                                  <span className="detail-value">
                                  {service.colorOption === 'color' ? 'Couleur' : 
                                  service.colorOption === 'bw' ? 'Noir & Blanc' : 'Les deux'}
                                  </span>
                              </div>
                              )}
                              
                              <div className="detail-item">
                              <span className="detail-label">Statut:</span>
                              <span className={`status-badge ${service.isActive ? 'active' : 'inactive'}`}>
                                  {service.isActive ? 'Actif' : 'Inactif'}
                              </span>
                              </div>
                          </div>
                          </div>
                      </div>
                      );
                  })
                  ) : (
                  <div className="empty-state">
                      <Printer size={64} className="empty-icon" />
                      <h3>Aucun service trouvé</h3>
                      <p>
                      {searchTerm || filterType !== 'all'
                          ? 'Aucun service ne correspond à vos critères de recherche'
                          : 'Commencez par ajouter votre premier service d\'impression'
                      }
                      </p>
                      {!searchTerm && filterType === 'all' && (
                      <Link to="/print-service/new" className="empty-action-btn">
                          <Plus size={20} color='white' />
                          Ajouter un service
                      </Link>
                      )}
                  </div>
                  )}
              </div>
              )}
          </div>
        </div>
    </AppLayout>
  );
};

export default PrintServicesList;