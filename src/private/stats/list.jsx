import React, { useEffect, useRef, useState } from 'react'
import SimpleLayout from '@layouts/SimpleLayout'
import { ArrowLeftRight, BadgeCent, ChevronLeft, ChevronRight, Image, ChevronsLeft, ChevronsRight, Eye, Plus, Printer, RefreshCw, SquarePen, Trash2, Filter, TrendingUp, Calendar, DollarSign } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Header from '@components/header'
import axiosClient from "@/axios-client";
import Swal from "sweetalert2";
import CustomModal from '@components/CustomModal'
import ListileUser from '@components/user/ListTile'
import ConnectionError from '@components/errorConnection'
import { getYesterdayWithCurrentTime } from "@services/util.js";
import EmptyFetch from '@components/Empty'
import { getCurrentShopFromLocalStorage } from '@local/Shop.js';
import Alert from '@components/Alert';
import PrintOrder from '@private/print/order/order'
import PrintOrders from '@private/print/order/orders'
import PrintRecapOrders from '@private/print/order/recap'

export default function Statistics() {

  // Nouveaux états pour les données réelles
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [netProfit, setNetProfit] = useState(0);

  // Fonctions pour récupérer les données des API
  const fetchProducts = async (startDate, endDate) => {
    try {
      const response = await axiosClient.post('/most-sold-products', {
        start_date: startDate,
        end_date: endDate
      });
      setProducts(response.data.data);
      return response.data.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des produits:', error);
      return [];
    }
  };

  const fetchOrders = async (startDate, endDate) => {
    try {
      const response = await axiosClient.post('/orders-paid-between-unique', {
        start_date: startDate,
        end_date: endDate
      });
      const ordersData = response.data.data;
      setOrders(ordersData);
      
      // Calculer le chiffre d'affaires total
      const revenue = ordersData.reduce((sum, order) => sum + parseFloat(order.order_price || 0), 0);
      setTotalRevenue(revenue);
      
      return ordersData;
    } catch (error) {
      console.error('Erreur lors de la récupération des commandes:', error);
      return [];
    }
  };

  const fetchExpenses = async (startDate, endDate) => {
    try {
      const response = await axiosClient.post('/expenses/between-dates', {
        start_date: startDate,
        end_date: endDate
      });
      const expensesData = response.data.data;
      setExpenses(expensesData);
      
      // Calculer le total des dépenses
      const totalExp = expensesData.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);
      setTotalExpenses(totalExp);
      
      return expensesData;
    } catch (error) {
      console.error('Erreur lors de la récupération des dépenses:', error);
      return [];
    }
  };

  // Fonction pour récupérer toutes les données
  const fetchAllData = async (startDate = null, endDate = null) => {
    setLoading(true);
    
    // Utiliser les dates par défaut si non spécifiées
    const defaultStartDate = startDate || formattedDate;
    const defaultEndDate = endDate || formattedDate;
    
    try {
      await Promise.all([
        fetchProducts(defaultStartDate, defaultEndDate),
        fetchOrders(defaultStartDate, defaultEndDate),
        fetchExpenses(defaultStartDate, defaultEndDate)
      ]);
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculer le bénéfice net quand les revenus ou dépenses changent
  useEffect(() => {
    setNetProfit(totalRevenue - totalExpenses);
  }, [totalRevenue, totalExpenses]);

  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const getMinuteDifference = (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffInMs = Math.abs(d2 - d1);
    return Math.floor(diffInMs / (1000 * 60));
  };

  const getCurrentDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const day = currentDate.getDate();

  const formattedDate = `${year}-${month < 10 ? '0' : ''}${month}-${day < 10 ? '0' : ''}${day}`;
  const formattedDateTimeDay = formatDate(new Date());

  // States pour le nouveau dashboard
  const [dailyData, setDailyData] = useState([]);
  const [filteredDailyData, setFilteredDailyData] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [daysPerPage] = useState(10);
  const [loading, setLoading] = useState(true);

  // États pour les filtres de dates
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [showDateFilters, setShowDateFilters] = useState(false);

  // États existants conservés pour compatibilité
  const [loadingskeletonbutton, setLoadingSkeletonButton] = useState(false);
  const [refundedAmount, setRefundedAmount] = useState(0);
  const [selectedOrdersFromRecap, setSelectedFromRecap] = useState([]);

  // États pour les données hebdomadaires
  const [weeklyData, setWeeklyData] = useState([]);
  const [loadingWeekly, setLoadingWeekly] = useState(true);

  useEffect(() => {
    // Charger les données au démarrage avec la date d'aujourd'hui
    fetchAllData();
  }, []);

  // Effet pour le filtrage par dates
  useEffect(() => {
    if (filterStartDate && filterEndDate) {
      fetchAllData(filterStartDate, filterEndDate);
    }
  }, [filterStartDate, filterEndDate]);

  // Effet pour charger les données hebdomadaires
  useEffect(() => {
    const fetchWeeklyData = async () => {
      setLoadingWeekly(true);
      const data = await getWeeklySales();
      setWeeklyData(data);
      setLoadingWeekly(false);
    };
    fetchWeeklyData();
  }, [orders]); // Re-charger quand les commandes changent

  // Fonctions pour gérer les filtres de dates
  const handleStartDateChange = (e) => {
    setFilterStartDate(e.target.value);
  };

  const handleEndDateChange = (e) => {
    setFilterEndDate(e.target.value);
  };

  const clearDateFilters = () => {
    setFilterStartDate('');
    setFilterEndDate('');
  };

  const applyDateFilters = () => {
    if (filterStartDate && filterEndDate) {
      fetchAllData(filterStartDate, filterEndDate);
    } else {
      fetchAllData();
    }
  };


  // const currentDays = filteredDailyData.slice(indexOfFirstDay, indexOfLastDay);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPage = (page) => {
    setCurrentPage(page);
  };

  // Fonction pour calculer les ventes par jour de la semaine en cours
  const getWeeklySales = async () => {
    try {
      const today = new Date();
      
      // Calcul correct du lundi de la semaine courante
      const currentWeekStart = new Date(today);
      const dayOfWeek = today.getDay(); // 0 = dimanche, 1 = lundi, ..., 6 = samedi
      const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Si dimanche, reculer de 6 jours
      currentWeekStart.setDate(today.getDate() + daysToMonday);
      
      const currentWeekEnd = new Date(currentWeekStart);
      currentWeekEnd.setDate(currentWeekStart.getDate() + 6); // Dimanche de cette semaine
      
      // Format YYYY-MM-DD pour les requêtes API
      const startDate = currentWeekStart.toISOString().split('T')[0];
      const endDate = currentWeekEnd.toISOString().split('T')[0];
      
      console.log('Période de la semaine:', { startDate, endDate, today: today.toISOString().split('T')[0] });
      
      // Récupérer les commandes de la semaine via l'API
      const response = await axiosClient.post('/orders-paid-between-unique', {
        start_date: startDate,
        end_date: endDate
      });
      
      const weekOrders = response.data.data;
      console.log('Commandes de la semaine trouvées:', weekOrders.length);
      
      const weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
      const todayString = new Date().toISOString().split('T')[0];
      
      const weeklySales = weekdays.map((day, index) => {
        const dayDate = new Date(currentWeekStart);
        dayDate.setDate(currentWeekStart.getDate() + index);
        const dayDateString = dayDate.toISOString().split('T')[0];
        
        // Calculer le total des ventes pour ce jour
        const dayOrders = weekOrders.filter(order => {
          const orderDate = new Date(order.order_created_at).toISOString().split('T')[0];
          return orderDate === dayDateString;
        });
        
        const dayTotal = dayOrders.reduce((sum, order) => sum + parseFloat(order.order_price || 0), 0);
        
        console.log(`${day} (${dayDateString}): ${dayOrders.length} commandes, ${dayTotal} XAF`);
        
        return {
          day: day,
          amount: dayTotal,
          date: dayDate,
          isToday: dayDateString === todayString
        };
      });
      
      return weeklySales;
    } catch (error) {
      console.error('Erreur lors de la récupération des ventes hebdomadaires:', error);
      return [];
    }
  };

  // Fonction pour créer des graphiques simples en CSS
  const renderBarChart = (data, maxValue) => {
    return data.map((item, index) => {
      const percentage = maxValue > 0 ? (item.amount / maxValue) * 100 : 0;
      return (
        <div key={index} style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '8px'
        }}>
          <div style={{
            width: '50px',
            fontSize: '12px',
            marginRight: '10px',
            fontWeight: item.isToday ? 'bold' : 'normal',
            color: item.isToday ? '#6ACB0C' : '#333'
          }}>
            {item.day}
          </div>
          <div style={{
            flex: '1',
            backgroundColor: '#e9ecef',
            height: '25px',
            borderRadius: '4px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${Math.max(percentage, 2)}%`, // Minimum 2% pour la visibilité même avec 0
              height: '100%',
              backgroundColor: item.isToday ? '#6ACB0C' : (item.amount > 0 ? '#5bb20a' : '#e9ecef'),
              borderRadius: '4px',
              transition: 'width 0.3s ease'
            }}></div>
            <span style={{
              position: 'absolute',
              right: '8px',
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: '11px',
              fontWeight: 'bold',
              color: item.isToday ? '#fff' : '#333'
            }}>
              {item.amount.toLocaleString('fr-FR')} XAF
            </span>
          </div>
        </div>
      );
    });
  };

  // Calculs pour les statistiques
  const totalPages = Math.ceil(orders.length / daysPerPage);

  // Pagination pour les commandes (utilisation des données réelles)
  const indexOfLastDay = currentPage * daysPerPage;
  const indexOfFirstDay = indexOfLastDay - daysPerPage;
  const currentOrders = orders.slice(indexOfFirstDay, indexOfLastDay);

  let servicesCount = 0;

  return (
    <SimpleLayout title="Statistiques">
      {loading ? (
        <div className="content-wrapper mt-10">
          <br />
          <p className="text-center">
            <span className="loader"></span>
          </p>
        </div>
      ) : (
        <div className="content-wrapper mt-10">
          <Header title="Tableau de Bord" />
          
          {/* Section Filtres de Dates */}
          <div style={{
            backgroundColor: '#fff',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            border: '1px solid #e9ecef',
            marginBottom: '20px'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              marginBottom: showDateFilters ? '20px' : '0'
            }}>
              <h3 style={{
                margin: 0,
                color: '#10518E',
                display: 'flex',
                alignItems: 'center'
              }}>
                <Calendar size={20} style={{ marginRight: '8px' }} />
                Filtrer par Période
              </h3>
              <button
                onClick={() => setShowDateFilters(!showDateFilters)}
                style={{
                  padding: '8px 16px',
                  border: '1px solid #10518E',
                  backgroundColor: showDateFilters ? '#10518E' : '#fff',
                  color: showDateFilters ? '#fff' : '#10518E',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <Filter size={16} />
                {showDateFilters ? 'Masquer' : 'Afficher'} les filtres
              </button>
            </div>

            {showDateFilters && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr auto auto',
                gap: '15px',
                alignItems: 'end'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: 'bold',
                    color: '#495057',
                    fontSize: '14px'
                  }}>
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={filterStartDate}
                    onChange={handleStartDateChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #dee2e6',
                      borderRadius: '6px',
                      fontSize: '14px',
                      backgroundColor: '#fff'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: 'bold',
                    color: '#495057',
                    fontSize: '14px'
                  }}>
                    Date de fin
                  </label>
                  <input
                    type="date"
                    value={filterEndDate}
                    onChange={handleEndDateChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #dee2e6',
                      borderRadius: '6px',
                      fontSize: '14px',
                      backgroundColor: '#fff'
                    }}
                  />
                </div>

                <button
                  onClick={applyDateFilters}
                  disabled={!filterStartDate || !filterEndDate}
                  style={{
                    padding: '10px 20px',
                    border: '1px solid #28a745',
                    backgroundColor: (!filterStartDate || !filterEndDate) ? '#6c757d' : '#28a745',
                    color: '#fff',
                    borderRadius: '6px',
                    cursor: (!filterStartDate || !filterEndDate) ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}
                >
                  Appliquer
                </button>

                {(filterStartDate || filterEndDate) && (
                  <button
                    onClick={clearDateFilters}
                    style={{
                      padding: '10px 20px',
                      border: '1px solid #dc3545',
                      backgroundColor: '#dc3545',
                      color: '#fff',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    Effacer
                  </button>
                )}
              </div>
            )}

            {(filterStartDate && filterEndDate) && (
              <div style={{
                marginTop: '15px',
                padding: '10px 15px',
                backgroundColor: '#e3f2fd',
                border: '1px solid #10518E',
                borderRadius: '6px',
                fontSize: '14px',
                color: '#10518E'
              }}>
                <strong>Période active:</strong> du {new Date(filterStartDate).toLocaleDateString('fr-FR')} au {new Date(filterEndDate).toLocaleDateString('fr-FR')}
              </div>
            )}
          </div>
          
          {/* Section Chiffre d'Affaires, Dépenses et Bénéfices */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '20px',
            marginBottom: '30px'
          }}>
            <div style={{
              backgroundColor: '#28a745',
              color: '#fff',
              padding: '25px',
              borderRadius: '12px',
              textAlign: 'center',
              boxShadow: '0 4px 15px rgba(40, 167, 69, 0.3)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '15px'
              }}>
                <TrendingUp size={30} style={{ marginRight: '10px' }} />
                <h3 style={{ margin: 0, fontSize: '18px' }}>Chiffre d'Affaires</h3>
              </div>
              <div style={{
                fontSize: '32px',
                fontWeight: 'bold',
                marginBottom: '5px'
              }}>
                {totalRevenue.toLocaleString('fr-FR')} XAF
              </div>
              <small style={{ opacity: 0.9 }}>{orders.length} commande(s)</small>
            </div>

            <div style={{
              backgroundColor: '#dc3545',
              color: '#fff',
              padding: '25px',
              borderRadius: '12px',
              textAlign: 'center',
              boxShadow: '0 4px 15px rgba(220, 53, 69, 0.3)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '15px'
              }}>
                <DollarSign size={30} style={{ marginRight: '10px' }} />
                <h3 style={{ margin: 0, fontSize: '18px' }}>Dépenses</h3>
              </div>
              <div style={{
                fontSize: '32px',
                fontWeight: 'bold',
                marginBottom: '5px'
              }}>
                {totalExpenses.toLocaleString('fr-FR')} XAF
              </div>
              <small style={{ opacity: 0.9 }}>{expenses.length} dépense(s)</small>
            </div>

            <div style={{
              backgroundColor: netProfit >= 0 ? '#10518E' : '#6c757d',
              color: '#fff',
              padding: '25px',
              borderRadius: '12px',
              textAlign: 'center',
              boxShadow: `0 4px 15px rgba(${netProfit >= 0 ? '16, 81, 142' : '108, 117, 125'}, 0.3)`
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '15px'
              }}>
                <TrendingUp size={30} style={{ marginRight: '10px' }} />
                <h3 style={{ margin: 0, fontSize: '18px' }}>Solde Net</h3>
              </div>
              <div style={{
                fontSize: '32px',
                fontWeight: 'bold',
                marginBottom: '5px'
              }}>
                {netProfit.toLocaleString('fr-FR')} XAF
              </div>
              <small style={{ opacity: 0.9 }}>
                {netProfit >= 0 ? 'Positif' : 'Négatif'}
              </small>
            </div>
          </div>

          {/* Grille Dashboard */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '30px',
            marginBottom: '30px'
          }}>
            
            {/* Section Top Produits Réels */}
            <div style={{
              backgroundColor: '#fff',
              padding: '25px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e9ecef'
            }}>
              <h3 style={{ 
                marginBottom: '20px', 
                color: '#10518E',
                display: 'flex',
                alignItems: 'center'
              }}>
                <DollarSign size={24} style={{ marginRight: '10px' }} />
                Produits les Plus Vendus
              </h3>
              <div>
                {products.length > 0 ? (
                  products.slice(0, 5).map((product, index) => (
                    <div key={product.product_id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 0',
                      borderBottom: index < Math.min(4, products.length - 1) ? '1px solid #e9ecef' : 'none'
                    }}>
                      <div>
                        <strong style={{ color: '#333' }}>{product.product_name}</strong>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          {product.totalQuantity} vendus - {product.ordersCount} commande(s)
                        </div>
                      </div>
                      <div style={{
                        fontWeight: 'bold',
                        color: '#10518E'
                      }}>
                        {product.salesAmount.toLocaleString('fr-FR')} XAF
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
                    Aucun produit vendu pour cette période
                  </p>
                )}
              </div>
            </div>

            {/* Section Ventes de la Semaine */}
            <div style={{
              backgroundColor: '#fff',
              padding: '25px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e9ecef'
            }}>
              <h3 style={{ 
                marginBottom: '20px', 
                color: '#10518E',
                display: 'flex',
                alignItems: 'center'
              }}>
                <TrendingUp size={24} style={{ marginRight: '10px' }} />
                Ventes de la Semaine en Cours
              </h3>
              <div>
                {loadingWeekly ? (
                  <div style={{ textAlign: 'center', padding: '20px' }}>
                    <span className="loader"></span>
                  </div>
                ) : weeklyData.length > 0 ? (
                  <div>
                    {(() => {
                      const maxAmount = Math.max(...weeklyData.map(d => d.amount), 1);
                      return renderBarChart(weeklyData, maxAmount);
                    })()}
                    <div style={{
                      marginTop: '20px',
                      padding: '18px 20px',
                      background: 'linear-gradient(135deg, #6ACB0C 0%, #5bb20a 100%)',
                      color: 'white',
                      borderRadius: '12px',
                      textAlign: 'center',
                      boxShadow: '0 4px 15px rgba(106, 203, 12, 0.3)',
                      border: '1px solid rgba(255, 255, 255, 0.2)'
                    }}>
                      <div style={{
                        fontSize: '13px',
                        opacity: 0.9,
                        marginBottom: '5px',
                        fontWeight: '500',
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                      }}>
                        📊 TOTAL DE LA SEMAINE
                      </div>
                      <div style={{
                        fontSize: '24px',
                        fontWeight: '800',
                        textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                      }}>
                        {weeklyData.reduce((sum, day) => sum + day.amount, 0).toLocaleString('fr-FR')} XAF
                      </div>
                    </div>
                  </div>
                ) : (
                  <p style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
                    Aucune vente cette semaine
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section Liste des Commandes */}
                <div style={{
                backgroundColor: '#fff',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                border: '1px solid #e9ecef'
                }}>
                <h3 style={{ 
                  marginBottom: '25px', 
                  color: '#10518E',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <Calendar size={24} style={{ marginRight: '10px' }} />
                  {(filterStartDate && filterEndDate) 
                  ? `Commandes de la Période (${currentOrders.length} sur ${orders.length})`
                  : `Commandes Récentes (${currentOrders.length} sur ${orders.length})`
                  }
                </h3>

                {orders.length > 0 ? (
                  <>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ 
                    width: '100%',
                    borderCollapse: 'collapse',
                    backgroundColor: '#fff'
                    }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8f9fa' }}>
                      <th style={{
                        padding: '15px',
                        textAlign: 'left',
                        borderBottom: '2px solid #dee2e6',
                        color: '#495057',
                        fontWeight: '600'
                      }}>
                        Référence
                      </th>
                      <th style={{
                        padding: '15px',
                        textAlign: 'left',
                        borderBottom: '2px solid #dee2e6',
                        color: '#495057',
                        fontWeight: '600'
                      }}>
                        Client/Vendeur
                      </th>
                      <th style={{
                        padding: '15px',
                        textAlign: 'right',
                        borderBottom: '2px solid #dee2e6',
                        color: '#495057',
                        fontWeight: '600'
                      }}>
                        Montant
                      </th>
                      <th style={{
                        padding: '15px',
                        textAlign: 'center',
                        borderBottom: '2px solid #dee2e6',
                        color: '#495057',
                        fontWeight: '600'
                      }}>
                        Date
                      </th>
                      <th style={{
                        padding: '15px',
                        textAlign: 'center',
                        borderBottom: '2px solid #dee2e6',
                        color: '#495057',
                        fontWeight: '600'
                      }}>
                        Articles/Services
                      </th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentOrders.map((order, index) => {
                      const salesCount = order.sales ? order.sales.length : 0;
                      servicesCount = order.service ? servicesCount + 1 : servicesCount;
                      const totalItems = salesCount + servicesCount;
                      
                      return (
                        <tr key={order.order_id} style={{
                        borderBottom: '1px solid #dee2e6',
                        backgroundColor: index % 2 === 0 ? '#fff' : '#f8f9fa'
                        }}>
                        <td style={{
                          padding: '15px',
                          color: '#333',
                          fontWeight: 'bold'
                        }}>
                          {order.order_reference}
                        </td>
                        <td style={{
                          padding: '15px',
                          color: '#666'
                        }}>
                          {order.user 
                          ? `${order.user.user_first_name} ${order.user.user_second_name}`
                          : order.customerName || 'Client Divers'
                          }
                        </td>
                        <td style={{
                          padding: '15px',
                          textAlign: 'right',
                          fontWeight: 'bold',
                          fontSize: '16px',
                          color: '#28a745'
                        }}>
                          {parseFloat(order.order_price).toLocaleString('fr-FR')} XAF
                        </td>
                        <td style={{
                          padding: '15px',
                          textAlign: 'center',
                          color: '#666',
                          fontSize: '14px'
                        }}>
                          {new Date(order.order_created_at).toLocaleDateString('fr-FR')}
                        </td>
                        <td style={{
                          padding: '15px',
                          textAlign: 'center'
                        }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                          <span style={{
                            backgroundColor: '#10518E',
                            color: '#fff',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: 'bold'
                          }}>
                            {totalItems} au total
                          </span>
                          {salesCount > 0 && (
                            <span style={{
                            backgroundColor: '#28a745',
                            color: '#fff',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            fontSize: '10px'
                            }}>
                            {salesCount} article{salesCount > 1 ? 's' : ''}
                            </span>
                          )}
                          {servicesCount > 0 && (
                            <span style={{
                            backgroundColor: '#17a2b8',
                            color: '#fff',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            fontSize: '10px'
                            }}>
                            {servicesCount} service{servicesCount > 1 ? 's' : ''}
                            </span>
                          )}
                          </div>
                        </td>
                        </tr>
                      );
                      })}
                    </tbody>
                    </table>
                  </div>

                  
                {totalPages > 1 && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginTop: '25px',
                    gap: '10px'
                  }}>
                    <button
                      onClick={handlePrevPage}
                      disabled={currentPage === 1}
                      style={{
                        padding: '8px 16px',
                        border: '1px solid #dee2e6',
                        backgroundColor: currentPage === 1 ? '#f8f9fa' : '#fff',
                        color: currentPage === 1 ? '#6c757d' : '#10518E',
                        borderRadius: '6px',
                        cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                    >
                      <ChevronLeft size={16} />
                      Précédent
                    </button>
                    
                    <span style={{
                      padding: '8px 16px',
                      fontSize: '14px',
                      color: '#495057'
                    }}>
                      Page {currentPage} sur {totalPages}
                    </span>
                    
                    <button
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                      style={{
                        padding: '8px 16px',
                        border: '1px solid #dee2e6',
                        backgroundColor: currentPage === totalPages ? '#f8f9fa' : '#fff',
                        color: currentPage === totalPages ? '#6c757d' : '#10518E',
                        borderRadius: '6px',
                        cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                    >
                      Suivant
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '40px',
                color: '#666'
              }}>
                <Calendar size={48} style={{ marginBottom: '20px', opacity: 0.5 }} />
                <h4 style={{ margin: 0, marginBottom: '10px' }}>Aucune commande</h4>
                <p style={{ margin: 0, fontSize: '14px' }}>
                  {(filterStartDate && filterEndDate)
                    ? 'Aucune commande trouvée pour cette période'
                    : 'Aucune commande enregistrée'
                  }
                </p>
              </div>
            )}
          </div>

          {/* Section de statistiques supplémentaires */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            marginTop: '30px'
          }}>
            <div style={{
              backgroundColor: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e9ecef',
              textAlign: 'center'
            }}>
              <div style={{ color: '#10518E', fontSize: '32px', fontWeight: 'bold' }}>
                {orders.length}
              </div>
              <div style={{ color: '#666', marginTop: '5px' }}>
                Commandes Payées
              </div>
            </div>

            <div style={{
              backgroundColor: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e9ecef',
              textAlign: 'center'
            }}>
              <div style={{ color: '#28a745', fontSize: '32px', fontWeight: 'bold' }}>
                {orders.length > 0 ? Math.round(totalRevenue / orders.length).toLocaleString('fr-FR') : '0'}
              </div>
              <div style={{ color: '#666', marginTop: '5px' }}>
                Panier Moyen (XAF)
              </div>
            </div>

            <div style={{
              backgroundColor: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e9ecef',
              textAlign: 'center'
            }}>
              <div style={{ color: '#dc3545', fontSize: '32px', fontWeight: 'bold' }}>
                {expenses.length}
              </div>
              <div style={{ color: '#666', marginTop: '5px' }}>
                Nombre de Dépenses
              </div>
            </div>

            <div style={{
              backgroundColor: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e9ecef',
              textAlign: 'center'
            }}>
              <div style={{ 
                color: products.filter(product => product.ordersCount > 0).length > 0 ? '#10518E' : '#6c757d', 
                fontSize: '32px', 
                fontWeight: 'bold' 
              }}>
                {products.filter(product => product.ordersCount > 0).length}
              </div>
              <div style={{ color: '#666', marginTop: '5px' }}>
                Produits Vendus
              </div>
            </div>
          </div>
        </div>
      )}
    </SimpleLayout>
  );
}