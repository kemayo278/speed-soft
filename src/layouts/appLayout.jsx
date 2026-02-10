import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '@context/AuthContext';
import { getUserProfileFromLocalStorage, resetUserProfileInLocalStorage } from '@local/User.js';
import { getDelayFromLocalStorage, resetDelayInLocalStorage } from '@local/Delay.js';
import Swal from 'sweetalert2';
import NavigationModules from '@components/NavigationModules';
import '@assets/css/modal-styles.css';

const AppLayout = ({ children }) => {
    const navigate = useNavigate();
    const { currentUser, dispatch } = useContext(AuthContext);
    const currentDelay = getDelayFromLocalStorage();
    const localUserProfile = getUserProfileFromLocalStorage();
    const [showNewYearModal, setShowNewYearModal] = useState(false);

    // Vérifier si on doit afficher le modal de bonne année
    useEffect(() => {
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth(); // 0 = janvier
        const currentYear = currentDate.getFullYear();
        const modalShownKey = `newYearModal_${currentYear}`;
        
        // Vérifier si on est en janvier et si le modal n'a pas été affiché cette année
        if (currentMonth === 0 && !localStorage.getItem(modalShownKey)) {
            setShowNewYearModal(true);
            localStorage.setItem(modalShownKey, 'true');
        }
    }, []);

    const closeNewYearModal = () => {
        setShowNewYearModal(false);
    };

    // Vérifier l'expiration de l'abonnement
    useEffect(() => {
        if (currentDelay.nbDelay < 0) {
            resetUserProfileInLocalStorage();   
            resetDelayInLocalStorage();
            dispatch({ type: "LOGOUT" });        
            navigate("/");
            Swal.fire({
                position: 'Center',
                icon: 'error',
                title: 'Oops!',
                text: 'Votre forfait est expiré, Veillez Contacter l\'Administrateur',
                showConfirmButton: true,
                confirmButtonColor: '#094b88'
            });        
            return;
        }
    }, [currentDelay, dispatch, navigate]);

    return (
        <>
            {/* Modal de bonne année */}
            {showNewYearModal && (
                <div className="modal-overlay">
                    <div className="new-year-modal">
                        <div className="modal-content">
                            <h2>🎊 Bonne Année 2026! 🎊</h2>
                            <p>L'équipe Speed-Concept vous souhaite une excellente année 2026, pleine de succès et de prospérité!</p>
                            <button onClick={closeNewYearModal} className="close-modal-btn">
                                Merci !
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Afficher la page de navigation des modules */}
            <NavigationModules />
        </>
    );
};

export default AppLayout;