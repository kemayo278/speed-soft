import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import SimpleLayout from '@layouts/SimpleLayout'
import { ArrowLeftRight, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Plus, SquarePen, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '@components/header'
import axiosClient from "@/axios-client";
import Swal from "sweetalert2";
import ConnectionError from '@components/errorConnection'
import EmptyFetch from '@components/Empty'
import CustomModal from '@components/CustomModal'
import ListileUser from '@components/user/ListTile'
import { AuthContext } from '@context/AuthContext';
import Alert from '@components/Alert';
import useCart from '@private/order/cart';

export default function AddEntry() {

  const { cartItems, addToCart, removeFromCart, clearCart, getTotalPrice } = useCart();

  const { currentUser, token } = useContext(AuthContext);

  const [loadingskeletonbutton, setLoadingSkeletonButton] = useState(false);

  const [products, setProducts] = useState([]);

  const [filteredProducts, setFilteredProducts] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');

  const [errorConnection, setErrorConnection] = useState(false);

  const [loadingskeletonbuttonmodal, setLoadingSkeletonButtonModal] = useState(false);

  const [showModal, setShowModal] = useState(false);

  const [showModalEntry, setShowModalEntry] = useState(false);

  const [dataproduct, setDataProduct] = useState([]);

  const [loadingsubmitbutton, setLoadingSubmitButton] = useState(false);

  const [errors,setErrors] = useState({});

  const formRef = useRef();

  const inputquantity = useRef([]);

  const [providers, setProviders] = useState([]);

  const addInputsQuantity = el => {
    if (el && !inputquantity.current.includes(el)) {
      inputquantity.current.push(el)
    }
  }

  const inputentry = useRef([]);

  const addInputsEntry = el => {
    if (el && !inputentry.current.includes(el)) {
      inputentry.current.push(el)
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

  const handleModalCloseEntry = () => {
    setShowModalEntry(false);
    inputentry.current = [];
  };

  const handleModalOpenEntry = async (shopproduct) => {
    setShowModalEntry(true);
    setErrors({});
    inputentry.current = [];
  }

  useEffect(() => {
    inputquantity.current = [];
    inputentry.current = [];
    getProducts() && getProviders();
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

  const getProviders = async () => {
    setLoadingSkeletonButton(true);
    axiosClient.get('/providers').then( ({data})=> {
      setProviders(data.data);
    }).catch(err => {
      setLoadingSkeletonButton(false);
    });
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage] = useState(200);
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

  const [showNameField, setShowNameField] = useState(false);

  const handleSelectChangeName = (e) => {
    setShowNameField(e.target.value === 'AUTRE');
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
    handleModalClose();
  };  

  const handleAddEntry = async (e) => {
      e.preventDefault();
      const errors = {};
      if (inputentry.current[0].value.trim() === '' || inputentry.current[0].value.trim() === '0') {
        errors.customer = 'Informations du fournisseur requises';
      }else if (inputentry.current[0].value.trim() === 'AUTRE') {
        if (inputentry.current[1].value.trim() === '' || inputentry.current[1].value.trim() === '0') {
          errors.namecustomer = 'Informations du fournisseur requises';
        }
      }
      if (inputentry.current[5].value.trim() === '') {
          errors.invoice_number = 'Champ Requis';
      }
      if (Object.keys(errors).length === 0) {
          setLoadingSubmitButton(true);
          let providerId = '';
          if (inputentry.current[0].value.trim() === 'FOURNISSEUR DIVERS') {
            providerId = 'Fournisseur divers';
          }else if (inputentry.current[0].value.trim() === 'AUTRE'){
            const dataprovider = { name : inputentry.current[1].value.trim(), email : inputentry.current[2].value.trim(), phone : inputentry.current[3].value.trim(), location : inputentry.current[4].value.trim() }
            await axiosClient.post('/provider/add',dataprovider).then(({data})  => {
              providerId = inputentry.current[1].value.trim();
            }).catch(err => {
              const response = err.response;
              if (response && response.status === 422) {
                errors.connection = "Ce Fournisseur existe deja dans votre liste";                
              }else{
                errors.connection = "Verifier votre Connexion Internet";
              }
              setErrors(errors);
              setLoadingSubmitButton(false);
              return;
            });
          }else{
            providerId = inputentry.current[0].value.trim();
          }

          setErrors(errors);

          let data = {user_id : currentUser.id , provider_id : providerId , invoice_number : inputentry.current[5].value.trim() , date_entry : ''};
          await axiosClient.post('/entry/add',data).then(async ({data})  => {
            let entryId = data.id;
            cartItems.forEach(async (cartItem) => {
              const datasale = { entry_id : entryId, product_id : cartItem.product.product_name , entry_purchase_price : cartItem.price, quantity : parseInt(cartItem.quantity) }
              axiosClient.post(`/entryproduct/add`,datasale).then(({data}) => {

              }).catch(err => {
                errors.connection = "Relancer l'operation car un produit n'a pas du bien s'inserer dans la Entrée ceci du à un problème de Reseau";
                setErrors(errors);
                return;
              });
            });
            clearCart();
            handleModalCloseEntry();
            Swal.fire({position: 'Center',icon: 'success',title: 'Success',text: 'Entrée en Stock initiée avec succès.',showConfirmButton: true,confirmButtonColor: '#094b88'});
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

  return (
    <SimpleLayout title="Nouvelle entrée de stock" onSearch={handleSearch}>
      <div class="content-wrapper mt-10">
          <Header title={'Nouvelle Entrée'} />
          <CustomModal isOpen={showModal} onClose={handleModalClose} title="Compléter ces Informations">
          {loadingskeletonbuttonmodal ? <p className="text-center"><span className="loader"></span></p> :
              <>
              <ListileUser label='Produit' content={dataproduct.product_name+' - '+dataproduct.product_reference} />
              <form action="" ref={formRef}>           
                  <div className='row'>
                      <div class="col-75">
                          <label for="fname">Prix *</label>
                          <input type="number" ref={addInputsQuantity} defaultValue={dataproduct.product_purchase_price}/>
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
          <CustomModal isOpen={showModalEntry} onClose={handleModalCloseEntry} title="Finaliser L'Entrée En Stock ">
              <>
              <form action="" ref={formRef}>
                  {errors.connection ? 
                  <Alert className={'alert-warning'} type="Warning" message={ errors.connection  } />
                  : null}                           
                  <div className='row' style={{ overflowY : "scroll", scrollBehavior: "inherit", height:"25vh" }}>
                      <div class="col-75">
                          <label for="fname">Infos Fournisseur *</label>
                          <select id="select-team-form" ref={addInputsEntry} onChange={handleSelectChangeName} >
                            {/* <option value={'FOURNISSEUR DIVERS'}>FOURNISSEUR DIVERS </option> */}
                            <option value={''}> </option>
                            <option value={'AUTRE'}>Creer Nouveau </option>                            
                            {providers && providers.map((provider) => (
                              <option value={provider.provider_name}>{provider.provider_name}</option>
                            ))}                            
                          </select>
                          {errors.customer && <span className="text-danger">{errors.customer}</span>}<br /><br />
                      </div>  
                      <div className="col-75" style={{ display: showNameField ? 'block' : 'none' }}>
                        <label htmlFor="fname">Noms *</label>
                        <input type="text" ref={addInputsEntry} />
                        {errors.name && <span className="text-danger">{errors.name}</span>}<br /><br />
                      </div>
                      <div className="col-75" style={{ display: showNameField ? 'block' : 'none' }}>
                        <label htmlFor="fname">Email </label>
                        <input type="text" ref={addInputsEntry} /><br /><br />
                      </div>      
                      <div className="col-75" style={{ display: showNameField ? 'block' : 'none' }}>
                        <label htmlFor="fname">Tel </label>
                        <input type="text" ref={addInputsEntry} /><br /><br />
                      </div>       
                      <div className="col-75" style={{ display: showNameField ? 'block' : 'none' }}>
                        <label htmlFor="fname">Localisation </label>
                        <input type="text" ref={addInputsEntry} />
                      </div>                                                                               
                      <div class="col-75">
                          <label for="fname">N<sup>o</sup> Facture *</label>
                          <input type="text" ref={addInputsEntry}/>
                          {errors.invoice_number && <span className="text-danger">{errors.invoice_number}</span>}
                          <br /><br />
                      </div>                                                                                       
                      <div class="col-75 link-login"> 
                        <button type="button" class="login" onClick={loadingsubmitbutton ? null : handleAddEntry}>
                          {loadingsubmitbutton ? <div className="spinner"></div>  : 'Terminer'}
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
                                                    <td> {product.product_purchase_price} XAF </td>                                   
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
                                                  <button type="button" class="login" onClick={() => handleModalOpenEntry('')}>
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
  );
}
