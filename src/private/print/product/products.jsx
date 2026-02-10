import React, { useContext, useEffect, useRef, useState } from "react";
import SimpleLayout from '@layouts/SimpleLayout'
import { ArrowLeft, ArrowLeftRight, Image, Plus, Printer, SquarePen, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import * as XLSX from "xlsx";
export default function PrintProducts({products , onBack , titled}) {

    const handlePrint = () => {
        window.print();
    };

    // Grouper les produits par catégorie
    const groupProductsByCategory = () => {
        const grouped = {};
        products.forEach(product => {
            const categoryName = product.category.category_name;
            if (!grouped[categoryName]) {
                grouped[categoryName] = [];
            }
            grouped[categoryName].push(product);
        });
        return grouped;
    };

    // Calculer le total en stock
    const calculateTotalStock = () => {
        return products.reduce((total, product) => total + parseInt(product.product_quantity), 0);
    };

    // Calculer le montant total général
    const calculateTotalAmount = () => {
        return products.reduce((total, product) => {
            return total + (parseInt(product.product_quantity) * parseFloat(product.product_sale_price));
        }, 0);
    };

    // Calculer le total en stock par catégorie
    const calculateCategoryStock = (categoryProducts) => {
        return categoryProducts.reduce((total, product) => total + parseInt(product.product_quantity), 0);
    };

    // Calculer le montant total par catégorie
    const calculateCategoryAmount = (categoryProducts) => {
        return categoryProducts.reduce((total, product) => {
            return total + (parseInt(product.product_quantity) * parseFloat(product.product_sale_price));
        }, 0);
    };

    // Formater les montants
    const formatAmount = (amount) => {
        return new Intl.NumberFormat('fr-FR').format(amount);
    };

    const handleExportExcel = () => {
        const data = products.map((product) => ({
          "Reference": product.product_reference,
          "Nom": product.product_name,
          "Quantité": product.product_quantity,
          "Prix Unitaire (XAF)": product.product_sale_price,
          "Montant Total (XAF)": parseInt(product.product_quantity) * parseFloat(product.product_sale_price),
          "Catégorie": product.category.category_name,
        }));
    
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, titled);

        XLSX.writeFile(workbook, titled+`.xlsx`);
    };

    const groupedProducts = groupProductsByCategory();
    const totalStock = calculateTotalStock();
    const totalAmount = calculateTotalAmount();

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
            <div className="col-25">
                <div className="col-75 link-login">
                    <button type="button" className="login-light" onClick={handlePrint}>
                        Imprimer <Printer color={'black'} />
                    </button>
                </div>
            </div>
            <div className="col-25">
                <div className="col-75 link-login">
                    <button type="button" className="login-light" onClick={handleExportExcel}>
                        Exporter Excel <Printer color={'black'} />
                    </button>
                </div>
            </div>            
        </div>
        <div className='row' style={{ width:"99.9%",float:"right"}}>
            <h2 className="text-primary" style={{ float:"right",fontSize:"32px" }}> {titled} </h2>
        </div>
        
        {/* Affichage du total général */}
        <div className='row' style={{ justifyContent:"center", textAlign:"center", width:"99.9%", marginLeft:"auto", marginRight:"auto", marginBottom:"20px" }}>
            <div style={{ backgroundColor:"#f0f8ff", padding:"15px", borderRadius:"8px", border:"2px solid #007bff" }}>
                <h3 style={{ color:"#007bff", margin:"0", marginBottom:"10px" }}>
                    Total Général en Stock: <span style={{ fontWeight:"bold", color:"#28a745" }}>{totalStock}</span> articles
                </h3>
                <h3 style={{ color:"#007bff", margin:"0" }}>
                    Montant Total en Stock: <span style={{ fontWeight:"bold", color:"#dc3545" }}>{formatAmount(totalAmount)}</span> XAF
                </h3>
            </div>
        </div>

        {/* Affichage par catégorie */}
        {Object.entries(groupedProducts).map(([categoryName, categoryProducts], categoryIndex) => {
            const categoryStock = calculateCategoryStock(categoryProducts);
            const categoryAmount = calculateCategoryAmount(categoryProducts);
            
            return (
                <div key={categoryIndex} style={{ marginBottom:"30px" }}>
                    {/* En-tête de catégorie */}
                    <div className='row' style={{ width:"99.9%", marginBottom:"10px" }}>
                        <div style={{ backgroundColor:"#e9ecef", padding:"15px", borderRadius:"5px", textAlign:"center" }}>
                            <h3 style={{ color:"#495057", margin:"0", fontSize:"22px", marginBottom:"5px" }}>
                                {categoryName}
                            </h3>
                            <div style={{ display:"flex", justifyContent:"center", gap:"30px", flexWrap:"wrap" }}>
                                <span style={{ color:"#28a745", fontSize:"16px", fontWeight:"bold" }}>
                                    Stock: {categoryStock} articles
                                </span>
                                <span style={{ color:"#dc3545", fontSize:"16px", fontWeight:"bold" }}>
                                    Montant: {formatAmount(categoryAmount)} XAF
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Tableau des produits de la catégorie */}
                    <div className='row' style={{ justifyContent:"center", textAlign:"center", width:"99.9%", marginLeft:"auto", marginRight:"auto"}}>
                        <table id="customers">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Reference</th>
                                    <th>Nom</th>
                                    <th>Quantité</th>
                                    <th>Prix Unitaire</th>
                                    <th>Montant Total</th>
                                </tr>                
                            </thead>
                            <tbody>
                            {categoryProducts.map((product, index) => {
                                const productTotal = parseInt(product.product_quantity) * parseFloat(product.product_sale_price);
                                return (    
                                    <tr key={index}>
                                        <td> 
                                            {product.product_picture == "" || product.product_picture == null ?
                                            <div style={{ alignItems:"center", textAlign:"center", backgroundColor:"#dafafe", padding:"4px", fontSize:"1.7rem",width:"70px" }}>
                                                <Image />
                                            </div>
                                            : 
                                            <a href={product.product_picture} target='_blank'>
                                                <img src={product.product_picture} style={{ height:"40px",width:"70px",objectFit:"cover" }} alt="" />
                                            </a>}
                                        </td>
                                        <td> {product.product_reference} </td>   
                                        <td> {product.product_name} </td>    
                                        {product.product_quantity <= 0 ?
                                        <td className='font-bold txt-17' style={{ color:"red" }}> {product.product_quantity} </td>     
                                        :
                                        <td className='font-bold txt-17'> {product.product_quantity} </td>                                                   
                                        }                                                                     
                                        <td className='font-bold txt-17'> {formatAmount(product.product_sale_price)} XAF </td>
                                        <td className='font-bold txt-17' style={{ color:"#007bff" }}> {formatAmount(productTotal)} XAF </td>                   
                                    </tr>
                                );
                            })}
                            {/* Ligne de sous-total pour la catégorie */}
                            <tr style={{ backgroundColor:"#f8f9fa", fontWeight:"bold" }}>
                                <td colSpan="4" style={{ textAlign:"right", padding:"10px" }}>
                                    <strong>Sous-total {categoryName}:</strong>
                                </td>
                                <td style={{ color:"#28a745" }}>{categoryStock} articles</td>
                                <td style={{ color:"#dc3545" }}>{formatAmount(categoryAmount)} XAF</td>
                            </tr>                              
                            </tbody>
                        </table> 
                    </div>
                </div>
            );
        })}

        {/* Ligne de total final */}
        <div className='row' style={{ justifyContent:"center", textAlign:"center", width:"99.9%", marginLeft:"auto", marginRight:"auto", marginTop:"30px" }}>
            <div style={{ backgroundColor:"#007bff", color:"white", padding:"20px", borderRadius:"8px", width:"100%" }}>
                <div style={{ display:"flex", justifyContent:"space-around", alignItems:"center", flexWrap:"wrap" }}>
                    <h2 style={{ margin:"0", fontSize:"24px" }}>
                        TOTAL GÉNÉRAL
                    </h2>
                    <h3 style={{ margin:"0", fontSize:"20px" }}>
                        Articles: <span style={{ color:"#28a745" }}>{totalStock}</span>
                    </h3>
                    <h3 style={{ margin:"0", fontSize:"20px" }}>
                        Montant: <span style={{ color:"#ffc107" }}>{formatAmount(totalAmount)} XAF</span>
                    </h3>
                </div>
            </div>
        </div>                                   
    </div>
  )
}