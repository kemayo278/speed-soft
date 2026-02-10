import React, { useState, useEffect } from 'react';
import '@assets/css/customModal.css';

const CustomModal = ({ isOpen, onClose, title, children, nb }) => {
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false); // Réinitialiser l'état de fermeture après animation
    }, 300); // Durée de l'animation définie dans le CSS (0.3s)
  };

  if (!isOpen && !isClosing) return null;

  return (
    <>
      <div className={`custom-modal-overlay ${isClosing ? 'hide' : ''}`} onClick={handleClose}></div>
      <div className={`custom-modal ${isClosing ? 'hide' : ''}`}>
        <div className="custom-modal-header">
          <h3>{title} {nb >= 1 ? <span class="text-primary"> ( {nb} ) </span> : null } </h3>
          <button onClick={handleClose} className="custom-modal-close">
            &times;
          </button>
        </div>
        <div className="custom-modal-body">
          {children}
        </div>
        <div className="custom-modal-footer" style={{ float:"right" }}>
          <div class="link-login" style={{ width:"100px" }}>
            <button style={{borderRadius: "3px",padding: "4px",boxShadow: "1px 3px 3px grey"}} onClick={handleClose} type="button" class="login-light btn-close">
                Fermer
            </button>
           </div>          
        </div>
      </div>
    </>
  );
};

export default CustomModal;
