import React, { useContext, useEffect, useRef, useState } from "react";
import AppLayout from '@layouts/appLayout'
import { ArrowLeft, ArrowLeftRight, Plus, Printer, SquarePen, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PrintEntry({entry , onBack}) {

    const handlePrint = () => {
        window.print();
    };

    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const day = currentDate.getDate();
  
    const formattedDate = `${year}-${month < 10 ? '0' : ''}${month}-${day < 10 ? '0' : ''}${day}`;

  return (
    <div class="container-fluid">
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
        <div className='row' style={{ width:"99.9%",float:"right"}}>
            <h2 className="text-primary" style={{ float:"right",fontSize:"20px" }}> {'Fournisseur'} : {entry.provider.provider_name} </h2> <br />
        </div>
        <div className='row' style={{ width:"99.9%",float:"right"}}>
            <p>
                <h2 className="text-primary" style={{ float:"right",fontSize:"20px"  }}> N<sup>o</sup> : {entry.invoice_number} </h2>
            </p>
        </div>  <br />      
        <div className='row' style={{ justifyContent:"center", textAlign:"center", width:"99.9%", marginLeft:"auto", marginRight:"auto"}}>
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
                        {entry.entryproducts && entry.entryproducts.length > 0 ? (
                            entry.entryproducts.map((entryproduct, index) => (
                                <tr key={index}>
                                    <td style={{ fontSize: "1.8rem" }}>{entryproduct.product.product_name}</td>
                                    <td style={{ fontSize: "1.8rem" }}>{entryproduct.entry_product_quantity}</td>
                                    <td style={{ fontSize: "1.8rem" }}>{entryproduct.entry_purchase_price} XAF</td>
                                    <td style={{ fontSize: "1.8rem" }}>{entryproduct.entry_purchase_price * entryproduct.entry_product_quantity} XAF</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                
                            </tr>
                        )}
                    </tbody>
            </table>
        </div>                                      
    </div>
  )
}
