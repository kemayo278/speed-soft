import React, { useEffect, useRef, useState } from "react";
import SimpleLayout from "@layouts/SimpleLayout";
import { Flag, SquarePen, Trash2, Upload } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "@components/header";
// import uploadFile from "@services/uploadFile";
import { uploadFile } from "@services/uploadFile";
import skeleton from '@assets/imgs/skeletonImg.png'
import Alert from '@components/Alert';
import axiosClient from '@/axios-client';
import Swal from "sweetalert2";
import ConnectionError from '@components/errorConnection'
import { axiosClientAppart } from "../../axios-client";


export default function AddUpdateProduct() {

  const [loadingsubmitbutton, setLoadingSubmitButton] = useState(false);

  const [loadinginput, setLoadingInput] = useState(false);

  const [errorConnection, setErrorConnection] = useState(false);
  
  const formRef = useRef();
  
  const [dataproduct,setDataProduct] = useState({});

  const [errors,setErrors] = useState({});

  const [success,setSucces] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);

  const [categories, setCategories] = useState([]);

  const {productId} = useParams();

  const inputproducts = useRef([]);

  const addInputsProduct = el => {
    if (el && !inputproducts.current.includes(el)) {
        inputproducts.current.push(el)
    }
  }

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      setFileUrl(URL.createObjectURL(file));
    } else {
      Swal.fire({position: 'Center',icon: 'warning',title: 'Oops!',text: 'Veuillez sélectionner un fichier image valide.',showConfirmButton: true});
    }
  };

  const handleImageRemove = () => {
    setSelectedImage(null);
    const inputElement = document.getElementById('uploadImage');
    if (inputElement) {
      inputElement.value = '';
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  const getCategories = async () => {
    try {
      axiosClient.get('/categories').then( ({data})=> {
        setCategories(data.data);
      }); 
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    productId && getProductById();
  }, [productId]);
  
  const getProductById = async () => {
    setLoadingInput(true);
    axiosClient.get(`/products/${productId}`).then(({data}) => {
      let list = data.data;
      setDataProduct(list);
      setErrorConnection(false);
    }).catch(err => {
        const response = err.response;
        if (response && response.status === 404) {
          window.history.back();
        }else{
          setErrorConnection(true);
        }
    });
    setLoadingInput(false);
  };

  const validate = () => {
    let errors = {};
    if (inputproducts.current[1].value.trim() === '') {
      errors.name = 'Le nom est requis';
    }  
    if (inputproducts.current[2].value.trim() === '') {
      errors.category = 'La catégorie est requise';
    }    
    if (!productId) {
      if (inputproducts.current[3].value.trim() === '') {
        errors.quantity = 'La quantité est requise';
      }
    }   
    if (inputproducts.current[4].value.trim() === '') {
      errors.quantity_s = 'La quantité seuil est requise';
    } 
    if (inputproducts.current[5].value.trim() === '') {
      errors.purchase_price = 'Le prix d\'achat est requis';
    }      
    if (inputproducts.current[6].value.trim() === '') {
      errors.price = 'Le prix de vente est requis';
    }  
    if (inputproducts.current[7].value.trim() === '') {
      errors.source = 'La source est requise';
    }
    return errors;                
  }
  
  const handleAddUpdateProduct = async(e) => {
    e.preventDefault();
    let errors = validate();
    if(Object.keys(errors).length) return setErrors(errors);
    setLoadingSubmitButton(true);
    if (!productId) {
      const formData = new FormData();
      if (selectedImage) {
        const result = await uploadFile(selectedImage, "product");
        formData.append('picture', result.name); 
      }
      formData.append('reference', inputproducts.current[0].value.trim());
      formData.append('name', inputproducts.current[1].value.trim());
      formData.append('category_id', inputproducts.current[2].value.trim());
      formData.append('quantity', parseInt(inputproducts.current[3].value.trim()));
      formData.append('quantity_alert', parseFloat(inputproducts.current[4].value.trim()));
      formData.append('purchase_price', parseFloat(inputproducts.current[5].value.trim()));
      formData.append('sale_price', parseFloat(inputproducts.current[6].value.trim()));
      formData.append('source', inputproducts.current[7].value.trim());
      // Appart
      // try {
      //   await axiosClientAppart.post('/product', formData);
      // } catch (err) {
      //   // Optionally handle/log the error, but continue
      // }
      await axiosClient.post('/product',formData).then(({data})  => {
        setSucces("Produit ajouté avec succès !");
        setTimeout(() => { setSucces('');}, 5000);
        setErrors(errors);
        setLoadingSubmitButton(false);
        formRef.current.reset();
      }).catch(err => {
        const response = err.response;
        if (response && response.status === 422) {
          if (response.data.errors.name) {
            errors.name = response.data.errors.name;
          }
          if (response.data.errors.category_id) {
            errors.category = response.data.errors.category_id;
          }   
        }else{
          errors.connection = "Verifier votre Connexion au Réseau, Puis Réessayer";
        }
        setErrors(errors);   
        setLoadingSubmitButton(false);          
      })   
    } else {
        const formData = new FormData();
        formData.append('_method', 'PUT');
        if (selectedImage) {
          const result = await uploadFile(selectedImage, "product");
          formData.append('picture', result.name); 
        }

        formData.append('reference', inputproducts.current[0].value.trim());
        formData.append('name', inputproducts.current[1].value.trim());
        formData.append('category_id', inputproducts.current[2].value.trim());  
        formData.append('quantity', parseInt(inputproducts.current[3].value.trim()));
        formData.append('quantity_alert', parseFloat(inputproducts.current[4].value.trim()));
        formData.append('purchase_price', parseFloat(inputproducts.current[5].value.trim()));
        formData.append('sale_price', parseFloat(inputproducts.current[6].value.trim())); 
        formData.append('source', inputproducts.current[7].value.trim());  
        // Appart
        // try {
        //   await axiosClientAppart.post(`/product/${productId}`,formData);
        // } catch (err) {
        //   // Optionally handle/log the error, but continue
        // }
        await axiosClient.post(`/product/${productId}`,formData).then(({data})  => {
          setSucces("Produit modifié avec succès !");
          setTimeout(() => { setSucces('');}, 5000);
          setErrors(errors);
        }).catch(err => {
            const response = err.response;
            if (response && response.status === 422) {
              if (response.data.errors.category_id) {
                errors.category = response.data.errors.category_id;
              }
            }else{
              errors.connection = "Verifier votre Connexion au Réseau, Puis Réessayer";
            }
            setErrors(errors);   
            setLoadingSubmitButton(false);  
        })       
    }

    setLoadingSubmitButton(false);
  }

  return (
    <SimpleLayout title="Gestion des produits">
      <div class="content-wrapper mt-10">
      <Header title={ productId ? "Modifier ce produit" : "Ajouter un produit"} />
        {errorConnection ?  <ConnectionError onRetry={getProductById} /> :
        <div class="row">
          <div class="col-75">
            <form ref={formRef}>
              <div class="container-form">
                {success ? 
                  <Alert className={'alert-success'} type="Success" message={ success  } />
                : null}    
                {errors.connection ? 
                  <Alert className={'alert-warning'} type="Warning" message={ errors.connection  } />
                : null}                 
                <div class="row">
                  <div class="col-75">
                    <label for="fname">Reference</label>
                    <input type="text" disabled={loadinginput ? 'disabled' : ''} ref={addInputsProduct} defaultValue={dataproduct ? dataproduct.product_reference : "" } />
                    {errors.reference && <span className="text-red-500">{errors.reference}</span>}
                    <br /><br />
                  </div>
                  <div class="col-75">
                    <label for="fname">Nom *</label>
                    <input type="text" disabled={loadinginput ? 'disabled' : ''} ref={addInputsProduct} defaultValue={dataproduct ? dataproduct.product_name : "" } />
                    {errors.name && <span className="text-red-500">{errors.name}</span>}
                    <br /><br />
                  </div>
                  <div class="col-75">
                    <label for="fname">Catégorie *</label>
                    <select id="select-team-form" disabled={loadinginput ? 'disabled' : ''} ref={addInputsProduct} >
                      <option value={''}></option>
                      {categories && categories.map((category) => (
                        <option selected={dataproduct.category_id == category.category_id ? 'selected' : ''} value={category.category_name}>{category.category_name}</option>
                      ))}
                    </select>
                    {errors.category && <span className="text-danger">{errors.category}</span>}
                    <br /><br />
                  </div>
                  <div class="col-75">
                    <label for="fname">Quantité *</label>
                    <input type="number" disabled={loadinginput ? 'disabled' : ''} ref={addInputsProduct} defaultValue={dataproduct ? dataproduct.product_quantity : 0 } />
                    {errors.quantity && <span className="text-red-500">{errors.quantity}</span>}
                    <br /><br />
                  </div>                
                  <div class="col-75">
                    <label for="fname">Quantité Seuil *</label>
                    <input type="number" step="0.01" min="0" disabled={loadinginput ? 'disabled' : ''} ref={addInputsProduct} defaultValue={dataproduct ? dataproduct.product_quantity_alert : 0 } />
                    {errors.quantity_s && <span className="text-red-500">{errors.quantity_s}</span>}
                    <br /><br />
                  </div>   
                  <div class="col-75">
                    <label for="fname">Prix d'Achat *</label>
                    <input type="number" step="0.01" min="0" disabled={loadinginput ? 'disabled' : ''} ref={addInputsProduct} defaultValue={dataproduct ? dataproduct.product_purchase_price : 0 } />
                    {errors.purchase_price && <span className="text-red-500">{errors.purchase_price}</span>}
                    <br /><br />
                  </div>     
                  <div class="col-75">
                    <label for="fname">Prix de Vente *</label>
                    <input type="number" step="0.01" min="0" disabled={loadinginput ? 'disabled' : ''} ref={addInputsProduct} defaultValue={dataproduct ? dataproduct.product_sale_price : 0 } />
                    {errors.price && <span className="text-red-500">{errors.price}</span>}
                    <br /><br />
                  </div>    
                  <div class="col-75" style={{ display:"none" }}>
                    <label for="fname">Source *</label>
                    <select id="select-team-form" disabled={loadinginput ? 'disabled' : ''} ref={addInputsProduct} >
                      <option value={'kitchen'}>Cuisine</option>
                      <option value={'bar'}>Bar</option>
                    </select>
                    {errors.source && <span className="text-danger">{errors.source}</span>}
                    <br /><br />
                  </div>                                                                           
                  <div class="col-75 link-login">
                    <button type="button" class="login" onClick={loadingsubmitbutton ? null : handleAddUpdateProduct}>
                      {loadingsubmitbutton ? <div className="spinner"></div> : 'Valider'}
                    </button>
                  </div>                
                </div>
              </div>
            </form>
          </div>
          <div class="col-25">
            <div class="container">
                <div class="row">
                  {selectedImage ? (
                    <img src={URL.createObjectURL(selectedImage)} className="img-thumbnail" alt="Forest" style={{ width:"100%",objectFit:"cover", height:"180px" }}/>
                  ) : (
                    <img src={dataproduct.img == "" || dataproduct.img == null ? skeleton : dataproduct.img  } className="img-thumbnail" alt="Forest" style={{ width:"100%",objectFit:"cover", height:"180px" }}/>
                  )}
                </div><br />
                <div class="row">
                  <div className="col-50">
                    <label htmlFor="uploadImage" className="btn-btn-primary" title="Upload new profile image">
                      <Upload className="text-white" />
                      <input type="file" id="uploadImage" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                    </label>
                  </div>   
                  <div className="col-50">
                    {selectedImage && (
                      <label htmlFor="uploadImage" onClick={handleImageRemove} className="btn-btn-danger" title="supprimer">
                        <Trash2 className="text-white" />
                      </label>
                    )}
                  </div>                                                                                     
                </div>                              
            </div>
          </div>          
        </div> }
      </div>
    </SimpleLayout>
  );
}
