import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleDollarSign, ShoppingBasket, ChartBarStacked, Settings, ArrowRight, Receipt } from 'lucide-react';
import '@assets/css/navigation-modules.css';

const NavigationModules = () => {
    const navigate = useNavigate();

    const modules = [
        {
            id: 'caisse',
            title: 'Gestion de la caisse',
            description: 'Gérer les commandes, créances et caisse',
            icon: <CircleDollarSign size={48} />,
            color: '#10b981', // emerald-500
            path: '/dashboard/caisse',
            features: ['Commandes', 'Créances', 'Caisse', 'Statistiques', 'Services','Depenses  ']
        },
        {
            id: 'stock',
            title: 'Gestion de Stock',
            description: 'Gérer produits, catégories et inventaire',
            icon: <ShoppingBasket size={48} />,
            color: '#3b82f6', // blue-500
            path: '/dashboard/stock',
            features: ['Produits', 'Catégories', 'Inventaire', 'Fournisseurs']
        },
        {
            id: 'dashboard',
            title: 'Tableau de bord',

            description: 'Vue d\'ensemble et statistiques',
            icon: <ChartBarStacked size={48} />,
            color: '#8b5cf6', // violet-500
            path: '/stats',
            features: ['Statistiques', 'Rapports', 'Analyses']
        },
        {
            id: 'settings',
            title: 'Paramètres',
            description: 'Configuration et administration',
            icon: <Settings size={48} />,
            color: '#64748b', // slate-500
            path: '/dashboard/settings',
            features: ['Utilisateurs', 'Configuration', 'Profil', 'Sécurité']
        }
    ];

    const handleModuleClick = (path) => {
        navigate(path);
    };

    return (
        <div className="navigation-modules-container">
            <div className="navigation-header">
                <h1 className="navigation-title">Bienvenue sur Speed-Soft</h1>
                <p className="navigation-subtitle">Choisissez un module pour commencer</p>
            </div>

            <div className="modules-grid">
                {modules.map((module) => (
                    <div
                        key={module.id}
                        className="module-card"
                        onClick={() => handleModuleClick(module.path)}
                        style={{ '--module-color': module.color }}
                    >
                        <div className="module-icon" style={{ color: module.color }}>
                            {module.icon}
                        </div>
                        
                        <div className="module-content">
                            <h3 className="module-title">{module.title}</h3>
                            <p className="module-description">{module.description}</p>
                            
                            <div className="module-features">
                                {module.features.map((feature, index) => (
                                    <span key={index} className="feature-tag">
                                        {feature}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="module-arrow">
                            <ArrowRight size={24} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NavigationModules;