import React, { useContext, useEffect, useRef, useState } from "react";
import AppLayout from '@layouts/appLayout'
import { ArrowLeft, ArrowLeftRight, Plus, Printer, SquarePen, Trash2, Filter } from 'lucide-react'
import { Link } from 'react-router-dom'
import * as XLSX from "xlsx";

const groupAndSumQuantities = (allSales) => {
    const grouped = allSales.reduce((acc, sale) => {
        const productId = parseInt(sale.product.product_id);

        if (!acc[productId]) {
            // Initialize a new product entry
            acc[productId] = {
                ...sale,
                sale_quantity: 0, // Start at 0
            };
        }

        acc[productId].sale_quantity += sale.sale_quantity; // Add quantities
        return acc;
    }, {});

    return Object.values(grouped); // Convert object back to array
};

export default function PrintOrders({orders , onBack , message, titled}) {

    const [isVisible, setIsVisible] = useState(true);
    
    // États pour les filtres
    const [sourceFilter, setSourceFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [userFilter, setUserFilter] = useState('all');
    const [availableCategories, setAvailableCategories] = useState([]);
    const [availableSources, setAvailableSources] = useState([]);
    const [availableUsers, setAvailableUsers] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [filteredSales, setFilteredSales] = useState([]);

    // Fonction pour compter les filtres actifs
    const getActiveFiltersCount = () => {
        let count = 0;
        if (sourceFilter !== 'all') count++;
        if (categoryFilter !== 'all') count++;
        if (userFilter !== 'all') count++;
        return count;
    };

    // Fonction pour effacer tous les filtres
    const clearFilters = () => {
        setSourceFilter('all');
        setCategoryFilter('all');
        setUserFilter('all');
    };

    // Extraire tous les utilisateurs disponibles des commandes
    const extractAvailableUsers = (orders) => {
        const usersMap = new Map();
        
        orders.forEach(order => {
            if (order.user) {
                const userKey = order.user.user_id.toString();
                if (!usersMap.has(userKey)) {
                    usersMap.set(userKey, {
                        id: order.user.user_id,
                        name: `${order.user.user_first_name} ${order.user.user_second_name}`,
                        pseudo: order.user.user_pseudo || ''
                    });
                }
            }
        });
        
        return Array.from(usersMap.values());
    };

    // Extraire toutes les sources disponibles des ventes
    const extractAvailableSources = (sales) => {
        const sourcesSet = new Set();
        
        sales.forEach(sale => {
            if (sale.product && sale.product.product_source) {
                sourcesSet.add(sale.product.product_source);
            }
        });
        
        return Array.from(sourcesSet).map(source => ({
            value: source.toLowerCase(),
            label: source,
            emoji: source.toLowerCase() === 'bar' ? '🍹' : '🍽️'
        }));
    };

    // Extraire toutes les catégories disponibles des ventes
    const extractAvailableCategories = (sales) => {
        const categoriesMap = new Map();
        
        sales.forEach(sale => {
            if (sale.product && sale.product.category_id) {
                const categoryKey = sale.product.category_id.toString();
                if (!categoriesMap.has(categoryKey)) {
                    // Priorité : objet category complet, sinon utiliser category_id
                    if (sale.product.category && sale.product.category.category_name) {
                        categoriesMap.set(categoryKey, {
                            id: sale.product.category_id,
                            name: sale.product.category.category_name
                        });
                    } else {
                        // Fallback pour les cas sans objet category complet
                        categoriesMap.set(categoryKey, {
                            id: sale.product.category_id,
                            name: `Catégorie ${sale.product.category.category_name}`
                        });
                    }
                }
            }
        });
        
        return Array.from(categoriesMap.values());
    };

    // Fonctions pour compter les ventes par filtre
    const getSalesCountBySource = (source, sales) => {
        if (source === 'all') return sales.length;
        return sales.filter(sale => {
            const productSource = sale.product?.product_source;
            if (!productSource) return false;
            
            const normalizedSource = productSource.toLowerCase().trim();
            const normalizedFilter = source.toLowerCase().trim();
            
            return normalizedSource === normalizedFilter || 
                   (normalizedFilter === 'kitchen' && (normalizedSource === 'cuisine' || normalizedSource === 'kitchen')) ||
                   (normalizedFilter === 'bar' && normalizedSource === 'bar');
        }).length;
    };

    const getSalesCountByCategory = (categoryId, sales) => {
        if (categoryId === 'all') return sales.length;
        return sales.filter(sale => 
            sale.product && sale.product.category_id && 
            sale.product.category_id.toString() === categoryId
        ).length;
    };

    const getSalesCountByUser = (userId) => {
        if (userId === 'all') return orders.length;
        return orders.filter(order => 
            order.user && order.user.user_id.toString() === userId
        ).length;
    };

    // Fonctions de gestion des filtres
    const handleSourceFilterChange = (e) => {
        setSourceFilter(e.target.value);
    };

    const handleCategoryFilterChange = (e) => {
        setCategoryFilter(e.target.value);
    };

    const handleUserFilterChange = (e) => {
        setUserFilter(e.target.value);
    };

    const handlePrint = () => {
        window.print();
    };

    const handleBack = () => {
        window.history.back();
    };

    const handleExportExcel = () => {
        // Utiliser les ventes filtrées pour l'export
        const data = filteredSales.map((sale) => ({
          Designation: sale.product.product_name,
          Source: sale.product.product_source || 'Non spécifiée',
          Catégorie: (sale.product.category && sale.product.category.category_name) || `Catégorie ${sale.product.category_id}` || 'Non spécifiée',
          Utilisateur: sale.order_user_name || 'Non spécifié',
          Quantité: sale.sale_quantity,
          "Prix Unitaire (XAF)": sale.sell_price,
          "Total (XAF)": sale.sell_price * sale.sale_quantity,
        }));
        
        // Calculer le total des ventes filtrées
        const filteredTotal = filteredSales.reduce((sum, sale) => sum + (sale.sell_price * sale.sale_quantity), 0);
        
        // Add total row
        data.push({
          Designation: "TOTAL",
          Source: "",
          Catégorie: "",
          Utilisateur: "",
          Quantité: "",
          "Prix Unitaire (XAF)": "",
          "Total (XAF)": filteredTotal,
        });
    
        // Create a new workbook and worksheet
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, titled);

        // Ajouter les filtres au nom du fichier
        let filterSuffix = '';
        if (sourceFilter !== 'all') {
            const sourceLabel = availableSources.find(s => s.value === sourceFilter)?.label || sourceFilter;
            filterSuffix += `_${sourceLabel}`;
        }
        if (categoryFilter !== 'all') {
            const categoryLabel = availableCategories.find(c => c.id.toString() === categoryFilter)?.name || `Cat${categoryFilter}`;
            filterSuffix += `_${categoryLabel}`;
        }
        if (userFilter !== 'all') {
            const userLabel = availableUsers.find(u => u.id.toString() === userFilter)?.name || `User${userFilter}`;
            filterSuffix += `_${userLabel.replace(' ', '_')}`;
        }

        if (message == '') {
            XLSX.writeFile(workbook, titled+` du${message == '' ? ' '+ YesterdayformattedDate+ ' 00:00 Au '+formattedDate+' 23:59' : message}${filterSuffix}.xlsx`);
        }else{
            XLSX.writeFile(workbook, titled+` du${message}${filterSuffix}.xlsx`);
        }
    };

    function getYesterdayWithCurrentTime() {
        const now = new Date();
        now.setDate(now.getDate() - 1); // soustrait 1 jour
        
        // format: YYYY-MM-DD HH:mm:ss
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        return `${year}-${month}-${day}`;
    }

    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const day = currentDate.getDate();
  
    const formattedDate = `${year}-${month < 10 ? '0' : ''}${month}-${day < 10 ? '0' : ''}${day}`;

    const YesterdayformattedDate = getYesterdayWithCurrentTime();

    // Filtrer les commandes d'abord par utilisateur si nécessaire
    const filteredOrders = userFilter !== 'all' 
        ? orders.filter(order => order.user && order.user.user_id.toString() === userFilter)
        : orders;

    const allSales = filteredOrders.flatMap((order) => 
        order.falsesales.map(sale => ({
            ...sale,
            order_user_name: `${order.user.user_first_name} ${order.user.user_second_name}`,
            order_user_id: order.user.user_id
        }))
    );

    // Group and sum quantities
    const groupedSales = groupAndSumQuantities(allSales);

    // Effet pour le filtrage
    useEffect(() => {
        const filtered = groupedSales.filter((sale) => {
            // Filtre par source
            let matchesSource = true;
            if (sourceFilter !== 'all') {
                const productSource = sale.product?.product_source;
                if (productSource) {
                    const normalizedSource = productSource.toLowerCase().trim();
                    const normalizedFilter = sourceFilter.toLowerCase().trim();
                    
                    matchesSource = normalizedSource === normalizedFilter || 
                           (normalizedFilter === 'kitchen' && (normalizedSource === 'cuisine' || normalizedSource === 'kitchen')) ||
                           (normalizedFilter === 'bar' && normalizedSource === 'bar');
                } else {
                    matchesSource = false;
                }
            }
            
            // Filtre par catégorie
            let matchesCategory = true;
            if (categoryFilter !== 'all') {
                matchesCategory = sale.product && sale.product.category_id && 
                    sale.product.category_id.toString() === categoryFilter;
            }
            
            return matchesSource && matchesCategory;
        });
        setFilteredSales(filtered);
    }, [groupedSales, sourceFilter, categoryFilter]);

    // Mettre à jour les catégories, sources et utilisateurs disponibles
    useEffect(() => {
        const categories = extractAvailableCategories(groupedSales);
        const sources = extractAvailableSources(groupedSales);
        const users = extractAvailableUsers(orders);
        setAvailableCategories(categories);
        setAvailableSources(sources);
        setAvailableUsers(users);
    }, [groupedSales, orders]);

    // Calculer le total des ventes filtrées
    const totalAmount = filteredSales.reduce((sum, sale) => sum + (sale.sell_price * sale.sale_quantity), 0);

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

        {/* Section des filtres */}
        <div className="print-hidden" style={{ marginBottom:"20px" }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button 
                    onClick={() => setShowFilters(!showFilters)}
                    style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '5px', 
                        padding: '8px 16px', 
                        border: '1px solid #10518E', 
                        backgroundColor: showFilters ? '#10518E' : 'white',
                        color: showFilters ? 'white' : '#10518E',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '14px'
                    }}
                >
                    <Filter size={16} />
                    Filtres {getActiveFiltersCount() > 0 && `(${getActiveFiltersCount()})`}
                </button>
                
                {getActiveFiltersCount() > 0 && (
                    <button 
                        onClick={clearFilters}
                        style={{ 
                            padding: '8px 16px', 
                            border: '1px solid #d33', 
                            backgroundColor: 'white',
                            color: '#d33',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '14px'
                        }}
                    >
                        Effacer les filtres
                    </button>
                )}
            </div>

            {/* Panel des filtres */}
            {showFilters && (
                <div style={{ 
                    marginTop:"10px", 
                    backgroundColor:"#f8f9fa", 
                    padding:"15px", 
                    borderRadius:"8px", 
                    border:"1px solid #dee2e6"
                }}>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"20px", alignItems:"start" }}>
                        
                        {/* Filtre par utilisateur */}
                        <div>
                            <label style={{ 
                                display:"block", 
                                fontWeight:"bold", 
                                color:"#495057", 
                                marginBottom:"8px",
                                fontSize:"14px"
                            }}>
                                👤 Utilisateur:
                            </label>
                            <select 
                                value={userFilter}
                                onChange={handleUserFilterChange}
                                style={{ 
                                    width:"100%",
                                    padding:"8px 12px", 
                                    border:"1px solid #dee2e6",
                                    borderRadius:"4px",
                                    fontSize:"14px",
                                    backgroundColor:"#fff",
                                    cursor:"pointer"
                                }}
                            >
                                <option value="all">Tous les utilisateurs ({getSalesCountByUser('all')})</option>
                                {availableUsers.map((user) => (
                                    <option key={user.id} value={user.id.toString()}>
                                        {user.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Filtre par source */}
                        <div>
                            <label style={{ 
                                display:"block", 
                                fontWeight:"bold", 
                                color:"#495057", 
                                marginBottom:"8px",
                                fontSize:"14px"
                            }}>
                                🍽️ Source:
                            </label>
                            <select 
                                value={sourceFilter}
                                onChange={handleSourceFilterChange}
                                style={{ 
                                    width:"100%",
                                    padding:"8px 12px", 
                                    border:"1px solid #dee2e6",
                                    borderRadius:"4px",
                                    fontSize:"14px",
                                    backgroundColor:"#fff",
                                    cursor:"pointer"
                                }}
                            >
                                <option value="all">Toutes les sources ({getSalesCountBySource('all', groupedSales)})</option>
                                {availableSources.map((source) => (
                                    <option key={source.value} value={source.value}>
                                        {source.emoji} {source.label} ({getSalesCountBySource(source.value, groupedSales)})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Filtre par catégorie */}
                        <div>
                            <label style={{ 
                                display:"block", 
                                fontWeight:"bold", 
                                color:"#495057", 
                                marginBottom:"8px",
                                fontSize:"14px"
                            }}>
                                📁 Catégorie:
                            </label>
                            <select 
                                value={categoryFilter}
                                onChange={handleCategoryFilterChange}
                                style={{ 
                                    width:"100%",
                                    padding:"8px 12px", 
                                    border:"1px solid #dee2e6",
                                    borderRadius:"4px",
                                    fontSize:"14px",
                                    backgroundColor:"#fff",
                                    cursor:"pointer"
                                }}
                            >
                                <option value="all">Toutes les catégories ({getSalesCountByCategory('all', groupedSales)})</option>
                                {availableCategories.map((category) => (
                                    <option key={category.id} value={category.id.toString()}>
                                        {category.name} ({getSalesCountByCategory(category.id.toString(), groupedSales)})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            )}
        </div>

        <br/><br/>
        <div className='row' style={{ width:"99.9%",float:"right"}}>
            <h2 className="text-primary" style={{ float:"right",fontSize:"32px" }}>
                {titled} {message == '' ? 'Du '+ YesterdayformattedDate+ ' 00:00 Au '+formattedDate+' 23:59' : message}
                {getActiveFiltersCount() > 0 && (
                    <span style={{ fontSize:"18px", color:"#6c757d", fontStyle:"italic" }}>
                        {userFilter !== 'all' && ` - ${availableUsers.find(u => u.id.toString() === userFilter)?.name}`}
                        {sourceFilter !== 'all' && ` - ${availableSources.find(s => s.value === sourceFilter)?.label}`}
                        {categoryFilter !== 'all' && ` - ${availableCategories.find(c => c.id.toString() === categoryFilter)?.name}`}
                    </span>
                )}
            </h2>
        </div>
        <div className='row' style={{ justifyContent:"center", textAlign:"center", width:"99.9%", marginLeft:"auto", marginRight:"auto"}}>
            <table id="customers">
                <thead>
                    <tr>
                        <th style={{ fontSize:"2rem" }}>Designation</th>
                        <th style={{ fontSize:"2rem" }}>Utilisateur</th>
                        <th style={{ fontSize:"2rem" }}>Source</th>
                        <th style={{ fontSize:"2rem" }}>Catégorie</th>
                        <th style={{ fontSize:"2rem" }}>Qte</th>
                        <th style={{ fontSize:"2rem" }}>P.U</th>
                        <th style={{ fontSize:"2rem" }}>Total</th>
                    </tr>                
                </thead>            
                {filteredSales.map((sale, index) => {
                    return (
                        <tr key={index}>
                            <td style={{ fontSize: "1.8rem" }}>{sale.product.product_name}</td>
                            <td style={{ fontSize: "1.4rem" }}>
                                <span style={{ 
                                    padding:"2px 6px", 
                                    borderRadius:"8px", 
                                    fontSize:"12px", 
                                    fontWeight:"bold",
                                    backgroundColor: "#17a2b8",
                                    color: "#fff"
                                }}>
                                    👤 {sale.order_user_name || 'N/A'}
                                </span>
                            </td>
                            <td style={{ fontSize: "1.4rem" }}>
                                <span style={{ 
                                    padding:"2px 6px", 
                                    borderRadius:"10px", 
                                    fontSize:"12px", 
                                    fontWeight:"bold",
                                    backgroundColor: sale.product.product_source?.toLowerCase() === 'bar' ? "#28a745" : "#ffc107",
                                    color: sale.product.product_source?.toLowerCase() === 'bar' ? "#fff" : "#000"
                                }}>
                                    {sale.product.product_source?.toLowerCase() === 'bar' ? '🍹' : '🍽️'} {sale.product.product_source || 'N/A'}
                                </span>
                            </td>
                            <td style={{ fontSize: "1.4rem" }}>
                                <span style={{ 
                                    padding:"2px 6px", 
                                    borderRadius:"8px", 
                                    fontSize:"12px", 
                                    fontWeight:"bold",
                                    backgroundColor: "#6f42c1",
                                    color: "#fff"
                                }}>
                                    {(sale.product.category && sale.product.category.category_name) || `Cat ${sale.product.category_id}` || 'N/A'}
                                </span>
                            </td>
                            <td style={{ fontSize: "1.8rem" }}>{sale.sale_quantity}</td>
                            <td style={{ fontSize: "1.8rem" }}>{sale.sell_price} XAF</td>
                            <td style={{ fontSize: "1.8rem" }}>{sale.sell_price * sale.sale_quantity} XAF</td>
                        </tr>
                    );
                })}
                <tr>
                    <td colSpan={7} style={{ textAlign:"right", fontWeight:"bold", fontSize:"2rem" }}>
                        TOTAL : {totalAmount.toLocaleString()} XAF
                    </td>
                </tr>
            </table>
        </div>                                      
    </div>
  )
}