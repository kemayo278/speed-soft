import React from 'react';
import SimpleLayout from '@layouts/SimpleLayout';
import { Link } from 'react-router-dom';
import { CircleDollarSign, ShoppingCart, CreditCard, TrendingUp, ArrowRight, DollarSign, Users, Package, Archive, Receipt } from 'lucide-react';
import '@assets/css/module-styles.css';

const CaisseModule = () => {
    const menuItems = [
        {
            title: 'Commandes',
            description: 'Gérer toutes les commandes',
            icon: <ShoppingCart size={24} />,
            path: '/user-orders',
            color: '#3b82f6'
        },
        {
            title: 'Caisse',
            description: 'Gestion de la caisse journalière',
            icon: <CircleDollarSign size={24} />,
            path: '/caisse',
            color: '#10b981'
        },
        {
            title: 'Créances',
            description: 'Suivi des créances clients',
            icon: <CreditCard size={24} />,
            path: '/creance',
            color: '#f59e0b'
        },
        {
            title: 'Services',
            description: 'Gérer les services',
            icon: <Archive size={24} />,
            path: '/print-services',
            color: '#8b5cf6'
        },    
        {
            title: 'Dépenses',
            description: 'Enregistrer et suivre les dépenses',
            icon: <Receipt size={24} />,
            path: '/expenses',
            color: '#ef4444'
        },    
        {
            title: 'Statistiques',
            description: 'Analyses et rapports financiers',
            icon: <TrendingUp size={24} />,
            path: '/stats',
            color: '#8b5cf6'
        }
    ];

    return (
        <SimpleLayout title="Gestion de la caisse">
            <div className="module-content">
                <div className="module-header">
                    <div className="module-icon-large" style={{ color: '#10b981' }}>
                        <CircleDollarSign size={48} />
                    </div>
                    <div>
                        <h1>Gestion de la caisse</h1>
                        <p>Gérez vos commandes, votre caisse et suivez vos créances</p>
                    </div>
                </div>

                <div className="menu-grid">
                    {menuItems.map((item, index) => (
                        <Link
                            key={index}
                            to={item.path}
                            className="menu-card"
                            style={{ '--card-color': item.color }}
                        >
                            <div className="menu-card-icon" style={{ color: item.color }}>
                                {item.icon}
                            </div>
                            <div className="menu-card-content">
                                <h3>{item.title}</h3>
                                <p>{item.description}</p>
                            </div>
                            <div className="menu-card-arrow">
                                <ArrowRight size={20} />
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Stats rapides */}
                <div className="quick-stats" style={{ display:"none" }}>
                    <h2>Aperçu rapide</h2>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon">
                                <DollarSign size={24} />
                            </div>
                            <div className="stat-content">
                                <h3>Chiffre d'affaires</h3>
                                <p className="stat-value">0 FCFA</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">
                                <Users size={24} />
                            </div>
                            <div className="stat-content">
                                <h3>Commandes du jour</h3>
                                <p className="stat-value">0</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">
                                <Package size={24} />
                            </div>
                            <div className="stat-content">
                                <h3>Créances en cours</h3>
                                <p className="stat-value">0 FCFA</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SimpleLayout>
    );
};

export default CaisseModule;