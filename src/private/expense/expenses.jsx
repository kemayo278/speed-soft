import React, { useContext, useEffect, useRef, useState } from 'react'
import SimpleLayout from '@layouts/SimpleLayout'
import { CircleDollarSign, Plus, SquarePen, Trash2, Search, X, Calendar } from 'lucide-react'
import Header from '@components/header'
import axiosClient from "@/axios-client";
import Swal from "sweetalert2";
import ConnectionError from '@components/errorConnection'
import EmptyFetch from '@components/Empty'
import { getCurrentShopFromLocalStorage } from '@local/Shop.js';
import { AuthContext } from '@context/AuthContext';
import CustomModal from '@components/CustomModal';
import Alert from '@components/Alert';

export default function Expenses() {
  
  const { currentUser, token } = useContext(AuthContext);
  const currentShop = getCurrentShopFromLocalStorage();

  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // États pour la liste des dépenses
  const [expenses, setExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorConnection, setErrorConnection] = useState(false);

  // États pour le modal d'ajout
  const [showModal, setShowModal] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');

  // États pour le formulaire d'ajout
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: '',
    payment_method: 'cash'
  });

  const inputRefs = useRef([]);

  const addInputRef = (el) => {
    if (el && !inputRefs.current.includes(el)) {
      inputRefs.current.push(el);
    }
  };

  useEffect(() => {
    getExpenses();
  }, []);

  const getExpenses = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/expenses');
      setExpenses(data.data);
      console.log(data.data);
      setFilteredExpenses(data.data);
      setErrorConnection(false);
    } catch (error) {
      console.error('Erreur lors du chargement des dépenses:', error);
      setErrorConnection(true);
    }
    setLoading(false);
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setFilteredExpenses(expenses);
    } else {
      const filtered = expenses.filter(expense =>
        expense.description.toLowerCase().includes(term.toLowerCase()) ||
        expense.category.toLowerCase().includes(term.toLowerCase()) ||
        expense.user?.name?.toLowerCase().includes(term.toLowerCase())
      );
      setFilteredExpenses(filtered);
    }
  };

  const deleteExpense = async (expenseId) => {
    const result = await Swal.fire({
      title: 'Confirmer la suppression',
      text: 'Êtes-vous sûr de vouloir supprimer cette dépense ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler'
    });

    if (result.isConfirmed) {
      try {
        await axiosClient.delete(`/expense/${expenseId}`);
        await getExpenses();
        Swal.fire('Supprimé!', 'La dépense a été supprimée avec succès.', 'success');
      } catch (error) {
        Swal.fire('Erreur!', 'Une erreur est survenue lors de la suppression.', 'error');
      }
    }
  };

  const validate = () => {
    let errors = {};
    if (!formData.description.trim()) {
      errors.description = 'La description est requise';
    }
    if (!formData.amount.trim()) {
      errors.amount = 'Le montant est requis';
    } else if (isNaN(parseFloat(formData.amount)) || parseFloat(formData.amount) <= 0) {
      errors.amount = 'Le montant doit être un nombre positif';
    }
    if (!formData.category.trim()) {
      errors.category = 'La catégorie est requise';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoadingSubmit(true);
    setErrors({});

    try {
      const payload = {
        description: formData.description,
        amount: parseFloat(formData.amount),
        category: formData.category,
        payment_method: formData.payment_method,
        user_id: currentUser.id
      };

      await axiosClient.post('/expenses', payload);
      
      setSuccess('Dépense ajoutée avec succès!');
      setFormData({
        description: '',
        amount: '',
        category: '',
        payment_method: 'cash'
      });
      
      // Recharger la liste des dépenses
      await getExpenses();
      
      // Fermer le modal après 2 secondes
      setTimeout(() => {
        setShowModal(false);
        setSuccess('');
      }, 2000);

    } catch (error) {
      if (error.response && error.response.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        setErrors({ general: 'Une erreur est survenue lors de l\'ajout de la dépense' });
      }
    }
    setLoadingSubmit(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  if (errorConnection) {
    return <ConnectionError />;
  }

  return (
    <SimpleLayout title="Graphique des dépenses" onSearch={handleSearch}>
      <div style={{ padding: '20px' }}>
        <Header
          title="Gestion des Dépenses"
          subtitle="Gérez toutes vos dépenses"
          icon={CircleDollarSign}
        />

        {/* Bouton d'ajout et résumé */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="d-flex align-items-center gap-3">
            <button 
              className="btn btn-primary d-flex align-items-center gap-2"
              onClick={() => setShowModal(true)}
            >
              <Plus size={18} />
              Nouvelle Dépense
            </button>
            {filteredExpenses.length > 0 && (
              <div className="badge bg-info fs-6 px-3 py-2">
                Total: {formatCurrency(filteredExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0))}
              </div>
            )}
          </div>
          <div className="text-muted">
            {filteredExpenses.length} dépense{filteredExpenses.length > 1 ? 's' : ''}
          </div>
        </div>

        {/* Liste des dépenses */}
        <div className="card">
          <div className="card-body p-0">
            {loading ? (
              <div className="text-center p-4">
                <div className="spinner-border" role="status">
                  <span className="visually-hidden">Chargement...</span>
                </div>
              </div>
            ) : filteredExpenses.length === 0 ? (
              <EmptyFetch 
                title="Aucune dépense trouvée"
                subtitle={searchTerm ? "Aucune dépense ne correspond à votre recherche" : "Commencez par ajouter votre première dépense"}
              />
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Description</th>
                      <th>Catégorie</th>
                      <th>Montant</th>
                      <th>Mode de paiement</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((expense) => (
                      <tr key={expense.expense_id}>
                        <td>
                          <div className="fw-medium">{expense.description}</div>
                          {expense.user && (
                            <small className="text-muted">Par: {expense.user.user_first_name} {expense.user.user_second_name}</small>
                          )}
                        </td>
                        <td>
                          <span className="badge bg-secondary">{expense.category}</span>
                        </td>
                        <td className="fw-bold text-danger">
                          {formatCurrency(expense.amount)}
                        </td>
                        <td>
                          <span className={`badge ${expense.payment_method === 'cash' ? 'bg-success' : 'bg-info'}`}>
                            {expense.payment_method === 'cash' ? 'Espèces' : expense.payment_method === 'card' ? 'Carte' : expense.payment_method}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex align-items-center gap-1">
                            <Calendar size={14} className="text-muted" />
                            <small>{formatDate(expense.created_at)}</small>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deleteExpense(expense.expense_id)}
                              title="Supprimer"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal d'ajout de dépense */}
      <CustomModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setErrors({});
          setSuccess('');
          setFormData({
            description: '',
            amount: '',
            category: '',
            payment_method: 'cash'
          });
        }}
        title="Nouvelle Dépense"
        size="md"
      >
        <form onSubmit={handleSubmit}>
          {success && (
            <Alert type="success" message={success} />
          )}
          
          {errors.general && (
            <Alert type="danger" message={errors.general} />
          )}

          <div className="row">
            <div className="col-12 mb-3">
              <label className="form-label">Description *</label>
              <input
                type="text"
                name="description"
                className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Description de la dépense"
                ref={addInputRef}
              />
              {errors.description && (
                <div className="invalid-feedback">{errors.description}</div>
              )}
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Montant *</label>
              <div className="input-group">
                <input
                  type="number"
                  name="amount"
                  className={`form-control ${errors.amount ? 'is-invalid' : ''}`}
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  ref={addInputRef}
                />
                <span className="input-group-text">XOF</span>
                {errors.amount && (
                  <div className="invalid-feedback">{errors.amount}</div>
                )}
              </div>
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Catégorie *</label>
              <select
                name="category"
                className={`form-select ${errors.category ? 'is-invalid' : ''}`}
                value={formData.category}
                onChange={handleInputChange}
                ref={addInputRef}
              >
                <option value="">Sélectionner une catégorie</option>
                <option value="Bureau">Bureau</option>
                <option value="Transport">Transport</option>
                <option value="Repas">Repas</option>
                <option value="Fournitures">Fournitures</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Marketing">Marketing</option>
                <option value="Autres">Autres</option>
              </select>
              {errors.category && (
                <div className="invalid-feedback">{errors.category}</div>
              )}
            </div>

            <div className="col-12 mb-4">
              <label className="form-label">Mode de paiement</label>
              <select
                name="payment_method"
                className="form-select"
                value={formData.payment_method}
                onChange={handleInputChange}
                ref={addInputRef}
              >
                <option value="cash">Espèces</option>
                <option value="card">Carte bancaire</option>
                <option value="transfer">Virement</option>
                <option value="check">Chèque</option>
              </select>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setShowModal(false);
                setErrors({});
                setSuccess('');
                setFormData({
                  description: '',
                  amount: '',
                  category: '',
                  payment_method: 'cash'
                });
              }}
              disabled={loadingSubmit}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loadingSubmit}
            >
              {loadingSubmit ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Ajout...
                </>
              ) : (
                <>
                  <Plus size={18} className="me-1" />
                  Ajouter
                </>
              )}
            </button>
          </div>
        </form>
      </CustomModal>
    </SimpleLayout>
  );
}