import React, { useContext, useEffect, useRef, useState } from "react";
import AppLayout from "@layouts/appLayout";
import SimpleLayout from '@layouts/SimpleLayout'
import { Flag, SquarePen, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "@components/header";
import skeleton from '@assets/imgs/skeletonImg.png'
import Alert from '@components/Alert';
import axiosClient from '@/axios-client';
import Swal from "sweetalert2";
import { AuthContext } from '@context/AuthContext';
import ConnectionError from '@components/errorConnection'
import { getCurrentShopFromLocalStorage } from '@local/Shop.js';

export default function AddExpense() {

   const { currentUser, token } = useContext(AuthContext);

   const currentShop = getCurrentShopFromLocalStorage();

  const [loadingsubmitbutton, setLoadingSubmitButton] = useState(false);

  const [loadinginput, setLoadingInput] = useState(false);
  
  const [errorConnection, setErrorConnection] = useState(false);
  
  const formRef = useRef();
  
  const [dataproduct,setDataProduct] = useState({});

  const [errors,setErrors] = useState({});

  const [success,setSucces] = useState("");

  const [users, setUsers] = useState([]);

  const {productId} = useParams();

  const inputexpenses = useRef([]);

  const addInputsExpense = el => {
    if (el && !inputexpenses.current.includes(el)) {
        inputexpenses.current.push(el)
    }
  }

  useEffect(() => {
    getUsers();
  }, []);

  const getUsers = async () => {
    try {
      axiosClient.get('/users').then( ({data})=> {
        setUsers(data.data);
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
    axiosClient.get(`/product/${productId}`).then(({data}) => {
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
    if (inputexpenses.current[0].value.trim() === '') {
        errors.description = 'La description est requise';
    }  
    if (inputexpenses.current[1].value.trim() === '') {
        errors.amount = 'Le montant est requis';
    }   
    if (inputexpenses.current[2].value.trim() === '') {
        errors.category = 'La catégorie est requise';
    }  
    if (inputexpenses.current[3].value.trim() === '') {
        errors.payment_method = 'Le mode de paiement est requis';
    }  
    if (inputexpenses.current[4].value.trim() === '') {
        errors.user = 'Utilisateur requis';
    }                        
    return errors;                
  }
  
  const handleAddExpense = async(e) => {
    e.preventDefault();
    let errors = validate();
    if(Object.keys(errors).length) return setErrors(errors);
    setLoadingSubmitButton(true);
    let data = {
      description: inputexpenses.current[0].value.trim(),
      amount: parseFloat(inputexpenses.current[1].value.trim()),
      category: inputexpenses.current[2].value.trim(),
      payment_method: inputexpenses.current[3].value.trim(),
      user_id: inputexpenses.current[4].value.trim()
    };
    console.log(data);
    await axiosClient.post('/expenses',data).then(({data})  => {
        setSucces("Dépense ajoutée avec succès !!");
        setTimeout(() => { setSucces('');}, 4000);
        setErrors(errors);
        formRef.current.reset();
        setLoadingSubmitButton(false);
    }).catch(err => {
        const response = err.response;
        console.log(response);
        if (response && response.status === 422) {
            if (response.data.errors.user_id) {
                errors.user = response.data.errors.user_id;
            }
            if (response.data.errors.amount) {
                errors.amount = response.data.errors.amount;
            }
            if (response.data.errors.description) {
                errors.description = response.data.errors.description;
            }
            if (response.data.errors.category) {
                errors.category = response.data.errors.category;
            }
            if (response.data.errors.payment_method) {
                errors.payment_method = response.data.errors.payment_method;
            }
        }else{
            errors.connection = "Verifier votre Connexion Internet";
        }
        setErrors(errors);
        setLoadingSubmitButton(false);
    });
    setLoadingSubmitButton(false);
  }

  return (
    <SimpleLayout title="Ajouter une dépense">
      <div class="content-wrapper mt-10">
      <Header title={"Ajouter une Dépense"} />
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
                    <label for="fname">Description *</label>
                    <input type="text" ref={addInputsExpense} placeholder="Description de la dépense" />
                    {errors.description && <span className="text-danger">{errors.description}</span>}
                    <br /><br />
                  </div>                    
                  <div class="col-75">
                    <label for="fname">Montant *</label>
                    <input type="number" ref={addInputsExpense} step="0.01" min="0" placeholder="Montant en FCFA" />
                    {errors.amount && <span className="text-red-500">{errors.amount}</span>}
                    <br /><br />
                  </div>
                  <div class="col-75">
                    <label for="fname">Catégorie *</label>
                    <select id="select-team-form" disabled={loadinginput ? 'disabled' : ''} ref={addInputsExpense} >
                      <option value={''}></option>
                      <option value={'Bureau'}>Bureau</option>
                      <option value={'Transport'}>Transport</option>
                      <option value={'Repas'}>Repas</option>
                      <option value={'Fournitures'}>Fournitures</option>
                      <option value={'Maintenance'}>Maintenance</option>
                      <option value={'Marketing'}>Marketing</option>
                      <option value={'Autres'}>Autres</option>
                    </select>
                    {errors.category && <span className="text-red-500">{errors.category}</span>}
                    <br /><br />
                  </div>
                  <div class="col-75">
                    <label for="fname">Mode de paiement *</label>
                    <select id="select-team-form" ref={addInputsExpense} >
                      <option value={''}></option>
                      <option value={'cash'}>Espèces</option>
                      <option value={'card'}>Carte bancaire</option>
                      <option value={'transfer'}>Virement</option>
                      <option value={'check'}>Chèque</option>
                    </select>
                    {errors.payment_method && <span className="text-danger">{errors.payment_method}</span>}
                    <br /><br />
                  </div>
                  <div class="col-75">
                    <label for="fname">Qui fait la dépense *</label>
                    <select id="select-team-form" ref={addInputsExpense} >
                      <option value={''}></option>
                      {users && users.map((user) => (
                        <option key={user.id} selected={currentUser.id == user.id ? 'selected' : ''} value={user.user_id}>{currentUser.id == user.user_id ? 'Moi-même' : user.user_second_name + ' ' + user.user_first_name}</option>
                      ))}
                    </select>
                    {errors.user && <span className="text-danger">{errors.user}</span>}
                    <br /><br />
                  </div>                                              
                  <div class="col-75 link-login">
                    <button type="button" class="login" onClick={loadingsubmitbutton ? null : handleAddExpense}>
                      {loadingsubmitbutton ? <div className="spinner"></div> : 'Sauvegarder'}
                    </button>
                  </div>                
                </div>
              </div>
            </form>
          </div>
          <div class="col-25">
            <div class="container">
                           
            </div>
          </div>          
        </div> }
      </div>
    </SimpleLayout>
  );
}
