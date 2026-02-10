import React from 'react';
import SimpleLayout from '@layouts/SimpleLayout';
import { Link } from 'react-router-dom';
import { ChartBarStacked, BarChart3, PieChart, TrendingUp, Calendar, FileText, ArrowRight } from 'lucide-react';
import '@assets/css/module-styles.css';

const DashboardModule = () => {
    const menuItems = [
        {
            title: 'Statistiques générales',
            description: 'Vue d\'ensemble des performances',
            icon: <BarChart3 size={24} />,
            path: '/stats',
            color: '#3b82f6'
        },
        {
            title: 'Rapport de ventes',
            description: 'Analyses des ventes détaillées',
            icon: <PieChart size={24} />,
            path: '/reports/sales',
            color: '#10b981'
        },
        {
            title: 'Évolution mensuelle',
            description: 'Tendances et évolutions',
            icon: <TrendingUp size={24} />,
            path: '/reports/monthly',
            color: '#f59e0b'
        },
        {
            title: 'Rapports personnalisés',
            description: 'Créer des rapports sur mesure',
            icon: <FileText size={24} />,
            path: '/reports/custom',
            color: '#8b5cf6'
        }
    ];

    const quickStats = [
        { title: 'Ventes du jour', value: '0 FCFA', change: '+0%', color: '#10b981' },
        { title: 'Commandes', value: '0', change: '+0%', color: '#3b82f6' },
        { title: 'Produits vendus', value: '0', change: '+0%', color: '#f59e0b' },
        { title: 'Nouveaux clients', value: '0', change: '+0%', color: '#8b5cf6' }
    ];

    return (
        <SimpleLayout title="Tableau de bord">
            <div className="module-content">
                <div className="module-header">
                    <div className="module-icon-large" style={{ color: '#8b5cf6' }}>
                        <ChartBarStacked size={48} />
                    </div>
                    <div>
                        <h1>Tableau de bord</h1>
                        <p>Analyses, statistiques et rapports de votre activité</p>
                    </div>
                </div>

                {/* Statistiques rapides */}
                <div className="dashboard-stats">
                    <h2>Aperçu aujourd'hui</h2>
                    <div className="stats-grid">
                        {quickStats.map((stat, index) => (
                            <div key={index} className="stat-card">
                                <div className="stat-header">
                                    <h3>{stat.title}</h3>
                                    <span className="stat-change" style={{ color: stat.color }}>
                                        {stat.change}
                                    </span>
                                </div>
                                <p className="stat-value" style={{ color: stat.color }}>
                                    {stat.value}
                                </p>
                            </div>
                        ))}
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

                {/* Activité récente */}
                <div className="recent-activity">
                    <h2>Activité récente</h2>
                    <div className="activity-list">
                        <div className="activity-item">
                            <div className="activity-icon">
                                <Calendar size={16} />
                            </div>
                            <div className="activity-content">
                                <p>Aucune activité récente</p>
                                <span className="activity-time">Aujourd'hui</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SimpleLayout>
    );
};

export default DashboardModule;