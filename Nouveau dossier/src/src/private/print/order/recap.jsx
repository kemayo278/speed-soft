import React, { useContext, useEffect, useRef, useState } from "react";
import AppLayout from '@layouts/appLayout'
import { ArrowLeft, ArrowLeftRight, Plus, Printer, SquarePen, Trash2 } from 'lucide-react'

export default function PrintRecapOrders({institution , product_recap, total_amount, order_references, user_names, order_titled, order_date ,onBack}) {

    const [isVisible, setIsVisible] = useState(true);

    const handlePrint = () => {
        window.print();
    };

    const sales = product_recap;

  return (
    <div class="container-fluid">
        {isVisible && (
            <div className='row print-hidden' style={{ justifyContent: "center", textAlign: "center" }}>
                <div className="col-50">
                    <div className="col-75 link-login">
                        <button type="button" className="login-light" onClick={onBack}>
                            Retour à la Page Précédente <ArrowLeft color={'black'} />
                        </button>
                    </div>
                </div>
                <div className="col-50">
                    <div className="col-75 link-login">
                        <button type="button" className="login-light" onClick={handlePrint}>
                            Imprimer <Printer color={'black'} />
                        </button>
                    </div>
                </div>
            </div>
        )}
        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
            <p style={{ fontSize:"2.4rem",fontWeight:"bold" }}>
                Facture Recap
            </p><br /> 
        </div><br /> 
        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>        
            <p style={{ fontSize:"3rem",fontWeight:"bold" }}>
                {institution.Institution_name}
            </p><br /> 
        </div>        
        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
            <p>
                <span style={{ fontSize:"1.8rem" }}> {institution.Institution_state}  </span><br/>
                <span style={{ fontSize:"1.8rem" }}> {institution.Institution_matriculation}  </span><br/>
                <span style={{ fontSize:"1.8rem" }}> {institution.Institution_num_declaration}  </span><br/>
                <span style={{ fontSize:"1.8rem" }}> {institution.Institution_number_register}  </span><br/>
            </p>           
        </div> <br />      
        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
            <p>
                <span style={{ fontSize:"1.8rem" }}> LE.................{order_date}  </span><br/>  
                <span style={{ fontSize:"1.8rem" }}> REFERENCE...........{order_references} </span><br/>
                <span style={{ fontSize:"1.8rem" }}> INTITULE...........{order_titled} </span><br/>
                <span style={{ fontSize:"1.8rem" }}> CAISSE.............{user_names} </span><br/>
            </p>           
        </div> 
        <br />
        <div className='row' style={{ justifyContent:"center", textAlign:"center",width:"100%",marginLeft:"auto",marginRight:"auto"}}>
            <table id="customers">
                <thead>
                    <tr> 
                        <th style={{ fontSize:"2rem" }}>Designation</th>
                        <th style={{ fontSize:"2rem" }}>Qte</th>
                        <th style={{ fontSize:"2rem" }}>P.U</th>
                        <th style={{ fontSize:"2rem" }}>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {sales && sales.map((sale,index) => {                               
                        return ( 
                            <tr> 
                                <td style={{ fontSize:"1.8rem" }}>{sale.product_details.product_name}</td>
                                <td style={{ fontSize:"1.8rem" }}>{sale.quantity}</td>
                                <td style={{ fontSize:"1.8rem" }}>{sale.product_details.product_sale_price} XAF</td>
                                <td style={{ fontSize:"1.8rem" }}>{sale.product_details.product_sale_price*sale.quantity} XAF</td>
                            </tr>
                        );
                    })}                     
                </tbody>
            </table>
        </div><br /><br />
        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
            <p>
                <span style={{ fontSize:"1.8rem" }}> TOTAL A PAYER.......... {total_amount} XAF  </span><br/>
            </p>           
        </div> <br />    
        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
            <p>
                <span style={{ fontSize:"1.8rem" }}> Mode : CASH.  </span>
            </p>                            
        </div> <br />  
        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>   
            <p>
                <span style={{ fontSize:"1.8rem" }}> Merci et à Bientot.  </span>
            </p>                   
        </div> <br /> 
        <div className='row' style={{ justifyContent:"right", textAlign:"right",width:"97%"}}>   
            <p>
                <span style={{ fontSize:"1rem",fontStyle:"italic" }}> MyLounge : Your Business Partner  </span>
            </p>                   
        </div>                                               
    </div>
  )
}
