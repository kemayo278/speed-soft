import React, { useContext, useEffect, useRef, useState } from "react";
import SimpleLayout from '@layouts/SimpleLayout'
import { ArrowLeft, ArrowLeftRight, Plus, Printer, SquarePen, Trash2 } from 'lucide-react'

export default function PrintOrder({order, label ,institution ,onBack}) {

    const [isVisible, setIsVisible] = useState(true);

    const handlePrint = () => {
        window.print();
    };

    const sales = order.falsesales;

    // Séparer les produits par source
    const cuisineProducts = sales ? sales.filter(sale => 
        sale.product.product_source && sale.product.product_source.toLowerCase() === 'cuisine'
    ) : [];
    
    const barProducts = sales ? sales.filter(sale => 
        sale.product.product_source && sale.product.product_source.toLowerCase() === 'bar'
    ) : [];

    // Calculer les totaux séparés
    const cuisineTotal = cuisineProducts.reduce((total, sale) => 
        total + (sale.sell_price * sale.sale_quantity), 0
    );
    
    const barTotal = barProducts.reduce((total, sale) => 
        total + (sale.sell_price * sale.sale_quantity), 0
    );

    let title = '';

    if (order.order_state === 'unpaid and not cleared') {
        title = 'Bon de Commande';
    }
    else if ( order.order_state === 'unpaid and destocked') {
        title = 'Facture';
    }    
    else if ( order.order_state === 'debt') {
        title = 'Facture Dette';
    }      
    else{
        title = 'Facture';
    }

    let footerTitle = '';

    if (order.order_state === 'paid') {
        footerTitle = 'Espèce';
    }else if (order.order_state === 'paid OM') {
        footerTitle = 'OM';
    }else if (order.order_state === 'paid MOMO') {
        footerTitle = 'MOMO';
    }else if (order.order_state === 'paid OFFRE') {
        footerTitle = 'OFFRE';
    }else if (order.order_state === 'paid OM ESPECE') {
        footerTitle = 'OM & ESPECE';
    }else if (order.order_state === 'paid MOMO ESPECE') {
        footerTitle = 'MOMO & ESPECE';
    }else{
        footerTitle = 'INCONNU';
    }

    // Fonction pour rendre une section de bon de commande
    const renderBonCommandeSection = (products, sectionTitle, sectionTotal) => {
        if (products.length === 0) return null;
        
        return (
            <div style={{ pageBreakAfter: 'always', marginBottom: '40px' }}>
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p style={{ fontSize:"3rem",fontWeight:"bold" }}>
                        Bon de Commande 
                        {/* - {sectionTitle} */}
                    </p><br /> 
                </div> <br />
                
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p style={{ fontSize:"1.6rem",fontWeight:"500" }}>
                        INTITULE...........{order.order_titled}
                    </p>                  
                </div> <br />       
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p style={{ fontSize:"1.6rem",fontWeight:"500" }}>
                        REFERENCE...........{order.order_reference}
                    </p>                   
                </div>        
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p style={{ fontSize:"1.6rem",fontWeight:"500" }}>
                        DATE.................{order.order_created_at} 
                    </p>                   
                </div>          
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p style={{ fontSize:"1.6rem",fontWeight:"500" }}>
                        PAR.................{order.user.user_first_name+' '+order.user.user_second_name} 
                    </p>                   
                </div>
                {/* <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p style={{ fontSize:"1.6rem",fontWeight:"500", color:"#10518E" }}>
                        SECTION.............{sectionTitle.toUpperCase()}
                    </p>                   
                </div> */}
                
                <br />
                <div className='row' style={{ justifyContent:"center", textAlign:"center",width:"100%",marginLeft:"auto",marginRight:"auto"}}>
                    <table id="customers">
                        <thead>
                            <tr> 
                                <th style={{ fontSize:"2rem" }}>Dsg</th>
                                <th style={{ fontSize:"2rem" }}>Qte</th>
                                <th style={{ fontSize:"2rem" }}>P.U</th>
                                <th style={{ fontSize:"2rem" }}>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((sale,index) => {                               
                                return ( 
                                    <tr key={index}> 
                                        <td style={{ fontSize:"1.8rem" }}>{sale.product.product_name}</td>
                                        <td style={{ fontSize:"1.8rem" }}>{sale.sale_quantity}</td>
                                        <td style={{ fontSize:"1.8rem" }}>{sale.sell_price} XAF</td>
                                        <td style={{ fontSize:"1.8rem" }}>{sale.sell_price*sale.sale_quantity} XAF</td>
                                    </tr>
                                );
                            })}                     
                        </tbody>
                    </table>
                </div><br /><br />
                
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p>
                        <span style={{ fontSize:"1.8rem" }}> TOTAL {sectionTotal} XAF  </span><br/>
                    </p>           
                </div> <br />
                
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>   
                    <p>
                        <span style={{ fontSize:"1.8rem" }}> Merci et à Bientot.  </span>
                    </p>                   
                </div> <br />
            </div>
        );
    };

    // console.log(order.order_state)

  return (
    <div className="container-fluid">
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

        {label === "bon_commande" ? (
            <>
                {/* Bon de commande pour la Cuisine */}
                {renderBonCommandeSection(cuisineProducts, "Cuisine", cuisineTotal)}
                
                {/* Bon de commande pour le Bar */}
                {renderBonCommandeSection(barProducts, "Bar", barTotal)}
                
                {/* Si il n'y a ni produits cuisine ni bar, afficher le format original */}
                {cuisineProducts.length === 0 && barProducts.length === 0 && (
                    <div>
                        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                            <p style={{ fontSize:"3rem",fontWeight:"bold" }}>
                                Bon de Commande
                            </p><br /> 
                        </div> <br />
                        
                        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                            <p style={{ fontSize:"1.6rem",fontWeight:"500" }}>
                                INTITULE...........{order.order_titled}
                            </p>                  
                        </div> <br />       
                        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                            <p style={{ fontSize:"1.6rem",fontWeight:"500" }}>
                                REFERENCE...........{order.order_reference}
                            </p>                   
                        </div>        
                        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                            <p style={{ fontSize:"1.6rem",fontWeight:"500" }}>
                                DATE.................{order.order_created_at} 
                            </p>                   
                        </div>          
                        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                            <p style={{ fontSize:"1.6rem",fontWeight:"500" }}>
                                PAR.................{order.user.user_first_name+' '+order.user.user_second_name} 
                            </p>                   
                        </div>
                        
                        <br />
                        <div className='row' style={{ justifyContent:"center", textAlign:"center",width:"100%",marginLeft:"auto",marginRight:"auto"}}>
                            <table id="customers">
                                <thead>
                                    <tr> 
                                        <th style={{ fontSize:"2rem" }}>Dsg</th>
                                        <th style={{ fontSize:"2rem" }}>Qte</th>
                                        <th style={{ fontSize:"2rem" }}>P.U</th>
                                        <th style={{ fontSize:"2rem" }}>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sales && sales.map((sale,index) => {                               
                                        return ( 
                                            <tr key={index}> 
                                                <td style={{ fontSize:"1.8rem" }}>{sale.product.product_name}</td>
                                                <td style={{ fontSize:"1.8rem" }}>{sale.sale_quantity}</td>
                                                <td style={{ fontSize:"1.8rem" }}>{sale.sell_price} XAF</td>
                                                <td style={{ fontSize:"1.8rem" }}>{sale.sell_price*sale.sale_quantity} XAF</td>
                                            </tr>
                                        );
                                    })}                     
                                </tbody>
                            </table>
                        </div><br /><br />
                        
                        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                            <p>
                                <span style={{ fontSize:"1.8rem" }}> TOTAL A PAYER.......... {order.order_price} XAF  </span><br/>
                            </p>           
                        </div> <br />
                        
                        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>   
                            <p>
                                <span style={{ fontSize:"1.8rem" }}> Merci et à Bientot.  </span>
                            </p>                   
                        </div> <br />
                    </div>
                )}
            </>
        ) : (
            // Format original pour les autres types de documents (factures, etc.)
            <>
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p style={{ fontSize:"3rem",fontWeight:"bold" }}>
                        {title}
                    </p><br /> 
                </div> <br />
                
                {order.order_state != 'unpaid and not cleared' ? (
                    <>
                        <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                            <p>
                                <span style={{ fontSize:"1.8rem" }}> {institution.Institution_name}  </span><br/>
                            </p>           
                        </div> <br />         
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
                                <span style={{ fontSize:"1.8rem" }}> LE.................{order.order_created_at}  </span><br/>
                                <span style={{ fontSize:"1.8rem" }}> CLIENT.............{!order.customerName || order.customerName == "" ? "Client Divers" : order.customerName} </span><br/>
                                <span style={{ fontSize:"1.8rem" }}> REFERENCE...........{order.order_reference} </span><br/>
                                <span style={{ fontSize:"1.8rem" }}> INTITULE...........{order.order_titled} </span><br/>
                                <span style={{ fontSize:"1.8rem" }}> CAISSE.............{order.user.user_first_name+' '+order.user.user_second_name} </span><br/>
                            </p>           
                        </div> 
                    </>
                ) : null}
                
                <br />
                <div className='row' style={{ justifyContent:"center", textAlign:"center",width:"100%",marginLeft:"auto",marginRight:"auto"}}>
                    <table id="customers">
                        <thead>
                            <tr> 
                                <th style={{ fontSize:"2rem" }}>Dsg</th>
                                <th style={{ fontSize:"2rem" }}>Qte</th>
                                <th style={{ fontSize:"2rem" }}>P.U</th>
                                <th style={{ fontSize:"2rem" }}>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales && sales.map((sale,index) => {                               
                                return ( 
                                    <tr key={index}> 
                                        <td style={{ fontSize:"1.8rem" }}>{sale.product.product_name}</td>
                                        <td style={{ fontSize:"1.8rem" }}>{sale.sale_quantity}</td>
                                        <td style={{ fontSize:"1.8rem" }}>{sale.sell_price} XAF</td>
                                        <td style={{ fontSize:"1.8rem" }}>{sale.sell_price*sale.sale_quantity} XAF</td>
                                    </tr>
                                );
                            })}                     
                        </tbody>
                    </table>
                </div><br /><br />
                
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p>
                        <span style={{ fontSize:"1.8rem" }}> TOTAL A PAYER.......... {order.order_price} XAF  </span><br/>
                    </p>           
                </div> <br />    
                
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>
                    <p>
                        <span style={{ fontSize:"1.8rem" }}> Mode de Paiement : {footerTitle}.  </span>
                    </p>                            
                </div> <br />
                
                <div className='row' style={{ justifyContent:"center", textAlign:"center"}}>   
                    <p>
                        <span style={{ fontSize:"1.8rem" }}> Merci et à Bientot.  </span>
                    </p>                   
                </div> <br />  
                
                {order.order_state != 'unpaid and not cleared' ? (
                    <div className='row' style={{ justifyContent:"right", textAlign:"right",width:"97%"}}>   
                        <p>
                            <span style={{ fontSize:"1rem",fontStyle:"italic" }}> MyLounge : Your Business Partner  </span>
                        </p>                   
                    </div>
                ) : null}
                <br />
            </>
        )}
    </div>
  )
}