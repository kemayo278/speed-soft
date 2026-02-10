import React from 'react';
import SimpleLayout from '@layouts/SimpleLayout';
import { Link } from 'react-router-dom';
import { ShoppingBasket, Package, Plus, ArrowRight, Layers, Archive } from 'lucide-react';
import '@assets/css/module-styles.css';

const StockModule = () => {
    const menuItems = [
        {
            title: 'Produits',
            description: 'Gérer votre catalogue de produits',
            icon: <Package size={24} />,
            path: '/products',
            color: '#3b82f6'
        },
        {
            title: 'Catégories',
            description: 'Organiser vos produits par catégories',
            icon: <Layers size={24} />,
            path: '/categories',
            color: '#10b981'
        },
        {
            title: 'Entrées de stock',
            description: 'Enregistrer les approvisionnements',
            icon: <Plus size={24} />,
            path: '/entries',
            color: '#f59e0b'
        }
    ];

    return (
        <SimpleLayout title="Gestion de Stock">
            <div className="module-content">
                <div className="module-header">
                    <div className="module-icon-large" style={{ color: '#3b82f6' }}>
                        <ShoppingBasket size={48} />
                    </div>
                    <div>
                        <h1>Gestion de Stock</h1>
                        <p>Gérez vos produits, catégories et votre inventaire</p>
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

                {/* Actions rapides */}
                <div className="quick-actions">
                    <h2>Actions rapides</h2>
                    <div className="actions-grid">
                        <Link to="/product/new" className="action-button">
                            <Plus size={20} />
                            Ajouter un produit
                        </Link>
                        <Link to="/category/new" className="action-button">
                            <Plus size={20} />
                            Ajouter une catégorie
                        </Link>
                        <Link to="/entry/new" className="action-button">
                            <Plus size={20} />
                            Nouvelle entrée
                        </Link>
                    </div>
                </div>
            </div>
        </SimpleLayout>
    );
};

export default StockModule;