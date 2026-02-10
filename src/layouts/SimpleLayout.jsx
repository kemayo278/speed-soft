import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '@context/AuthContext';
import { getUserProfileFromLocalStorage, resetUserProfileInLocalStorage } from '@local/User.js';
import { getDelayFromLocalStorage, resetDelayInLocalStorage } from '@local/Delay.js';
import { ArrowLeft, Search, Moon, Sun, Bell, User, LogOut, Plus, Settings, Languages, Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import DynamicDateTime from '@components/DynamicDateTime';
import '@assets/css/simple-layout.css'

const SimpleLayout = ({ children, title, onSearch, showBackButton = true }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { t, i18n } = useTranslation();
    const { currentUser, dispatch } = useContext(AuthContext);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem('darkMode') === 'enabled');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showLanguageMenu, setShowLanguageMenu] = useState(false);
    
    const localUserProfile = getUserProfileFromLocalStorage();
    const currentDelay = getDelayFromLocalStorage();

    // Fonction pour déterminer le bouton d'ajout selon la page
    const getButtonAttributes = () => {
        const pathSegments = location.pathname.split('/');
        
        if (pathSegments[1] === 'categories') {
            return { title: 'Ajouter une catégorie', href: '/category/new' };
        }
        if (pathSegments[1] === 'products') {
            return { title: 'Ajouter un produit', href: '/product/new' };
        }
        if (pathSegments[1] === 'current-entries' || pathSegments[1] === 'entries') {
            return { title: 'Nouvelle Entrée en Stock', href: '/entry/new' };
        }
        if (pathSegments[1] === 'users') {
            return { title: 'Ajouter un Utilisateur', href: '/user/new' };
        }
        if (pathSegments[1] === 'orders' || pathSegments[1] === 'user-orders') {
            return { title: 'Nouvelle Commande', href: '/order/new' };
        }
        if (pathSegments[1] === 'expenses') {
            return { title: 'Nouvelle Dépense', href: '/expense/new' };
        }
        if (pathSegments[1] === 'print-services') {
            return { title: 'Nouveau Service', href: '/print-service/new' };
        }
        if (pathSegments[1] === 'photocopies') {
            return { title: 'Nouvelle Photocopie', href: '/photocopy/new' };
        }
        if (pathSegments[1] === 'printing') {
            return { title: 'Nouvelle Impression', href: '/printing/new' };
        }
        return { title: '', href: '' };
    };

    const { title: buttonTitle, href: buttonHref } = getButtonAttributes();

    const handleSearch = (event) => {
        const term = event.target.value;
        setSearchTerm(term);
        if (onSearch && typeof onSearch === 'function') {
            onSearch(term);
        }
    };

    const toggleDarkMode = () => {
        const newMode = !isDarkMode;
        setIsDarkMode(newMode);
        localStorage.setItem('darkMode', newMode ? 'enabled' : 'disabled');
        document.documentElement.classList.toggle('dark', newMode);
    };

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
        localStorage.setItem('language', lng);
        setShowLanguageMenu(false);
    };

    const getCurrentLanguage = () => {
        return localStorage.getItem('language') || 'fr';
    };

    const handleLogout = async () => {
        const result = await Swal.fire({
            title: 'Confirmation de déconnexion',
            text: 'Êtes-vous sûr de vouloir vous déconnecter ?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Oui, déconnecter',
            cancelButtonText: 'Annuler',
            reverseButtons: true
        });
        
        if (result.isConfirmed) {
            try {
                resetUserProfileInLocalStorage();   
                resetDelayInLocalStorage();
                dispatch({ type: "LOGOUT" });
                
                Swal.fire({
                    title: 'Déconnecté!',
                    text: 'Vous avez été déconnecté avec succès.',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
                
                navigate("/sign-in");
            } catch (error) {
                console.log(error);
                navigate("/sign-in");
            }
        }
    };

    const goBack = () => {
        window.history.back();
    };

    useEffect(() => {
        if (currentDelay.nbDelay < 0) {
            resetUserProfileInLocalStorage();   
            resetDelayInLocalStorage();
            dispatch({ type: "LOGOUT" });        
            navigate("/");
            Swal.fire({
                position: 'Center',
                icon: 'error',
                title: 'Oops!',
                text: 'Votre forfait est expiré, Veillez Contacter l\'Administrateur',
                showConfirmButton: true,
                confirmButtonColor: '#094b88'
            });        
        }
    }, [currentDelay, dispatch, navigate]);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDarkMode);
    }, [isDarkMode]);

    return (
        <div className={`simple-layout ${isDarkMode ? 'dark' : ''}`} style={{
            background: isDarkMode 
                ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)' 
                : 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%)',
            minHeight: '100vh'
        }}>
            {/* Header */}
            <header className="simple-header" style={{
                background: isDarkMode 
                    ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(51, 65, 85, 0.9) 100%)' 
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.9) 100%)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                minHeight: '75px',
                display: 'grid',
                gridTemplateColumns: 'auto 1fr auto',
                alignItems: 'center',
                gap: '1.5rem',
                padding: '1rem 2rem',
                boxShadow: isDarkMode 
                    ? '0 8px 32px rgba(0, 0, 0, 0.4), 0 2px 8px rgba(0, 0, 0, 0.2)' 
                    : '0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.04)',
                borderBottom: `1px solid ${isDarkMode ? 'rgba(71, 85, 105, 0.6)' : 'rgba(226, 232, 240, 0.6)'}`,
                position: 'sticky',
                top: '0',
                zIndex: 100
            }}>
                <div className="header-left">
                    {showBackButton && (
                        <button 
                            className="back-button"
                            onClick={goBack}
                            title="Retour à la page précédente"
                            style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '14px',
                                border: 'none',
                                background: isDarkMode 
                                    ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.2) 0%, rgba(59, 130, 246, 0.1) 100%)' 
                                    : 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(96, 165, 250, 0.05) 100%)',
                                color: isDarkMode ? '#60a5fa' : '#3b82f6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: isDarkMode 
                                    ? '0 4px 16px rgba(96, 165, 250, 0.2)' 
                                    : '0 4px 16px rgba(59, 130, 246, 0.15)',
                                transform: 'translateY(0)'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = isDarkMode 
                                    ? '0 8px 24px rgba(96, 165, 250, 0.3)' 
                                    : '0 8px 24px rgba(59, 130, 246, 0.25)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = isDarkMode 
                                    ? '0 4px 16px rgba(96, 165, 250, 0.2)' 
                                    : '0 4px 16px rgba(59, 130, 246, 0.15)';
                            }}
                        >
                            <ArrowLeft size={22} strokeWidth={2.5} />
                        </button>
                    )}
                    <div className="page-info" style={{
                        marginLeft: showBackButton ? '1rem' : '0'
                    }}>
                        <h1 className="page-title" style={{
                            fontSize: '1.375rem',
                            fontWeight: '700',
                            color: isDarkMode ? '#f8fafc' : '#0f172a',
                            margin: '0',
                            lineHeight: '1.2',
                            textShadow: isDarkMode ? '0 2px 4px rgba(0, 0, 0, 0.3)' : '0 2px 4px rgba(0, 0, 0, 0.1)',
                            letterSpacing: '-0.025em'
                        }}>{title}</h1>
                        <DynamicDateTime />
                    </div>
                </div>

                <div className="header-center" style={{
                    display: 'flex',
                    justifyContent: 'center',
                    maxWidth: '450px'
                }}>  
                    <div className="search-container" style={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: '360px'
                    }}>
                        <Search className="search-icon" size={20} style={{
                            position: 'absolute',
                            left: '1rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: isDarkMode ? '#94a3b8' : '#64748b',
                            zIndex: 1
                        }} />
                        <input
                            type="text"
                            placeholder="Rechercher..."
                            value={searchTerm}
                            onChange={handleSearch}
                            className="search-input"
                            style={{
                                width: '100%',
                                padding: '0.875rem 1rem 0.875rem 3rem',
                                border: `2px solid ${isDarkMode ? 'rgba(71, 85, 105, 0.6)' : 'rgba(226, 232, 240, 0.6)'}`,
                                borderRadius: '16px',
                                background: isDarkMode 
                                    ? 'rgba(51, 65, 85, 0.7)' 
                                    : 'rgba(248, 250, 252, 0.8)',
                                color: isDarkMode ? '#e2e8f0' : '#1e293b',
                                fontSize: '0.9rem',
                                fontWeight: '500',
                                transition: 'all 0.3s ease',
                                backdropFilter: 'blur(10px)',
                                outline: 'none',
                                boxShadow: isDarkMode 
                                    ? '0 4px 16px rgba(0, 0, 0, 0.2)' 
                                    : '0 4px 16px rgba(0, 0, 0, 0.05)'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = isDarkMode ? '#60a5fa' : '#3b82f6';
                                e.target.style.boxShadow = isDarkMode 
                                    ? '0 8px 24px rgba(96, 165, 250, 0.3)' 
                                    : '0 8px 24px rgba(59, 130, 246, 0.2)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = isDarkMode ? 'rgba(71, 85, 105, 0.6)' : 'rgba(226, 232, 240, 0.6)';
                                e.target.style.boxShadow = isDarkMode 
                                    ? '0 4px 16px rgba(0, 0, 0, 0.2)' 
                                    : '0 4px 16px rgba(0, 0, 0, 0.05)';
                            }}
                        />
                    </div>
                </div>

                <div className="header-right" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                }}>
                    {/* Bouton Tableau de bord */}
                    <Link to="/dashboard" className="dashboard-button" title="Tableau de bord" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem 1rem',
                        background: isDarkMode 
                            ? 'linear-gradient(135deg, rgba(51, 65, 85, 0.9) 0%, rgba(71, 85, 105, 0.7) 100%)' 
                            : 'linear-gradient(135deg, rgba(248, 250, 252, 0.9) 0%, rgba(241, 245, 249, 0.7) 100%)',
                        color: 'black',
                        borderRadius: '12px',
                        textDecoration: 'none',
                        fontWeight: '600',
                        fontSize: '0.875rem',
                        letterSpacing: '0.025em',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
                        border: 'none',
                        transform: 'translateY(0)'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = isDarkMode 
                            ? '0 8px 24px rgba(16, 185, 129, 0.3)' 
                            : '0 8px 24px rgba(16, 185, 129, 0.25)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = isDarkMode 
                            ? '0 4px 16px rgba(16, 185, 129, 0.2)' 
                            : '0 4px 16px rgba(16, 185, 129, 0.15)';
                    }}>
                        <Home size={18} strokeWidth={2.5} />
                        <span className="dashboard-label" style={{
                            display: window.innerWidth >= 960 ? 'inline' : 'none'
                        }}>Accueil</span>
                    </Link>

                    {/* Bouton d'ajout contextuel */}
                    {buttonHref && (
                        <Link to={buttonHref} className="add-button" title={buttonTitle} style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.625rem',
                            padding: '0.75rem 1.25rem',
                            background: 'linear-gradient(135deg, #01448c 0%, #01448c 50%, #01448c 100%)',
                            color: 'white',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            fontWeight: '600',
                            fontSize: '0.875rem',
                            letterSpacing: '0.025em',
                            transition: 'all 0.3s ease',
                            boxShadow: '0 6px 20px rgba(59, 130, 246, 0.4)',
                            border: 'none',
                            transform: 'translateY(0)'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = '0 12px 32px rgba(59, 130, 246, 0.5)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 6px 20px rgba(59, 130, 246, 0.4)';
                        }}>
                            <Plus size={20} strokeWidth={2.5} color='white' />
                            <span className="add-label" style={{
                                display: window.innerWidth >= 840 ? 'inline' : 'none'
                            }}>Nouveau</span>
                        </Link>
                    )}

                    {/* Toggle Dark Mode */}
                    <button className="icon-button" onClick={toggleDarkMode} title="Changer le thème" style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '42px',
                        height: '42px',
                        borderRadius: '12px',
                        border: 'none',
                        background: isDarkMode 
                            ? 'linear-gradient(135deg, rgba(51, 65, 85, 0.9) 0%, rgba(71, 85, 105, 0.7) 100%)' 
                            : 'linear-gradient(135deg, rgba(248, 250, 252, 0.9) 0%, rgba(241, 245, 249, 0.7) 100%)',
                        color: isDarkMode ? '#e2e8f0' : '#475569',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        backdropFilter: 'blur(10px)',
                        boxShadow: isDarkMode 
                            ? '0 4px 16px rgba(0, 0, 0, 0.3)' 
                            : '0 4px 16px rgba(0, 0, 0, 0.1)',
                        transform: 'translateY(0)'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-1px)';
                        e.target.style.boxShadow = isDarkMode 
                            ? '0 8px 24px rgba(0, 0, 0, 0.4)' 
                            : '0 8px 24px rgba(0, 0, 0, 0.15)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = isDarkMode 
                            ? '0 4px 16px rgba(0, 0, 0, 0.3)' 
                            : '0 4px 16px rgba(0, 0, 0, 0.1)';
                    }}>
                        {isDarkMode ? <Sun size={22} strokeWidth={2} /> : <Moon size={22} strokeWidth={2} />}
                    </button>
                    
                    {/* Sélecteur de langue */}
                    <div className="language-selector" style={{position: 'relative'}}>
                        <button 
                            className="icon-button"
                            onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                            title="Changer la langue"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                border: 'none',
                                background: isDarkMode ? 'rgba(51, 65, 85, 0.8)' : 'rgba(248, 250, 252, 0.8)',
                                color: isDarkMode ? '#cbd5e1' : '#64748b',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                backdropFilter: 'blur(10px)'
                            }}
                        >
                            <Languages size={20} />
                        </button>
                        
                        {showLanguageMenu && (
                            <div className="language-dropdown" style={{
                                position: 'absolute',
                                top: '100%',
                                right: '0',
                                marginTop: '0.5rem',
                                background: isDarkMode ? '#334155' : 'white',
                                border: `1px solid ${isDarkMode ? '#475569' : '#e2e8f0'}`,
                                borderRadius: '0.5rem',
                                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                                zIndex: 50,
                                minWidth: '140px',
                                overflow: 'hidden'
                            }}>
                                <button 
                                    className={`lang-option ${getCurrentLanguage() === 'fr' ? 'active' : ''}`}
                                    onClick={() => changeLanguage('fr')}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem 1rem',
                                        textAlign: 'left',
                                        border: 'none',
                                        background: getCurrentLanguage() === 'fr' ? (isDarkMode ? '#1e40af' : '#eff6ff') : 'none',
                                        color: getCurrentLanguage() === 'fr' ? (isDarkMode ? '#60a5fa' : '#3b82f6') : (isDarkMode ? '#cbd5e1' : '#374151'),
                                        cursor: 'pointer',
                                        fontSize: '0.875rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem'
                                    }}
                                >
                                    🇫🇷 Français
                                </button>
                                <button 
                                    className={`lang-option ${getCurrentLanguage() === 'en' ? 'active' : ''}`}
                                    onClick={() => changeLanguage('en')}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem 1rem',
                                        textAlign: 'left',
                                        border: 'none',
                                        background: getCurrentLanguage() === 'en' ? (isDarkMode ? '#1e40af' : '#eff6ff') : 'none',
                                        color: getCurrentLanguage() === 'en' ? (isDarkMode ? '#60a5fa' : '#3b82f6') : (isDarkMode ? '#cbd5e1' : '#374151'),
                                        cursor: 'pointer',
                                        fontSize: '0.875rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem'
                                    }}
                                >
                                    🇺🇸 English
                                </button>
                            </div>
                        )}
                    </div>
                    
                    {/* Notifications */}
                    <button className="icon-button notification-btn" title="Notifications" style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: 'none',
                        background: isDarkMode ? 'rgba(51, 65, 85, 0.8)' : 'rgba(248, 250, 252, 0.8)',
                        color: isDarkMode ? '#cbd5e1' : '#64748b',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        backdropFilter: 'blur(10px)',
                        position: 'relative'
                    }}>
                        <Bell size={20} />
                        {currentDelay?.nbDelay < 10 && currentDelay?.nbDelay >= 0 && (
                            <span className="notification-dot" style={{
                                position: 'absolute',
                                top: '8px',
                                right: '8px',
                                width: '8px',
                                height: '8px',
                                background: '#ef4444',
                                borderRadius: '50%'
                            }}></span>
                        )}
                    </button>

                    {/* Menu utilisateur amélioré */}
                    <div className="user-menu-container">
                        <button 
                            className="user-button"
                            onClick={() => setShowUserMenu(!showUserMenu)}
                        >
                            <div className="user-avatar">
                                <User size={20} />
                            </div>
                            <div className="user-details">
                                <span className="user-name">
                                    {localUserProfile?.name || currentUser?.name || 'Utilisateur'}
                                </span>
                                <span className="user-role">
                                    {localUserProfile?.profileDegree == 1 ? 'Administrateur' : 
                                     localUserProfile?.profileDegree == 2 ? 'Gestionnaire' : 
                                     'Utilisateur'}
                                </span>
                            </div>
                        </button>

                        {showUserMenu && (
                            <div className="user-dropdown">
                                <div className="user-info">
                                    <div className="user-profile">
                                        <div className="avatar-large">
                                            <User size={24} />
                                        </div>
                                        <div className="profile-details">
                                            <h4>{localUserProfile?.profileFirstName} {localUserProfile?.profileSecondName}</h4>
                                            <p className="user-email">{currentUser?.email}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="subscription-status" style={{ marginTop : "-10px" }}>
                                        {currentDelay?.nbDelay > 0 ? (
                                            <div className="subscription-active">
                                                <span className="status-dot active"></span>
                                                <span className="status-text">
                                                    {currentDelay.nbDelay < 10 
                                                        ? `${currentDelay.nbDelay} jours restants` 
                                                        : 'Abonnement actif'}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="subscription-expired">
                                                <span className="status-dot expired"></span>
                                                <span className="status-text">Abonnement expiré</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="user-actions" style={{ marginTop : "-20px" }}>
                                    <Link to="/profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                                        <User size={16} />
                                        Mon Profil
                                    </Link>
                                    <Link to="/password/edit" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                                        <Settings size={16} />
                                        Paramètres
                                    </Link>
                                </div>
                                
                                <div className="dropdown-divider"></div>
                                
                                <button 
                                    className="logout-button"
                                    onClick={handleLogout}
                                >
                                    <LogOut size={16} />
                                    Déconnexion
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="simple-main" style={{
                flex: 1,
                padding: '2rem',
                overflowY: 'auto',
                background: isDarkMode 
                    ? 'rgba(15, 23, 42, 0.3)' 
                    : 'rgba(248, 250, 252, 0.3)',
                backdropFilter: 'blur(10px)',
                minHeight: 'calc(100vh - 75px)'
            }}>
                <div className="content-container" style={{
                    maxWidth: '1400px',
                    margin: '0 auto',
                    background: isDarkMode 
                        ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.4) 0%, rgba(51, 65, 85, 0.2) 100%)' 
                        : 'linear-gradient(135deg, rgba(255, 255, 255, 0.7) 0%, rgba(248, 250, 252, 0.5) 100%)',
                    borderRadius: '24px',
                    padding: '2rem',
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${isDarkMode ? 'rgba(71, 85, 105, 0.4)' : 'rgba(226, 232, 240, 0.4)'}`,
                    boxShadow: isDarkMode 
                        ? '0 16px 64px rgba(0, 0, 0, 0.4), 0 8px 32px rgba(0, 0, 0, 0.2)' 
                        : '0 16px 64px rgba(0, 0, 0, 0.08), 0 8px 32px rgba(0, 0, 0, 0.04)',
                    minHeight: '200px'
                }}>
                    {children}
                </div>
            </main>
        </div>
    );
};

export default SimpleLayout;