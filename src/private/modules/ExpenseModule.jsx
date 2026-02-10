import React from 'react';
import SimpleLayout from '@layouts/SimpleLayout';
import { Link } from 'react-router-dom';
import { Receipt, Plus, List, BarChart3, Tag, ArrowRight, DollarSign, Calendar, TrendingDown } from 'lucide-react';
import '@assets/css/module-styles.css';

const ExpenseModule = () => {
    const menuItems = [
        {
            title: 'Ajouter une dépense',
            description: 'Enregistrer une nouvelle dépense',
            icon: <Plus size={24} />,
            path: '/expense/new',
            color: '#ef4444'
        },
        {
            title: 'Liste des dépenses',
            description: 'Voir toutes les dépenses enregistrées',
            icon: <List size={24} />,
            path: '/expenses',
            color: '#f97316'
        },
    ];

    return (
        <SimpleLayout title="Gestion des Dépenses">
            <div className="module-content">
                <div className="module-header">
                    <div className="module-icon-large" style={{ color: '#ef4444' }}>
                        <Receipt size={48} />
                    </div>
                    <div>
                        <h1>Gestion des Dépenses</h1>
                        <p>Enregistrez, suivez et analysez toutes vos dépenses d'entreprise</p>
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
                                <h3>Total dépenses du mois</h3>
                                <p className="stat-value">0 FCFA</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">
                                <Calendar size={24} />
                            </div>
                            <div className="stat-content">
                                <h3>Dépenses aujourd'hui</h3>
                                <p className="stat-value">0 FCFA</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">
                                <TrendingDown size={24} />
                            </div>
                            <div className="stat-content">
                                <h3>Moyenne journalière</h3>
                                <p className="stat-value">0 FCFA</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SimpleLayout>
    );
};

export default ExpenseModule;