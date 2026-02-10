import React, { useEffect, useRef, useState } from 'react'
import SimpleLayout from '@layouts/SimpleLayout'
import { ArrowLeftRight, SquarePen, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Header from '@components/header'
import axiosClient from "@/axios-client";
import Swal from "sweetalert2";
import ConnectionError from '@components/errorConnection'
import EmptyFetch from '@components/Empty'
import { getCurrentShopFromLocalStorage } from '@local/Shop.js';

export default function CurrentExpenses() {

  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Mois en 2 chiffres
    const day = String(d.getDate()).padStart(2, '0'); // Jour en 2 chiffres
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

  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const day = currentDate.getDate();

  const formattedDate = `${year}-${month < 10 ? '0' : ''}${month}-${day < 10 ? '0' : ''}${day}`;

  const formattedDateTimeDay = formatDate(new Date());

  const currentShop = getCurrentShopFromLocalStorage();

  const [loadingskeletonbutton, setLoadingSkeletonButton] = useState(false);

  const [expenses, setExpenses] = useState([]);

  const [filteredExpenses, setFilteredExpenses] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');

  const [message, setMessage] = useState('');

  const [startDate, setStartDate] = useState(formattedDate);

  const [endDate, setEndDate] = useState(formattedDate);

  const [errorConnection, setErrorConnection] = useState(false);

  useEffect(() => {
    const filtered = expenses.filter((expense) =>{
        const searchString = `${expense.description.toLowerCase()} ${expense.category.toLowerCase()} ${expense.user?.user_second_name?.toLowerCase() || ''} ${expense.user?.user_first_name?.toLowerCase() || ''} ${expense.payment_method.toLowerCase()}`;
        return searchString.includes(searchTerm.toLowerCase());
    });
    setFilteredExpenses(filtered);
  }, [expenses, searchTerm]);


  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  useEffect(() => {
    inputexpenses.current = [];
    getExpenses('', '');
  }, []);

  const getExpenses = async (startDate = '', endDate = '') => {
    if (startDate === '' || startDate === undefined || startDate === 'undefined') {
      startDate = formattedDate;
    }
    if (endDate === '' || endDate === undefined || endDate === 'undefined') {
      endDate = formattedDate;
    }
    setLoadingSkeletonButton(true);
    let data = {start_date : startDate, end_date : endDate};
    await axiosClient.post('/expenses/between-dates', data).then(({data})  => {
        setExpenses(data.data);
        setTotalPages(Math.ceil(data.data.length / expensesPerPage));
        setLoadingSkeletonButton(false);
        setErrorConnection(false);
    }).catch(err => {
      setLoadingSkeletonButton(false);
      setErrorConnection(true);
    });
  };

  const handleDelete = async(id) => {
    Swal.fire({
      title: 'Suppression', text: 'Voulez-vous supprimer ce produit dans toutes les boutiques ?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#10518E', cancelButtonColor: '#d33', confirmButtonText: 'Supprimer', cancelButtonText: 'Fermer'
    }).then(async (result) => {
      if (result.isConfirmed) {
        axiosClient.delete(`/expense/${id}`).then( () => {
          Swal.fire({position: 'top-right',icon: 'success',title: 'Thanks you!',text: 'Dépense supprimée avec succès',showConfirmButton: true,confirmButtonColor: '#10518E'});
          getExpenses()
        }).catch(err => {
          const response = err.response;
          if (response.data.error) {
            Swal.fire({position: 'top-right',icon: 'error',title: 'Oops!',text: `Impossible de supprimer ce produit` ,showConfirmButton: true,confirmButtonColor: '#10518E'})
          }else{
            Swal.fire({position: 'top-right',icon: 'error',title: 'Oops!',text: "une errreur s'est produite lors de l'execution, Verifier votre Connexion Internet" ,showConfirmButton: true,confirmButtonColor: '#10518E'})
          }
        });
      }
    });
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [expensesPerPage] = useState(13);
  const [totalPages, setTotalPages] = useState(1);
  const indexOfLastExpense = currentPage * expensesPerPage;
  const indexOfFirstExpense = indexOfLastExpense - expensesPerPage;
  const currentExpenses = filteredExpenses.slice(indexOfFirstExpense, indexOfLastExpense);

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

  const inputexpenses = useRef([]);

  const addInputsExpense = el => {
    if (el && !inputexpenses.current.includes(el)) {
        inputexpenses.current.push(el)
    }
  }

  const formatDisplayDate = (datetime) => datetime.replace("T", " "); 

  // Fonctions de calcul des statistiques
  const calculateStats = () => {
    const totalAmount = filteredExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);
    const averageAmount = filteredExpenses.length > 0 ? totalAmount / filteredExpenses.length : 0;
    
    // Statistiques par catégorie
    const categoryStats = {};
    filteredExpenses.forEach(expense => {
      const category = expense.category || 'Non défini';
      if (!categoryStats[category]) {
        categoryStats[category] = { count: 0, total: 0 };
      }
      categoryStats[category].count++;
      categoryStats[category].total += parseFloat(expense.amount || 0);
    });
    
    // Statistiques par mode de paiement
    const paymentStats = {};
    filteredExpenses.forEach(expense => {
      const method = expense.payment_method || 'Non défini';
      if (!paymentStats[method]) {
        paymentStats[method] = { count: 0, total: 0 };
      }
      paymentStats[method].count++;
      paymentStats[method].total += parseFloat(expense.amount || 0);
    });
    
    return {
      totalAmount,
      averageAmount,
      totalCount: filteredExpenses.length,
      categoryStats,
      paymentStats
    };
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const stats = calculateStats(); 

  const handleFetchExpenseDate = async(e) => {
    e.preventDefault();
    if (startDate === '') {
      return;
    } 
    if (endDate === '') {
      return;
    }

    let message = formatDisplayDate(startDate) + ' à ' + formatDisplayDate(endDate);
    if (startDate == formattedDate &&  endDate == formattedDate) {
      setMessage('');
      setStartDate(startDate);
      setEndDate(endDate);
    }else{
      setMessage(message);
      setStartDate(startDate);
      setEndDate(endDate);
    }
    getExpenses(startDate,endDate)
  }
  
  return (
    <SimpleLayout title="Toutes les Dépenses" onSearch={handleSearch}>
      <div class="content-wrapper mt-10">
        <Header title={'Toutes les Dépenses'} />
        <div style={{ display:"flex", width:"100%",alignItems:"center",marginTop:"4px" }}>
            <div style={{ width:"50%" }}>
                <form action="" method="post">
                    Du : <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} min="2024-01-01" /> Au : <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
                    <button onClick={loadingskeletonbutton ? null : handleFetchExpenseDate} type="submit" style={{ width:"40px",padding:"2px",cursor:"pointer" }}>
                        OK
                    </button>
                </form> 
            </div>
            <div style={{ width:"50%" }}>
                <p style={{ float:"right",marginTop:"-10px" }}>
                    <span class="text-primary txt-24"> {message === '' ? 'Aujourd\'hui' : message } </span>
                </p>                
            </div>            
        </div>
        <div style={{ height:"34px" }}></div>
        
        {/* Section des statistiques */}
        {!loadingskeletonbutton && !errorConnection && filteredExpenses.length > 0 && (
          <div className="stats-section" style={{ marginBottom: "30px" }}>
            <div className="row" style={{ marginBottom: "25px", gap: "15px" }}>
              <div className="col-md-3" style={{ marginBottom: "20px" }}>
                <div className="stat-card" style={{ 
                  backgroundColor: "#e3f2fd", 
                  padding: "20px", 
                  borderRadius: "12px", 
                  textAlign: "center",
                  border: "1px solid #bbdefb",
                  margin: "0 10px"
                }}>
                  <h3 style={{ margin: "0", color: "#1976d2", fontSize: "24px" }}>
                    {formatCurrency(stats.totalAmount)}
                  </h3>
                  <p style={{ margin: "5px 0 0 0", color: "#1976d2", fontWeight: "bold" }}>Total des Dépenses</p>
                </div>
              </div>
              <div className="col-md-3" style={{ marginBottom: "20px" }}>
                <div className="stat-card" style={{ 
                  backgroundColor: "#f3e5f5", 
                  padding: "20px", 
                  borderRadius: "12px", 
                  textAlign: "center",
                  border: "1px solid #e1bee7",
                  margin: "0 10px"
                }}>
                  <h3 style={{ margin: "0", color: "#7b1fa2", fontSize: "24px" }}>
                    {stats.totalCount}
                  </h3>
                  <p style={{ margin: "5px 0 0 0", color: "#7b1fa2", fontWeight: "bold" }}>Nombre de Dépenses</p>
                </div>
              </div>
              <div className="col-md-3" style={{ marginBottom: "20px" }}>
                <div className="stat-card" style={{ 
                  backgroundColor: "#e8f5e8", 
                  padding: "20px", 
                  borderRadius: "12px", 
                  textAlign: "center",
                  border: "1px solid #c8e6c9",
                  margin: "0 10px"
                }}>
                  <h3 style={{ margin: "0", color: "#388e3c", fontSize: "24px" }}>
                    {formatCurrency(stats.averageAmount)}
                  </h3>
                  <p style={{ margin: "5px 0 0 0", color: "#388e3c", fontWeight: "bold" }}>Moyenne par Dépense</p>
                </div>
              </div>
              <div className="col-md-3" style={{ marginBottom: "20px" }}>
                <div className="stat-card" style={{ 
                  backgroundColor: "#fff3e0", 
                  padding: "20px", 
                  borderRadius: "12px", 
                  textAlign: "center",
                  border: "1px solid #ffcc02",
                  margin: "0 10px"
                }}>
                  <h3 style={{ margin: "0", color: "#f57c00", fontSize: "24px" }}>
                    {Object.keys(stats.categoryStats).length}
                  </h3>
                  <p style={{ margin: "5px 0 0 0", color: "#f57c00", fontWeight: "bold" }}>Catégories Utilisées</p>
                </div>
              </div>
            </div>
            
            <div className="row" style={{ gap: "20px" }}>
              <div className="col-md-6" style={{ marginBottom: "20px", paddingRight: "15px" }}>
                <div className="stat-breakdown" style={{ 
                  backgroundColor: "#f8f9fa", 
                  padding: "20px", 
                  borderRadius: "12px",
                  border: "1px solid #dee2e6",
                  margin: "0 10px"
                }}>
                  <h5 style={{ margin: "0 0 15px 0", color: "#495057" }}>Répartition par Catégorie</h5>
                  {Object.entries(stats.categoryStats).map(([category, data]) => (
                    <div key={category} style={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      marginBottom: "12px",
                      padding: "8px 0",
                      borderBottom: "1px solid #e9ecef"
                    }}>
                      <span style={{ fontWeight: "500" }}>{category} ({data.count})</span>
                      <span style={{ color: "#dc3545", fontWeight: "bold" }}>{formatCurrency(data.total)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-md-6" style={{ marginBottom: "20px", paddingLeft: "15px" }}>
                <div className="stat-breakdown" style={{ 
                  backgroundColor: "#f8f9fa", 
                  padding: "20px", 
                  borderRadius: "12px",
                  border: "1px solid #dee2e6",
                  margin: "0 10px"
                }}>
                  <h5 style={{ margin: "0 0 15px 0", color: "#495057" }}>Répartition par Mode de Paiement</h5>
                  {Object.entries(stats.paymentStats).map(([method, data]) => {
                    const methodLabel = {
                      'cash': 'Espèces',
                      'card': 'Carte bancaire',
                      'transfer': 'Virement',
                      'check': 'Chèque'
                    }[method] || method;
                    
                    return (
                      <div key={method} style={{ 
                        display: "flex", 
                        justifyContent: "space-between", 
                        marginBottom: "12px",
                        padding: "8px 0",
                        borderBottom: "1px solid #e9ecef"
                      }}>
                        <span style={{ fontWeight: "500" }}>{methodLabel} ({data.count})</span>
                        <span style={{ color: "#dc3545", fontWeight: "bold" }}>{formatCurrency(data.total)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
        {loadingskeletonbutton ? <p className="text-center"><span className="loader"></span></p> :
          <>
            {errorConnection ? 
                <ConnectionError onRetry={getExpenses} /> :
                <>
                    {filteredExpenses.length > 0 ?
                        <>
                            <div style={{ overflowY : "scroll", scrollBehavior: "inherit" }}>
                                <table id="customers">
                                    <thead>
                                        <tr>
                                            <th style={{ borderTopLeftRadius:"5px",borderBottomLeftRadius:"5px" }}>#</th>
                                            <th>Description</th>
                                            <th>Catégorie</th>
                                            <th>Utilisateur</th>
                                            <th>Mode de paiement</th>
                                            <th>Montant</th>
                                            <th>Date</th>
                                            <th style={{ borderTopRightRadius:"5px",borderBottomRightRadius:"5px" }}>Action</th>
                                        </tr>                
                                    </thead>
                                    <tbody>
                                    {currentExpenses && currentExpenses.map((expense,index) => {                               
                                        const descendingIndex = expenses.length - index - (currentPage - 1) * expensesPerPage;
                                        let description = expense.description;
                                        if (description.length > 25 ) {
                                            description = description.substr(0, 23)+"..";
                                        }
                                        const formatCurrency = (amount) => {
                                            return new Intl.NumberFormat('fr-FR', {
                                                style: 'currency',
                                                currency: 'XOF',
                                                minimumFractionDigits: 0,
                                                maximumFractionDigits: 0,
                                            }).format(amount);
                                        };
                                        return (
                                            <>
                                                <tr key={expense.expense_id || index}>
                                                    <td> {descendingIndex} </td>  
                                                    <td title={expense.description}> {description} </td>   
                                                    <td> <span className="badge bg-secondary">{expense.category}</span> </td>
                                                    <td> {expense.user ? expense.user.user_first_name + ' ' + expense.user.user_second_name : 'N/A'} </td>
                                                    <td> 
                                                        <span className={`badge ${
                                                            expense.payment_method === 'cash' ? 'bg-success' : 
                                                            expense.payment_method === 'card' ? 'bg-info' : 
                                                            expense.payment_method === 'transfer' ? 'bg-warning' : 'bg-secondary'
                                                        }`}>
                                                            {expense.payment_method === 'cash' ? 'Espèces' : 
                                                             expense.payment_method === 'card' ? 'Carte' : 
                                                             expense.payment_method === 'transfer' ? 'Virement' : 
                                                             expense.payment_method === 'check' ? 'Chèque' : expense.payment_method}
                                                        </span>
                                                    </td>
                                                    <td className='font-bold txt-17 text-danger'> {formatCurrency(expense.amount)} </td> 
                                                    <td> {formatDate(expense.created_at)} </td>
                                                    <td style={{ display:"flex", width:"100%",height:"70px",alignItems:"center" }}>
                                                        <button class="btn-delete" onClick={() => handleDelete(expense.expense_id || expense.id)} title={"Supprimer"}>
                                                            <Trash2 size={15} color={'white'}/>
                                                        </button>                                                                            
                                                    </td>                       
                                                </tr>
                                            </> 
                                        );
                                    })}  
                                    {/* <tr>
                                        <td></td>
                                        <td></td>
                                        <td></td>
                                        <td></td> 
                                        <td>20000 XFA</td>
                                    </tr>                               */}
                                    </tbody>
                                </table> 
                                <div className="container-pagination">
                                <button className="button-pagination" id="startBtn" disabled={currentPage === 1} onClick={() => setCurrentPage(1)}>
                                    <i className="fa-solid fa-angles-left"></i>
                                </button>
                                
                                <button className="button-pagination prevNext" id="prev" disabled={currentPage === 1} onClick={handlePrevPage}>
                                    <i className="fa-solid fa-angle-left"></i>
                                </button>

                                <div className="links-pagination">
                                    {[...Array(totalPages)].map((_, pageIndex) => (
                                    <a key={pageIndex} className={`link-pagination ${currentPage === pageIndex + 1 ? 'active' : ''}`} onClick={() => goToPage(pageIndex + 1)}>
                                        {pageIndex + 1}
                                    </a>
                                    ))}
                                </div>

                                <button className="button-pagination prevNext" id="next" disabled={currentPage === totalPages} onClick={handleNextPage}>
                                    <i className="fa-solid fa-angle-right"></i>
                                </button>

                                <button className="button-pagination" id="endBtn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(totalPages)}>
                                    <i className="fa-solid fa-angles-right"></i>
                                </button>
                                </div> 
                            </div>
                        </> :
                        <EmptyFetch onRetry={getExpenses} title={'Aucune Dépense'} />
                    }
                </>   
             }      
          </>
        }             
      </div>
    </SimpleLayout>
  )
}
