import React from 'react';
import SimpleLayout from '@layouts/SimpleLayout';
import { Link } from 'react-router-dom';
import { Settings, Users, Lock, User, HelpCircle, ArrowRight } from 'lucide-react';
import '@assets/css/module-styles.css';

const SettingsModule = () => {
    const menuItems = [
        {
            title: 'Utilisateurs',
            description: 'Gérer les comptes utilisateurs',
            icon: <Users size={24} />,
            path: '/users',
            color: '#3b82f6'
        },
        {
            title: 'Mon Profil',
            description: 'Modifier mes informations personnelles',
            icon: <User size={24} />,
            path: '/profile',
            color: '#10b981'
        },
        {
            title: 'Changer mot de passe',
            description: 'Modifier mon mot de passe',
            icon: <Lock size={24} />,
            path: '/password/edit',
            color: '#f59e0b'
        },
        {
            title: 'Aide',
            description: 'Documentation et support',
            icon: <HelpCircle size={24} />,
            path: '/help',
            color: '#8b5cf6'
        }
    ];

    return (
        <SimpleLayout title="Paramètres">
            <div className="module-content">
                <div className="module-header">
                    <div className="module-icon-large" style={{ color: '#64748b' }}>
                        <Settings size={48} />
                    </div>
                    <div>
                        <h1>Paramètres</h1>
                        <p>Configuration et administration du système</p>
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

                {/* Section d'informations système */}
                <div className="system-info">
                    <h2>Informations système</h2>
                    <div className="info-cards">
                        <div className="info-card">
                            <h3>Version de l'application</h3>
                            <p>Speed-Soft v1.0</p>
                        </div>
                        <div className="info-card">
                            <h3>Dernière mise à jour</h3>
                            <p>Janvier 2026</p>
                        </div>
                        <div className="info-card">
                            <h3>Support technique / WhatSapp</h3>
                            <p>+237 6 75 46 14 14</p>
                        </div>
                    </div>
                </div>
            </div>
        </SimpleLayout>
    );
};

export default SettingsModule;