import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axiosClient from '@/axios-client';
import { 
  Printer, 
  Save, 
  ArrowLeft, 
  FileText, 
  FileImage, 
  Image,
  Palette,
  DollarSign,
  Info
} from 'lucide-react';
import Swal from 'sweetalert2';
import AppLayout from '@layouts/appLayout';
import '@assets/css/add-update-service-page.css';
import { colorOptions, paperSizes, serviceTypes } from '@libs/utils.jsx';
import { AuthContext } from '@context/AuthContext';

const AddUpdatePrintService = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const { currentUser, token } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'photocopy',
    total_amount: '',
    paper_size: 'A4',
    color_option: 'bw',
    min_quantity: '1',
    max_quantity: '',
    delivery_time: '1',
    is_active: true,
    notes: '',
    state: 'paid'
  });

  useEffect(() => {
    if (isEdit) {
      getService();
    }
  }, [id]);

  const getService = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get(`/services/${id}`);
      const service = response.data.data;
      setFormData({
        name: service.name || '',
        description: service.description || '',
        type: service.type || 'photocopy',
        total_amount: service.totalAmount || '',
        paper_size: service.paperSize || 'A4',
        color_option: service.colorOption || 'bw',
        min_quantity: service.minQuantity || '1',
        max_quantity: service.maxQuantity || '',
        delivery_time: service.deliveryTime || '1',
        is_active: service.isActive !== undefined ? service.isActive : true,
        notes: service.notes || ''
      });
    } catch (error) {
      console.error('Erreur lors du chargement du service:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible de charger les informations du service'
      }).then(() => {
        navigate('/print-services');
      });
    }finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // if (!formData.name.trim()) {
    //   newErrors.name = 'Le nom du service est requis';
    // }

    // if (!formData.description.trim()) {
    //   newErrors.description = 'La description est requise';
    // }

    if (!formData.total_amount || parseFloat(formData.total_amount) <= 0) {
      newErrors.total_amount = 'Le montant total doit être supérieur à 0';
    }

    if (!formData.min_quantity || parseInt(formData.min_quantity) < 1) {
      newErrors.min_quantity = 'La quantité minimum doit être au moins 1';
    }

    if (formData.max_quantity && parseInt(formData.max_quantity) < parseInt(formData.min_quantity)) {
      newErrors.max_quantity = 'La quantité maximum doit être supérieure à la quantité minimum';
    }

    if (!formData.delivery_time || parseInt(formData.delivery_time) < 1) {
      newErrors.delivery_time = 'Le délai de livraison doit être au moins 1 jour';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      const payload = {
        ...formData,
        total_amount: parseFloat(formData.total_amount),
        min_quantity: parseInt(formData.min_quantity),
        user_id : currentUser.id,
        max_quantity: formData.max_quantity ? parseInt(formData.max_quantity) : null,
        delivery_time: parseInt(formData.delivery_time)
      };

      if (isEdit) {
        await axiosClient.put(`/services/${id}`, payload);
      } else {
        await axiosClient.post('/services', payload);
      }

      Swal.fire({
        icon: 'success',
        title: isEdit ? 'Service modifié!' : 'Service créé!',
        text: `Le service a été ${isEdit ? 'modifié' : 'créé'} avec succès.`,
        timer: 2000,
        showConfirmButton: false
      });

      navigate('/print-services');
    } catch (error) {
      const response = error.response;
      console.error('Erreur lors de la sauvegarde:', error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: `Impossible de ${isEdit ? 'modifier' : 'créer'} le service`
        });
      }
    }
    
    setLoading(false);
  };

  const selectedServiceType = serviceTypes.find(type => type.value === formData.type);

  return (
    <AppLayout>
    <div className="add-update-service-page">
      <div className="page-header">
        <div className="header-content">
          <button 
            onClick={() => navigate('/print-services')} 
            className="back-button"
          >
            <ArrowLeft size={20} />
            Retour
          </button>
          <div className="title-section">
            <h1 className="page-title">
              <Printer className="title-icon" size={28} />
              {isEdit ? 'Modifier le Service' : 'Nouveau Service d\'Impression'}
            </h1>
            <p className="page-subtitle">
              {isEdit 
                ? 'Modifiez les informations de ce service d\'impression'
                : 'Créez un nouveau service de photocopie ou d\'impression'
              }
            </p>
          </div>
        </div>
      </div>

      <div className="content-container">
        {loading && !isEdit ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Chargement...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="service-form">
            <div className="form-grid">
              {/* Informations générales */}
              <div className="form-section">
                <h3 className="section-title">
                  <Info size={20} />
                  Informations Générales
                </h3>
                
                <div className="form-group">
                  <label htmlFor="name">Nom du Service </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={errors.name ? 'error' : ''}
                    placeholder="Ex: Photocopie A4, Impression couleur..."
                  />
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className={errors.description ? 'error' : ''}
                    rows="3"
                    placeholder="Décrivez le service en détail..."
                  />
                  {errors.description && <span className="error-message">{errors.description}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="type">Type de Service *</label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                  >
                    {serviceTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="notes">Notes Additionnelles</label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Informations supplémentaires, conditions particulières..."
                  />
                </div>
              </div>

              {/* Configuration technique */}
              <div className="form-section">
                <h3 className="section-title">
                  <FileText size={20} />
                  Configuration Technique
                </h3>

                <div className="form-group">
                  <label htmlFor="paper_size">Format de Papier</label>
                  <select
                    id="paper_size"
                    name="paper_size"
                    value={formData.paper_size}
                    onChange={handleChange}
                  >
                    {paperSizes.map(size => (
                      <option key={size.value} value={size.value}>
                        {size.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="color_option">Option Couleur</label>
                  <select
                    id="color_option"
                    name="color_option"
                    value={formData.color_option}
                    onChange={handleChange}
                  >
                    {colorOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="min_quantity">Quantité Minimum *</label>
                    <input
                      type="number"
                      id="min_quantity"
                      name="min_quantity"
                      value={formData.min_quantity}
                      onChange={handleChange}
                      className={errors.min_quantity ? 'error' : ''}
                      min="1"
                    />
                    {errors.min_quantity && <span className="error-message">{errors.min_quantity}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="max_quantity">Quantité Maximum</label>
                    <input
                      type="number"
                      id="max_quantity"
                      name="max_quantity"
                      value={formData.max_quantity}
                      onChange={handleChange}
                      className={errors.max_quantity ? 'error' : ''}
                      placeholder="Illimité si vide"
                    />
                    {errors.max_quantity && <span className="error-message">{errors.max_quantity}</span>}
                  </div>
                </div>
              </div>

              {/* Tarification */}
              <div className="form-section">
                <h3 className="section-title">
                  <DollarSign size={20} />
                  Tarification
                </h3>

                <div className="form-group">
                  <label htmlFor="total_amount">Montant Total du Service (FCFA) *</label>
                  <input
                    type="number"
                    id="total_amount"
                    name="total_amount"
                    value={formData.total_amount}
                    onChange={handleChange}
                    className={errors.total_amount ? 'error' : ''}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                  {errors.total_amount && <span className="error-message">{errors.total_amount}</span>}
                  <small className="form-help">Montant total pour ce service</small>
                </div>

                <div className="form-group">
                  <label htmlFor="state">Mode de Paiement *</label>
                  <select
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className={errors.state ? 'error' : ''}
                  >
                    <option value={'paid'}>Espèce</option>
                    <option value={'paid OM'}>OM</option>
                    <option value={'paid MOMO'}>MOMO</option>
                    <option value={'paid OFFRE'}>OFFRE</option>
                  </select>
                  {errors.state && <span className="error-message">{errors.state}</span>}
                  <small className="form-help">Sélectionnez le mode de paiement accepté</small>
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleChange}
                    />
                    <span className="checkmark"></span>
                    Service Actif
                  </label>
                  <small className="form-help">
                    Les services inactifs ne sont pas visibles pour les clients
                  </small>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                <Save size={18} color='white' />
                {loading ? 'Sauvegarde...' : (isEdit ? 'Modifier' : 'Créer')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
    </AppLayout>
  );
};

export default AddUpdatePrintService;