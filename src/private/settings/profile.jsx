import React, { useContext, useEffect, useRef, useState } from "react";
import AppLayout from "@layouts/appLayout";
import Header from "@components/header";
import user from '@assets/imgs/user-profile.png'
import axiosClient from '@/axios-client';
import Swal from "sweetalert2";
import Alert from '@components/Alert';
import { AuthContext } from '@context/AuthContext';
import { saveUserProfileToLocalStorage,getUserProfileFromLocalStorage } from '@local/User.js';
import { Trash2, Upload } from "lucide-react";
import SimpleLayout from "../../layouts/SimpleLayout";

export default function Profile() {

  const { currentUser, token } = useContext(AuthContext);

  const localuserProfile = getUserProfileFromLocalStorage();

  const [errors,setErrors] = useState({});

  const [selectedImage, setSelectedImage] = useState(null);

  const [responsable, setResponsable] = useState(null);

  const [progressfileimg,setProgressFileImg] = useState(null);

  const [fileurl,setFileUrl] = useState(null);

  const inputusers = useRef([]);

  const [loadingsubmituser, setLoadingSubmitUser] = useState(false);

  const formRef = useRef();

  const addInputsUser = el => {
    if (el && !inputusers.current.includes(el)) {
      inputusers.current.push(el)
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
    setProgressFileImg(null);
    const inputElement = document.getElementById('uploadImage');
    if (inputElement) {
      inputElement.value = '';
    }
  };

  const updateUser = async(event) => {
    event.preventDefault();
    const errors = {};

    if (inputusers.current[0].value.trim() === '') {
      errors.first_name = 'Le nom est requis';
    }  

    if (inputusers.current[1].value.trim() === '') {
      errors.second_name = 'Le prenom est requis';
    }

    if (inputusers.current[2].value.trim() === '') {
      errors.email = 'Adresse E-mail est requise';
    }    

    if (inputusers.current[3].value.trim() === '') {
      errors.pseudo = 'Le Pseudo est requis';
    } 

    if (inputusers.current[4].value.trim() === '') {
      errors.cni_number = 'Le Numero de Cni est requis';
    }     

    if (Object.keys(errors).length === 0) {
      if (!fileurl) {
        setLoadingSubmitUser(true);
        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('first_name', inputusers.current[0].value.trim());
        formData.append('second_name', inputusers.current[1].value.trim());
        formData.append('email', inputusers.current[2].value.trim());
        formData.append('pseudo', inputusers.current[3].value.trim());
        formData.append('cni_number', inputusers.current[4].value.trim());
        formData.append('phone', inputusers.current[5].value.trim());
        await axiosClient.post(`/user/edit/${currentUser.id}`,formData).then(({data})  => {
          saveUserProfileToLocalStorage(data.user);
          setLoadingSubmitUser(false);
          setProgressFileImg(null);
          Swal.fire({position: 'Center',icon: 'success',title: 'Good!',text: 'Informations modifiées avec succès',showConfirmButton: true,confirmButtonColor: '#10518E'});
          setErrors(errors);
        }).catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
            Swal.fire({position: 'top-right',icon: 'error',title: 'Oops!',text: 'Verifier les champs',showConfirmButton: true,confirmButtonColor: '#10518E',})
          }else if (response && response.status === 404) {
            Swal.fire({position: 'top-right',icon: 'error',title: 'Oops!',text: 'Cet Utilisateur n\'existe pas !',showConfirmButton: true,confirmButtonColor: '#10518E',})
          }else{
            errors.connection = "Une erreur s'est produite, Verifier votre connexion au Réseau Svp";
          }
        })
        setErrors(errors);
        setLoadingSubmitUser(false);
      } else {
        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('img', selectedImage);
        formData.append('first_name', inputusers.current[0].value.trim());
        formData.append('second_name', inputusers.current[1].value.trim());
        formData.append('email', inputusers.current[2].value.trim());
        formData.append('pseudo', inputusers.current[3].value.trim());
        formData.append('cni_number', inputusers.current[4].value.trim());
        formData.append('phone', inputusers.current[5].value.trim());
        await axiosClient.post(`/user/edit/${currentUser.id}`,formData,{headers: {'Content-Type': 'multipart/form-data',},}).then(({data})  => {
          saveUserProfileToLocalStorage(data.user);
          setLoadingSubmitUser(false);
          setProgressFileImg(null);
          Swal.fire({position: 'Center',icon: 'success',title: 'Good!',text: 'Informations modifiées avec succès',showConfirmButton: true,confirmButtonColor: '#10518E'});
          setErrors(errors);
        }).catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
            Swal.fire({position: 'top-right',icon: 'error',title: 'Oops!',text: 'Verifier les champs',showConfirmButton: true,confirmButtonColor: '#10518E',})
          }else if (response && response.status === 404) {
            Swal.fire({position: 'top-right',icon: 'error',title: 'Oops!',text: 'Cet Utilisateur n\'existe pas !',showConfirmButton: true,confirmButtonColor: '#10518E',})
          }else{
            errors.connection = "Une erreur s'est produite, Verifier votre connexion internet Svp";
          }
        })
        setLoadingSubmitUser(false);
        setErrors(errors);
      }
    } else{
      setErrors(errors);
      setLoadingSubmitUser(false);
    }   
  }


  return (
    <SimpleLayout title="Mon profil">
      <div class="content-wrapper mt-10">
        <Header title={'Mon Profil'} />
        <div class="row">
        <div class="col-25">
            <div class="container">
                <div class="row">
                  {selectedImage ? (
                    <img src={URL.createObjectURL(selectedImage)} className="img-thumbnail" alt="Forest" style={{ width:"100%",objectFit:"cover", height:"180px" }}/>
                  ) : (
                    <img src={localuserProfile.profileImg == '' || localuserProfile.profileImg == 'null'  ? user : localuserProfile.profileImg} className="img-thumbnail" alt="Forest" style={{ width:"100%",objectFit:"cover", height:"180px" }}/>
                  )}
                </div><br />
                <div class="row">
                  <div className="col-50">
                    <label htmlFor="uploadImage" className="btn-btn-primary" title="Upload new profile image">
                      {/* <i className="fa fa-upload" style={{ color : "white" }}></i> */}
                      <Upload className="text-white" />
                      <input type="file" id="uploadImage" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                    </label>
                  </div>   
                  <div className="col-50">
                    {selectedImage && (
                      <label htmlFor="uploadImage" onClick={handleImageRemove} className="btn-btn-danger" title="supprimer">
                        {/* <i className="fa fa-trash" style={{ color : "white" }}></i> */}
                        <Trash2 className="text-white" />
                      </label>
                    )}
                  </div>                                                                                     
                </div>                              
            </div>
          </div>          
          <div class="col-75">
            <form ref={formRef}>
              <div class="container-form">
                {errors.connection ? 
                  <Alert className={'alert-warning'} type="Warning" message={ errors.connection  } />
                : null}                
                <div class="row">
                  <div class="col-75">
                    <label for="fname">Nom</label>
                    <input type="text" ref={addInputsUser} defaultValue={localuserProfile.profileFirstName} />
                    {errors.first_name && <span className="text-red-500">{errors.first_name}</span>} <br /><br />
                  </div>
                  <div class="col-75">
                    <label for="fname">Prénom</label>
                    <input type="text" ref={addInputsUser} defaultValue={localuserProfile.profileSecondName} />
                    {errors.second_name && <span className="text-red-500">{errors.second_name}</span>} <br /><br />
                  </div>                  
                  <div class="col-75">
                    <label for="fname">Adresse E-mail</label>
                    <input type="text" ref={addInputsUser} defaultValue={localuserProfile.profileEmail} />
                    {errors.email && <span className="text-red-500">{errors.email}</span>} <br /><br />
                  </div>      
                  <div class="col-75">
                    <label for="fname">Pseudo</label>
                    <input type="text" ref={addInputsUser} defaultValue={localuserProfile.profilePseudo} />
                    {errors.pseudo && <span className="text-red-500">{errors.pseudo}</span>} <br /><br />
                  </div> 
                  <div class="col-75">
                    <label for="fname">Numero Cni</label>
                    <input type="text" ref={addInputsUser} defaultValue={localuserProfile.profileCniNumber} />  
                    {errors.cni_number && <span className="text-red-500">{errors.cni_number}</span>} <br /><br />
                  </div>     
                  <div class="col-75">
                    <label for="fname">Numéro de Téléphone</label>
                    <input type="text" ref={addInputsUser} defaultValue={localuserProfile.profilePhone} /> 
                    <br /><br />
                  </div>                           
                  <div class="col-75 link-login"><br />
                    <button type="button" disabled={progressfileimg && progressfileimg < 100  ? 'disabled' : ''} class="login" onClick={loadingsubmituser ? null :updateUser}>
                      {loadingsubmituser ? <div className="spinner"></div> : 'Modifier'} 
                    </button>
                  </div>                
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </SimpleLayout>
  );
}
