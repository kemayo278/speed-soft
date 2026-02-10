import React from 'react';
import Empty from '@assets/imgs/error-connection.ico'
import { TriangleAlert } from 'lucide-react';

const ConnectionError = ({ onRetry }) => {
  return (
    <div style={{ width: "100%", alignItems: "center" }}>
      <p style={{ textAlign: "center", alignItems: "center" }}>
        {/* <img src={Empty} alt="Empty" style={{ height: "350px" }} /> */}
        <TriangleAlert  size={204} />
      </p><br />
      <p style={{ fontSize: "24px", textAlign: "center", alignItems: "center" }}>
        Ne paniquez pas, Verifier juste la Connexion au Reseau et Cliquez sur le bouton ci dessous
      </p>
      <div className="col-75 link-login"><br />
        <button type="button" className="login" onClick={onRetry}>
          Reessayer
        </button>
      </div><br /><br />
      <p style={{ fontSize: "17px", textAlign: "center", alignItems: "center", color:"red", fontStyle:"italic" }}>
        Si Cela persiste, l'erreur doit etre dur au fournisseur (Mtn,Orange,Camtel), Effectuer cette Operation de maniere manuscrite puis Revenez la mettre à jour
      </p>
    </div>
  );
};

export default ConnectionError;