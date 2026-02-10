import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import AppLayout from '@layouts/appLayout'
import { ArrowLeftRight, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Plus, SquarePen, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '@components/header'
import axiosClient from "@/axios-client";
import Swal from "sweetalert2";
import ConnectionError from '@components/errorConnection'
import EmptyFetch from '@components/Empty'
import { getCurrentShopFromLocalStorage } from '@local/Shop.js';
import CustomModal from '@components/CustomModal'
import ListileUser from '@components/user/ListTile'
import { AuthContext } from '@context/AuthContext';
import Alert from '@components/Alert';
import useCart from '@private/order/cart';
import PrintOrder from '@private/print/order/order'
import { axiosClientAppart } from "../../axios-client";
import SimpleLayout from "../../layouts/SimpleLayout";

export default function AddOrder() {

  const { cartItems, addToCart, removeFromCart, clearCart, getTotalPrice } = useCart();

  const currentShop = getCurrentShopFromLocalStorage();

  const { currentUser, token } = useContext(AuthContext);

  const [getorder, setGetOrder] = useState({});

  const [loadingskeletonbutton, setLoadingSkeletonButton] = useState(true);

  const [products, setProducts] = useState([]);

  const [customers, setCustomers] = useState([]);

  const [filteredProducts, setFilteredProducts] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');

  const [errorConnection, setErrorConnection] = useState(false);

  const [loadingskeletonbuttonmodal, setLoadingSkeletonButtonModal] = useState(false);

  const [showModal, setShowModal] = useState(false)

  const [showModalOrder, setShowModalOrder] = useState(false);

  const [dataproduct, setDataProduct] = useState([]);

  const [loadingsubmitbutton, setLoadingSubmitButton] = useState(false);

  const [errors,setErrors] = useState({});

  const navigate = useNavigate();

  const formRef = useRef();

  const inputquantity = useRef([]);

  const addInputsQuantity = el => {
    if (el && !inputquantity.current.includes(el)) {
        inputquantity.current.push(el)
    }
  }

  const inputorder = useRef([]);

  const addInputsOrder = el => {
    if (el && !inputorder.current.includes(el)) {
        inputorder.current.push(el)
    }
  }

  useEffect(() => {
    const filtered = products.filter((product) =>{
        const searchString = `${product.product_reference.toLowerCase()} ${product.product_name.toLowerCase()} ${product.category.category_name.toLowerCase()}`;
        return searchString.includes(searchTerm.toLowerCase());
    });
    setFilteredProducts(filtered);
  }, [products, searchTerm]);


  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setDataProduct([]);
  };

  const handleModalOpen = async (product) => {
    setShowModal(true);
    setErrors({});
    setDataProduct(product);
    inputquantity.current = [];
  }

  const handleModalCloseOrder = () => {
    setShowModalOrder(false);
    setShowStateField(false);
    inputorder.current = [];
  };

  const handleModalOpenOrder = async (shopproduct) => {
    setShowModalOrder(true);
    setErrors({});
    setShowStateField(false);
    inputorder.current = [];
  }

  useEffect(() => {
    inputquantity.current = [];
    inputorder.current = [];
    getProducts();
    getCustomers();
  }, []);

  const getProducts = async () => {
    setLoadingSkeletonButton(true);
    axiosClient.get(`/products`)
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

  const getCustomers = async () => {
    axiosClient.get(`/customers`)
    .then(({ data }) => {
      setCustomers(data.data);
        setErrorConnection(false);
    })
    .catch(err => {
      setErrorConnection(true);
    });
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage] = useState(200);
  const [totalPages, setTotalPages] = useState(1);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
//   const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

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

  const [showNameField, setShowNameField] = useState(false);

  const handleSelectChangeName = (e) => {
    setShowNameField(e.target.value === 'AUTRE');
  };

  const [showStateField, setShowStateField] = useState(false);

    const handleSelectChangeState = (e) => {
        setShowStateField(e.target.value === 'VERSEMENT');
    };

    const handleAddToCart = async (e) => {
        e.preventDefault();
        if (inputquantity.current[0].value.trim() === '' || inputquantity.current[0].value.trim() === '0') {
            return;
        }
        if (inputquantity.current[1].value.trim() === '' || inputquantity.current[1].value.trim() === '0') {
            return;
        }
        addToCart(dataproduct, parseInt(inputquantity.current[1].value.trim()) , parseInt(inputquantity.current[0].value.trim()));
        inputquantity.current = [];
        handleModalClose()
    };  

    const handleAddOrder = async (e) => {
        e.preventDefault();
        const errors = {};

        if (inputorder.current[0].value.trim() === 'AUTRE') {
            if (inputorder.current[1].value.trim() === '' || inputorder.current[1].value.trim() === '0') {
                errors.namecustomer = 'Informations du client requis';
            }
        }
        if (inputorder.current[2].value.trim() === '') {
            errors.intitule = 'Champ Requis';
        }
        if (Object.keys(errors).length === 0) {
            setLoadingSubmitButton(true);

            let customerId = null;
            let customerName = null;

            if (inputorder.current[0].value.trim() === 'AUTRE') {
                customerId = null;
                customerName = inputorder.current[1].value.trim();
            }else{
                customerId = inputorder.current[0].value.trim();
            }

            setErrors(errors);

            let amountOrder = getTotalPrice();

            let state = 'unpaid and not cleared';

            let data = {
                user_id: currentUser.id,
                price: parseInt(amountOrder),
                state: state,
                titled: inputorder.current[2].value.trim()
            };
            if (customerId !== null && customerId !== '' && !isNaN(Number(customerId))) {
                data.customer_id = Number(customerId);
            }
            if (customerName !== null && customerName !== '') {
                data.customer_name = customerName;
            }
            
            console.log(data);

            // await axiosClientAppart.post('/order/add',data);
            
            await axiosClient.post('/order/add',data).then(async ({data})  => {
                let orderId = data.id;
                cartItems.forEach(async (cartItem) => {
                    const datasale = { order_id : orderId, product_id : cartItem.product.product_name , sell_price : cartItem.price, quantity : cartItem.quantity }
                    // axiosClientAppart.post(`/falsesale`,datasale)
                    axiosClient.post(`/falsesale`,datasale).then(({data}) => {

                    }).catch(err => {
                        errors.connection = "Relancer l'operation car un produit n'a pas du bien s'inserer dans la commande ceci du à un problème de Reseau";
                        console.log(err);
                        setErrors(errors);
                        return;
                    });
                    // axiosClientAppart.post(`/falsesale`,datasale)
                });

                clearCart();
                handleModalCloseOrder();
                navigate('/user-orders');
                Swal.fire({position: 'Center',icon: 'success',title: 'Success',text: 'Commande initiée avec succès.',showConfirmButton: true,confirmButtonColor: '#094b88'});
            }).catch(err => {
                const response = err.response;
                if (response && response.status === 422) {
                    Swal.fire({position: 'Center',icon: 'error',title: 'Error!',text: "Champs Manquant, Vider le panier, Actualiser la page et Recommencer" ,showConfirmButton: true, confirmButtonColor: '#032546'});  
                }else{
                    errors.connection = "Verifier votre Connexion Internet";
                }
                setErrors(errors);
                setLoadingSubmitButton(false);
                return;
            });
        } else{
            setErrors(errors);
            setLoadingSubmitButton(false);
        }   
    };  

    const [selectedOrder, setSelectedOrder] = useState(null);

    const [selectedInstitution, setSelectedInstitution] = useState(null);

    const [isPrinting, setIsPrinting] = useState(false);

    const handleBackClick = () => {
        setIsPrinting(false);
        setSelectedOrder(null);
    };

  return (
    <>
        {isPrinting ? (
            <PrintOrder order={selectedOrder} institution={selectedInstitution} onBack={handleBackClick} />
        ) : (    
            <SimpleLayout title="Nouvelle Commande">
            <div class="content-wrapper mt-10">
                <Header title={'Nouvelle Commande'} />
                <CustomModal isOpen={showModal} onClose={handleModalClose} title="Compléter ces Informations">
                {loadingskeletonbuttonmodal ? <p className="text-center"><span className="loader"></span></p> :
                    <>
                    <ListileUser label='Produit' content={dataproduct.product_name+' - '+dataproduct.product_reference} />
                    <form action="" ref={formRef}>           
                        <div className='row'>
                            <div class="col-75">
                                <label for="fname">Prix *</label>
                                <input type="number" ref={addInputsQuantity} defaultValue={dataproduct.product_sale_price}/>
                                <br /><br />
                            </div>                    
                            <div class="col-75">
                                <label for="fname">Quantité *</label>
                                <input type="number" defaultValue={1} autoFocus ref={addInputsQuantity}/>
                                <br /><br />
                            </div>
                            <div class="col-75 link-login">
                                <button type="button" class="login" onClick={handleAddToCart}>
                                    Ajouter à la Liste
                                </button>
                            </div>                 
                        </div> 
                    </form>                                                  
                    </>
                }       
                </CustomModal>
                <CustomModal isOpen={showModalOrder} onClose={handleModalCloseOrder} title="Finaliser La Commande">
                    <>
                    <form action="" ref={formRef}>
                        {errors.connection ? 
                        <Alert className={'alert-warning'} type="Warning" message={ errors.connection  } />
                        : null}                           
                        <div className='row'>
                            <div class="col-75">
                                <label for="fname">Infos Client *</label>
                                <select id="select-team-form" ref={addInputsOrder} onChange={handleSelectChangeName} >
                                    <option>CLIENT DIVERS </option>
                                    <option value={'AUTRE'}>AUTRE </option>
                                    {customers.map((customer) => (
                                        <option key={customer.id} value={customer.id}>
                                            {customer.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.customer && <span className="text-danger">{errors.customer}</span>}
                                <br /><br />
                            </div>  
                            <div className="col-75" style={{ display: showNameField ? 'block' : 'none' }}>
                                <label htmlFor="fname">Noms *</label>
                                <input type="text" ref={addInputsOrder} />
                                {errors.namecustomer && <span className="text-danger">{errors.namecustomer}</span>}
                                <br /><br />
                            </div>
                            <div class="col-75">
                                <label for="fname">Intitule *</label>
                                <input type="text" ref={addInputsOrder}/>
                                {errors.intitule && <span className="text-danger">{errors.intitule}</span>}
                                <br /><br />
                            </div>                                                                                       
                            <div class="col-75 link-login"> 
                                <button type="button" class="login" onClick={loadingsubmitbutton ? null : handleAddOrder}>
                                    {loadingsubmitbutton ? <div className="spinner"></div> : 'Terminer'}
                                </button>
                            </div>                 
                        </div> 
                    </form>                                                  
                    </>   
                </CustomModal>                  
                <div class="row" style={{ marginLeft:"auto",marginRight:"auto" }}>
                <div class="col-50">
                {loadingskeletonbutton ? <p className="text-center"><span className="loader"></span></p> :
                    <>
                        {errorConnection ? 
                            <ConnectionError onRetry={getProducts} /> :
                            <>
                                {currentProducts.length > 0 ?
                                    <div style={{ overflowY : "scroll", scrollBehavior: "inherit", height:"70vh" }}>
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
                                                        <th style={{ borderTopLeftRadius:"5px",borderBottomLeftRadius:"5px" }}>Reference</th>
                                                        <th>Nom</th>
                                                        <th>Quantité</th>
                                                        <th>Prix U</th>
                                                        <th style={{ borderTopRightRadius:"5px",borderBottomRightRadius:"5px" }}>Actions</th>
                                                    </tr>                
                                                </thead>
                                                <tbody>
                                                {currentProducts && currentProducts.map((product,index) => {                               
                                                    const descendingIndex = products.length - index - (currentPage - 1) * productsPerPage;
                                                    return (    
                                                        <tr onClick={() => handleModalOpen(product)} key={index}>
                                                            <td> {product.product_reference} </td>   
                                                            <td> {product.product_name} </td>                              
                                                            {product.product_quantity <= 0 ?
                                                                <td className='font-bold txt-17' style={{ color:"red" }}> {product.product_quantity} </td> 
                                                                :
                                                                <td className='font-bold txt-17'> {product.product_quantity} </td>                                                   
                                                            }    
                                                            <td> {product.product_sale_price} XAF </td>                                   
                                                            <td style={{ display:"flex", width:"100%",height:"70px",alignItems:"center" }}>
                                                                <div style={{ width:"40px" }}>
                                                                    <a class="btn-primary" title={"Ajouter"} onClick={() => handleModalOpen(product)}>
                                                                        <Plus size={15} color={'white'}/>
                                                                    </a>  
                                                                </div>                                                                                 
                                                            </td>                         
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
                                    </div> :
                                    <EmptyFetch onRetry={getProducts} title={'Aucun Produit'} />
                                }
                            </>   
                        }      
                    </>
                } 
                </div>
                <div class="col-50">
                    <div class="container" >
                        {cartItems.length > 0 ?
                            <div style={{ overflowY : "scroll", scrollBehavior: "inherit", height:"70vh" }}>
                                <table id="customers">
                                    <thead>
                                        <tr>
                                            <th style={{ borderTopLeftRadius:"5px",borderBottomLeftRadius:"5px" }}>Reference</th>
                                            <th>Nom</th>
                                            <th>Quantité</th>
                                            <th>Prix</th>
                                            <th style={{ borderTopRightRadius:"5px",borderBottomRightRadius:"5px" }}>Actions</th>
                                        </tr>                
                                    </thead>
                                    <tbody>
                                        {cartItems && cartItems.map((cartItem,index) => {                               
                                            return ( 
                                                <>
                                                    <tr key={index}>
                                                        <td> {cartItem.product.product_reference} </td>   
                                                        <td> {cartItem.product.product_name} </td>                              
                                                        <td className='font-bold txt-17'> {cartItem.quantity} </td> 
                                                        <td> {cartItem.price*cartItem.quantity} XAF </td>    
                                                        <td>
                                                            <button onClick={() => removeFromCart(cartItem.product.product_id)} class="btn-delete" title={"Supprimer"}>
                                                                <Trash2 size={15} color={'white'}/>
                                                            </button>                                             
                                                        </td>                    
                                                    </tr>                                          
                                                </>   
                                            );
                                        })} 
                                        <tr>
                                            <td colSpan={4}></td>                                                
                                            <td colSpan={1} style={{ textAlign:"left" }}>
                                                <button onClick={() => clearCart()} class="btn-delete" title={"Vider le Panier"}>
                                                    <Trash2 size={15} color={'white'}/>
                                                </button> 
                                            </td>
                                        </tr>                                  
                                        <tr>
                                            <td colSpan={7} className='txt-24'>
                                                Total : {getTotalPrice()} XAF
                                            </td>
                                        </tr>
                                        <tr>
                                            <td colSpan={7} className='txt-24'>
                                                <div className='row' style={{ width:"200px" }}>
                                                    <div class="col-25 link-login">
                                                        <button type="button" class="login" onClick={() => handleModalOpenOrder('')}>
                                                            Finaliser
                                                        </button>
                                                    </div> 
                                                </div>
                                            </td>
                                        </tr>                                
                                    </tbody>
                                </table> 
                            </div> 
                        : null }
                    </div>
                </div>          
                </div>
            </div>
            </SimpleLayout>
        )}
    </>
  );
}
