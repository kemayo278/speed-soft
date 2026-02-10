import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
// Import du nouveau fichier CSS spécifique sans conflits
import '@assets/css/print-service-form.css';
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
import SimpleLayout from '@layouts/SimpleLayout';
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
        type: service.type || 'project_management',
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
    <SimpleLayout title="Gestion des services">
    <div className="prt-svc-page-wrapper">
      <div className="prt-svc-header">
        <div className="prt-svc-header-content">
          <div className="prt-svc-title-section">
            <h1 className="prt-svc-page-title">
              {/* <Printer className="prt-svc-title-icon" size={28} style={{ color:"#6ACB0C" }} /> */}
              {isEdit ? 'Modifier le Service' : 'Nouveau Service'}
            </h1>
            <p className="prt-svc-page-subtitle">
              {isEdit 
                ? 'Modifiez les informations de ce service'
                : 'Créez un nouveau service'
              }
            </p>
          </div>
        </div>
      </div>

      <div className="prt-svc-content-container">
        {loading && !isEdit ? (
          <div className="prt-svc-loading-container">
            <div className="prt-svc-spinner"></div>
            <p>Chargement...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="prt-svc-form">
            <div className="prt-svc-form-grid">
              {/* Informations générales */}
              <div className="prt-svc-form-section">
                <h3 className="prt-svc-section-title">
                  <Info size={20} />
                  Informations Générales
                </h3>
                
                <div className="prt-svc-form-group">
                  <label htmlFor="name" className="prt-svc-form-label">Nom du Service </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`prt-svc-form-input ${errors.name ? 'prt-svc-error' : ''}`}
                    placeholder=""
                  />
                  {errors.name && <span className="prt-svc-error-message">{errors.name}</span>}
                </div>

                <div className="prt-svc-form-group">
                  <label htmlFor="description" className="prt-svc-form-label">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className={`prt-svc-form-textarea ${errors.description ? 'prt-svc-error' : ''}`}
                    rows="3"
                    placeholder="Décrivez le service en détail..."
                  />
                  {errors.description && <span className="prt-svc-error-message">{errors.description}</span>}
                </div>

                <div className="prt-svc-form-group">
                  <label htmlFor="type" className="prt-svc-form-label">Type de Service *</label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="prt-svc-form-select"
                  >
                    {serviceTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="prt-svc-form-group">
                  <label htmlFor="notes" className="prt-svc-form-label">Notes Additionnelles</label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="2"
                    className="prt-svc-form-textarea"
                    placeholder="Informations supplémentaires, conditions particulières..."
                  />
                </div>
              </div>

              {/* Configuration technique */}
              <div className="prt-svc-form-section" style={{ display:"none" }}>
                <h3 className="prt-svc-section-title">
                  <FileText size={20} />
                  Configuration Technique
                </h3>

                <div className="prt-svc-form-group">
                  <label htmlFor="paper_size" className="prt-svc-form-label">Format de Papier</label>
                  <select
                    id="paper_size"
                    name="paper_size"
                    value={formData.paper_size}
                    onChange={handleChange}
                    className="prt-svc-form-select"
                  >
                    {paperSizes.map(size => (
                      <option key={size.value} value={size.value}>
                        {size.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="prt-svc-form-group">
                  <label htmlFor="color_option" className="prt-svc-form-label">Option Couleur</label>
                  <select
                    id="color_option"
                    name="color_option"
                    value={formData.color_option}
                    onChange={handleChange}
                    className="prt-svc-form-select"
                  >
                    {colorOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="prt-svc-form-row">
                  <div className="prt-svc-form-group">
                    <label htmlFor="min_quantity" className="prt-svc-form-label">Quantité Minimum *</label>
                    <input
                      type="number"
                      id="min_quantity"
                      name="min_quantity"
                      value={formData.min_quantity}
                      onChange={handleChange}
                      className={`prt-svc-form-input ${errors.min_quantity ? 'prt-svc-error' : ''}`}
                      min="1"
                    />
                    {errors.min_quantity && <span className="prt-svc-error-message">{errors.min_quantity}</span>}
                  </div>

                  <div className="prt-svc-form-group">
                    <label htmlFor="max_quantity" className="prt-svc-form-label">Quantité Maximum</label>
                    <input
                      type="number"
                      id="max_quantity"
                      name="max_quantity"
                      value={formData.max_quantity}
                      onChange={handleChange}
                      className={`prt-svc-form-input ${errors.max_quantity ? 'prt-svc-error' : ''}`}
                      placeholder="Illimité si vide"
                    />
                    {errors.max_quantity && <span className="prt-svc-error-message">{errors.max_quantity}</span>}
                  </div>
                </div>
              </div>

              {/* Tarification */}
              <div className="prt-svc-form-section">
                <h3 className="prt-svc-section-title">
                  <DollarSign size={20} />
                  Tarification
                </h3>

                <div className="prt-svc-form-group">
                  <label htmlFor="total_amount" className="prt-svc-form-label">Montant Total du Service (FCFA) *</label>
                  <input
                    type="number"
                    id="total_amount"
                    name="total_amount"
                    value={formData.total_amount}
                    onChange={handleChange}
                    className={`prt-svc-form-input ${errors.total_amount ? 'prt-svc-error' : ''}`}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                  {errors.total_amount && <span className="prt-svc-error-message">{errors.total_amount}</span>}
                  <small className="prt-svc-form-help">Montant total pour ce service</small>
                </div>

                <div className="prt-svc-form-group">
                  <label htmlFor="state" className="prt-svc-form-label">Mode de Paiement *</label>
                  <select
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className={`prt-svc-form-select ${errors.state ? 'prt-svc-error' : ''}`}
                  >
                    <option value={'paid'}>Espèce</option>
                    <option value={'paid OM'}>OM</option>
                    <option value={'paid MOMO'}>MOMO</option>
                    <option value={'paid OFFRE'}>OFFRE</option>
                  </select>
                  {errors.state && <span className="prt-svc-error-message">{errors.state}</span>}
                  <small className="prt-svc-form-help">Sélectionnez le mode de paiement accepté</small>
                </div>

                <div className="prt-svc-form-group">
                  <label className="prt-svc-checkbox-label">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleChange}
                      className="prt-svc-checkbox-input"
                    />
                    Service Actif
                  </label>
                  <small className="prt-svc-form-help">
                    Les services inactifs ne sont pas visibles pour les clients
                  </small>
                </div>
              </div>
            </div>

            <div className="prt-svc-form-actions">
              <button
                type="submit"
                className="prt-svc-submit-button"
                style={{ backgroundColor:"#01448c" }}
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
    </SimpleLayout>
  );
};

export default AddUpdatePrintService;