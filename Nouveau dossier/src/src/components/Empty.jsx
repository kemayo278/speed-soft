import React from 'react';
import Empty from '@assets/imgs/empty.jpg'

const EmptyFetch = ({ onRetry, title }) => {
  return (
    <div style={{ width: "100%", alignItems: "center" }}>
      <p style={{ textAlign: "center", alignItems: "center" }}>
        <img src={Empty} alt="Empty" style={{ height: "350px" }} />
      </p><br />
      <p style={{ fontSize: "24px", textAlign: "center", alignItems: "center" }}>
        {title}
      </p>
      <div className="col-75 link-login" style={{ alignItems:"center" }}><br />
        <button type="button" style={{ paddingLeft:"190px",paddingRight:"190px" }} className="login" onClick={(e) => { e.preventDefault(); onRetry(); }}>
          Actualiser
        </button>
      </div><br /><br />
    </div>
  );
};

export default EmptyFetch;