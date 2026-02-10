import React, { useEffect, useMemo, useState } from 'react'
import AppLayout from '@layouts/appLayout'
import { ArrowLeftRight, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Image, RefreshCw, SquarePen, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Header from '@components/header'
import axiosClient from "@/axios-client";
import Swal from "sweetalert2";
import ConnectionError from '@components/errorConnection'
import EmptyFetch from '@components/Empty'

export default function Statistics() {

    const getCurrentDateTime = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0"); // Mois de 0 à 11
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

  const [loadingskeletonbutton, setLoadingSkeletonButton] = useState(false);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [filteredProducts, setFilteredProducts] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');

  const [errorConnection, setErrorConnection] = useState(false);

  const [startDate, setStartDate] = useState(getCurrentDateTime());

  const [endDate, setEndDate] = useState(getCurrentDateTime());

  const [message, setMessage] = useState('');

  useEffect(() => {
    const filtered = products.filter((product) =>{
        const searchString = `${product.product_name.toLowerCase()} ${product.product_reference.toLowerCase()} ${product.category.category_name.toLowerCase()}`;
        return searchString.includes(searchTerm.toLowerCase());
    });
    setFilteredProducts(filtered);
  }, [products, searchTerm]);


  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  useEffect(() => {
    getProducts("","");
  }, []);

  const getProductsaa = async () => {
    setLoadingSkeletonButton(true);
    axiosClient.get('/products')
    .then(({ data }) => {
      setProducts(data.data);
      setTotalPages(Math.ceil(data.data.length / productsPerPage));
      setLoadingSkeletonButton(false);
      setErrorConnection(false);
    })
    .catch(err => {
      setLoadingSkeletonButton(false);
      setErrorConnection(true);
    });
  };

  const getOrders = async (startDate, endDate) => {
    try {
      const response = await axiosClient.post('/orders-paid-between', {start_date: startDate, end_date: endDate});
      setOrders(response.data.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const getExpenses = async (startDate, endDate) => {
    try {
      let data = {start_date: startDate, end_date: endDate};
      const response = await axiosClient.post('/expenses/between-dates', data);
      setExpenses(response.data.data);
    } catch (err) {
      console.error('Error fetching expenses:', err);
    }
  };

  const getProducts = async (startDate = '', endDate = '') => {
    if (startDate === '' || startDate === undefined) {
      startDate = formattedDate;
    }
    if (endDate === '' || endDate === undefined) {
      endDate = formattedDate;
    }
    setLoadingSkeletonButton(true);
    
    try {
      // Récupérer les produits les plus vendus
      let data = {start_date: startDate, end_date: endDate};
      const productsResponse = await axiosClient.post('/most-sold-products', data);
      setProducts(productsResponse.data.data);
      setTotalPages(Math.ceil(productsResponse.data.data.length / productsPerPage));
      
      // Récupérer les commandes et dépenses en parallèle
      await Promise.all([
        getOrders(startDate, endDate),
        getExpenses(startDate, endDate)
      ]);
      
      setLoadingSkeletonButton(false);
      setErrorConnection(false);
    } catch (err) {
      setLoadingSkeletonButton(false);
      setErrorConnection(true);
      console.error('Error fetching data:', err);
    }
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage] = useState(140);
  const [totalPages, setTotalPages] = useState(1);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;

  useEffect(() => {
    setTotalPages(Math.ceil(filteredProducts.length / productsPerPage));
    if (currentPage > Math.ceil(filteredProducts.length / productsPerPage)) {
      setCurrentPage(1);
    }
  }, [filteredProducts, productsPerPage, currentPage]);
  
  const currentProducts = useMemo(() => {
    return filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  }, [filteredProducts, indexOfFirstProduct, indexOfLastProduct]);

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

  const formatDisplayDate = (datetime) => datetime.replace("T", " ");

  const handleFetchProductDate = async(e) => {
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
    getProducts(startDate,endDate)
  }
  
  return (
    <AppLayout onSearch={handleSearch}>
      <div class="content-wrapper mt-10">
        <Header title={'Statistiques de Vente'} />
        
        {/* Section des statistiques générales */}
        <div style={{ display: "flex", gap: "20px", marginBottom: "20px", flexWrap: "wrap" }}>
          <div style={{ 
            backgroundColor: "#f8f9fa", 
            padding: "15px", 
            borderRadius: "8px", 
            minWidth: "200px",
            border: "1px solid #e9ecef"
          }}>
            <h4 style={{ margin: "0 0 10px 0", color: "#495057" }}>Total Commandes</h4>
            <p style={{ margin: 0, fontSize: "24px", fontWeight: "bold", color: "#28a745" }}>
              {orders.length}
            </p>
            <small style={{ color: "#6c757d" }}>
              Montant: {orders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0).toFixed(2)} XAF
            </small>
          </div>
          
          <div style={{ 
            backgroundColor: "#fff3cd", 
            padding: "15px", 
            borderRadius: "8px", 
            minWidth: "200px",
            border: "1px solid #ffeaa7"
          }}>
            <h4 style={{ margin: "0 0 10px 0", color: "#856404" }}>Total Dépenses</h4>
            <p style={{ margin: 0, fontSize: "24px", fontWeight: "bold", color: "#dc3545" }}>
              {expenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0).toFixed(2)} XAF
            </p>
            <small style={{ color: "#6c757d" }}>
              Nombre: {expenses.length}
            </small>
          </div>
          
          <div style={{ 
            backgroundColor: "#d1ecf1", 
            padding: "15px", 
            borderRadius: "8px", 
            minWidth: "200px",
            border: "1px solid #bee5eb"
          }}>
            <h4 style={{ margin: "0 0 10px 0", color: "#0c5460" }}>Bénéfice Net</h4>
            <p style={{ 
              margin: 0, 
              fontSize: "24px", 
              fontWeight: "bold", 
              color: orders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0) - 
                     expenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0) >= 0 ? "#28a745" : "#dc3545"
            }}>
              {(orders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0) - 
                expenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0)).toFixed(2)} XAF
            </p>
            <small style={{ color: "#6c757d" }}>
              Revenus - Dépenses
            </small>
          </div>
        </div>
        {loadingskeletonbutton ? <p className="text-center"><span className="loader"></span></p> :
          <>
            {errorConnection ? 
                <ConnectionError onRetry={getProducts} /> :
                <>
                    <div style={{ display:"flex", width:"100%",alignItems:"center",marginTop:"4px" }}>
                        <div style={{ width:"50%" }}>
                            <form action="" method="post">
                            Du : <input type="datetime-local" value={startDate} onChange={(event) => setStartDate(event.target.value)}/> Au : <input type="datetime-local" value={endDate} onChange={(event) => setEndDate(event.target.value)}/>
                                <button onClick={loadingskeletonbutton ? null : handleFetchProductDate} type="submit" style={{ width:"40px",padding:"2px",cursor:"pointer" }}>
                                    OK
                                </button>
                            </form> 
                        </div>
                        <div style={{ width:"50%" }}>
                            <p style={{ float:"right",marginTop:"-10px" }}>
                                <span>
                                <button title='Actualiser' onClick={(e) => { e.preventDefault(); getProducts(); }} style={{ padding:"4px", cursor:"pointer" }}>
                                    <span class="text-primary txt-24"> {message === '' ? 'Aujourd\'hui' : message } </span> <RefreshCw size={23} />
                                </button>
                                </span>                                            
                            </p>                
                        </div>            
                    </div>

                    <div style={{ height:"14px" }}></div>                
                    {filteredProducts.length > 0 ?
                      <div style={{ overflowY : "scroll", scrollBehavior: "inherit" }}>
                          <>
                              <div className="container-pagination">
                              <button className="button-pagination" id="startBtn" disabled={currentPage === 1} onClick={() => setCurrentPage(1)}>
                                  <ChevronsLeft color='grey' />
                              </button>
                              
                              <button className="button-pagination prevNext" id="prev" disabled={currentPage === 1} onClick={handlePrevPage}>
                                <ChevronLeft color='grey' />
                              </button>

                              <div className="links-pagination">
                                  {[...Array(totalPages)].map((_, pageIndex) => (
                                  <a key={pageIndex} className={`link-pagination ${currentPage === pageIndex + 1 ? 'active' : ''}`} onClick={() => goToPage(pageIndex + 1)}>
                                      {pageIndex + 1}
                                  </a>
                                  ))}
                              </div>

                              <button className="button-pagination prevNext" id="next" disabled={currentPage === totalPages} onClick={handleNextPage}>
                                  <ChevronRight color='grey' />
                              </button>

                              <button className="button-pagination" id="endBtn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(totalPages)}>
                                <ChevronsRight color='grey' />
                              </button>
                              </div>                         
                              <table id="customers">
                                  <thead>
                                      <tr>
                                          <th style={{ borderTopLeftRadius:"5px",borderBottomLeftRadius:"5px" }}>#</th>
                                          <th>Reference</th>
                                          <th>Nom</th>
                                          <th>Quantité Vendu</th>
                                          <th>Catégorie</th>
                                          <th>Prix</th>
                                          <th style={{ borderTopRightRadius:"5px",borderBottomRightRadius:"5px" }}>Commandes</th>
                                      </tr>                
                                  </thead>
                                  <tbody>
                                  {currentProducts && currentProducts.map((product,index) => {                               
                                      const descendingIndex = products.length - index - (currentPage - 1) * productsPerPage;
                                      return (    
                                          <tr key={index}>
                                              <td> 
                                                  {product.product_picture == "" || product.product_picture == null ?
                                                  <div style={{ alignItems:"center", textAlign:"center", backgroundColor:"#dafafe", padding:"4px", fontSize:"1.7rem",width:"70px" }}>
                                                      {/* <i class="fa fa-image" style={{color:"#A8B2A8FF"}}></i> */}
                                                      <Image />
                                                  </div>
                                                  : 
                                                  <a href={product.product_picture} target='_blank'>
                                                      <img src={product.product_picture} style={{ height:"40px",width:"70px",objectFit:"cover" }} alt="" />
                                                  </a>}
                                              </td>
                                              <td> {product.product_reference} </td>   
                                              <td> {product.product_name} </td>    
                                              <td className='font-bold txt-17 text-primary' style={{ fontSize:"20px" }}> {product.totalQuantity} </td>                                                                                               
                                              <td> {product.category.category_name} </td>      
                                              <td className='font-bold txt-17'> {product.product_sale_price} XAF </td>                                       
                                              <td className='font-bold txt-17 text-primary' style={{ fontSize:"20px" }}> {product.ordersCount} </td>                                                                                                                    
                                          </tr>
                                      );
                                  })}                                
                                  </tbody>
                              </table> 
                              <div className="container-pagination">
                                <button className="button-pagination" id="startBtn" disabled={currentPage === 1} onClick={() => setCurrentPage(1)}>
                                  <ChevronsLeft color='grey' />
                                </button>                            
                                <button className="button-pagination prevNext" id="prev" disabled={currentPage === 1} onClick={handlePrevPage}>
                                  <ChevronLeft color='grey' />
                                </button>
                                <div className="links-pagination">
                                    {[...Array(totalPages)].map((_, pageIndex) => (
                                    <a key={pageIndex} className={`link-pagination ${currentPage === pageIndex + 1 ? 'active' : ''}`} onClick={() => goToPage(pageIndex + 1)}>
                                        {pageIndex + 1}
                                    </a>
                                    ))}
                                </div>
                                <button className="button-pagination prevNext" id="next" disabled={currentPage === totalPages} onClick={handleNextPage}>
                                  <ChevronRight color='grey' />
                                </button>
                                <button className="button-pagination" id="endBtn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(totalPages)}>
                                  <ChevronsRight color='grey' />
                                </button>
                              </div> 
                          </> 
                      </div>
                      :
                      <EmptyFetch onRetry={getProducts("","")} title={'Aucun Produit'} />
                    }
                </>   
             }      
          </>
        }             
      </div>
    </AppLayout>
  )
}
