import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import user from '@assets/imgs/user-profile.png'
import userMasc from '@assets/imgs/avatars/masc.png'
import userFem from '@assets/imgs/avatars/fem.png'
import { ChartBarStacked, ChartColumnStacked, CircleDollarSign, CircleHelp, ClipboardList, House, Languages, Lock, Menu, Moon, Search, Settings, ShoppingBasket, SquareUserRound, Sun, TriangleAlert, UserRoundCheck, Users, X, Plus, Bell, Zap, Sparkles } from 'lucide-react';
import { AuthContext } from '@context/AuthContext';
import { saveUserProfileToLocalStorage,getUserProfileFromLocalStorage,resetUserProfileInLocalStorage } from '@local/User.js';
import { saveDelayToLocalStorage,getDelayFromLocalStorage,resetDelayInLocalStorage } from '@local/Delay.js';
import axiosClient from "@/axios-client";
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import DynamicDateTime from '@components/DynamicDateTime';
import '@assets/css/ultra-modern-layout.css';

const AppLayout = ({ children, onSearch }) => {

    const { t } = useTranslation();

    const [searchTerm, setSearchTerm] = useState("");

    const handleSearch = (event) => {
      const term = event.target.value;
      setSearchTerm(term);
      if (onSearch && typeof onSearch === 'function') {
        onSearch(term);
      }
    };

    const localuserProfile = getUserProfileFromLocalStorage();

    const currentDelay = getDelayFromLocalStorage();

    const [isSidebarHidden, setIsSidebarHidden] = useState(
      localStorage.getItem('isSidebarHidden') === 'true' || window.innerWidth < 768
    );
    const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem('darkMode') === 'enabled');
    const [showNewYearModal, setShowNewYearModal] = useState(false);

    // Vérifier si on doit afficher le modal de bonne année
    useEffect(() => {
      const currentDate = new Date();
      const currentMonth = currentDate.getMonth(); // 0 = janvier
      const currentYear = currentDate.getFullYear();
      const modalShownKey = `newYearModal_${currentYear}`;
      
      // Vérifier si on est en janvier et si le modal n'a pas été affiché cette année
      if (currentMonth === 0 && !localStorage.getItem(modalShownKey)) {
        setShowNewYearModal(true);
        localStorage.setItem(modalShownKey, 'true');
      }
    }, []);

    const closeNewYearModal = () => {
      setShowNewYearModal(false);
    };

    const navigate = useNavigate();

    const location = useLocation();

    useEffect(() => {
      if (isSidebarHidden) {
        document.body.classList.add('sidebar-hidden');
        localStorage.setItem('isSidebarHidden', 'true');
      } else {
        document.body.classList.remove('sidebar-hidden');
        localStorage.setItem('isSidebarHidden', 'false');
      }
    }, [isSidebarHidden]);

    useEffect(() => {
      if (location.pathname === '/order/new' || location.pathname === '/entry/new') {
        setIsSidebarHidden(true);
      }
    }, [location.pathname]);
    
    useEffect(() => {
      if (isDarkMode) {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }
    }, [isDarkMode]);

    const toggleSidebar = () => {
      setIsSidebarHidden(!isSidebarHidden);
    };
    
    const toggleDarkMode = () => {
      const newDarkMode = !isDarkMode;
      setIsDarkMode(newDarkMode);
      localStorage.setItem('darkMode', newDarkMode ? 'enabled' : 'disabled');
    };

    const getButtonAttributes = () => {
      const pathSegments = location.pathname.split('/');
    
      if (pathSegments[1] === 'categories') {
        return { title: 'Ajouter une catégorie', href: '/category/new' };
      }

      if (pathSegments[1] === 'products') {
        return { title: 'Ajouter un produit', href: '/product/new' };
      }

      if (pathSegments[1] === 'current-entries') {
        return { title: 'Ajouter un entrée en Stock', href: '/entry/new' };
      }
    
      if (pathSegments[1] === 'users') {
        return { title: 'Ajouter un Utilisateur', href: '/user/new' };
      }

      if (pathSegments[1] === 'orders') {
        return { title: 'Nouvelle Commande', href: '/order/new' };
      }

      if (pathSegments[1] === 'entries') {
        return { title: 'Nouvelle Entrée en Stock', href: '/entry/new' };
      }

      if (pathSegments[1] === 'expenses') {
        return { title: 'Nouvelle Dépense', href: '/expense/new' };
      }

      if (pathSegments[1] === 'user-orders') {
        return { title: 'Nouvelle Commande', href: '/order/new' };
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

      return { title: 'Aucune Action', href: '' };
    };
  
    const { title, href } = getButtonAttributes();

    const isActiveMenuItem = (paths) => {
      return paths.some((path) => location.pathname.includes(path));
    };

    const { currentUser, token } = useContext(AuthContext);

    const { dispatch } = useContext(AuthContext);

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

    useEffect(() => {
      if (currentDelay.nbDelay < 0) {
        resetUserProfileInLocalStorage();   
        resetDelayInLocalStorage();
        dispatch({ type: "LOGOUT" });        
        navigate("/");
        Swal.fire({position: 'Center',icon: 'error',title: 'Oops!',text: 'Votre forfait est expiré, Veillez Contacter l\'Administrateur',showConfirmButton: true,confirmButtonColor: '#094b88'});        
        return;
      }
      getCurrentUser();
    }, []);
  
    const getCurrentUser = async () => {
      axiosClient.get(`/user/${currentUser.id}`).then( ({data})=> {
        let list = data.data;
        saveDelayToLocalStorage(data.dateEnd,data.message,data.nbDelay);
        saveUserProfileToLocalStorage(list);
      }).catch(err => {
        const response = err.response;
        if (response.status === 404) {
          resetUserProfileInLocalStorage();
          resetDelayInLocalStorage();
          dispatch({ type: "LOGOUT" });
        }
      });
    };

    const { i18n } = useTranslation();

    const changeLanguage = (lng) => {
      i18n.changeLanguage(lng);
      localStorage.setItem('language', lng);
    };

    console.log('Rendering AppLayout', localuserProfile.profileDegree);
    
  return (
    <div className="ultra-modern-app">
      <header className="glass-header">
        <div className="header-container">
          <nav className="main-nav">
            <div className="nav-left">
              <button className="sidebar-trigger" onClick={toggleSidebar} aria-label="Toggle Menu">
                <Menu size={22} />
              </button>
              <div className="brand-identity">
                <div className="logo-container">
                  <div className="logo-badge">
                    <span className="logo-letter">S</span>
                    <div className="logo-pulse"></div>
                  </div>
                  <div className="brand-info">
                    <h1 className="brand-name">SpeedConceptSarl</h1>
                    <span className="brand-tagline">Admin Panel</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="nav-center">
              <div className="search-zone">
                <div className="search-container">
                  <Search className="search-icon" size={18} />
                  <input 
                    type="search" 
                    style={{ marginLeft : "10px" }}
                    placeholder="Rechercher dans l'application..." 
                    value={searchTerm} 
                    onChange={handleSearch} 
                    className="search-field"
                  />
                  <div className="search-suggestions">
                    <kbd className="kbd">⌘</kbd><kbd className="kbd">K</kbd>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="nav-right">
              <div className="action-bar">
                <button className="mobile-search-trigger" aria-label="Search">
                  <Search size={20} />
                </button>
                
                <button className="notification-bell" aria-label="Notifications">
                  <Bell size={20} />
                  <span className="notification-badge">
                    {/* 3 */}
                  </span>
                </button>
                
                {href && (
                  <Link to={href} className="quick-action-btn" title={title}>
                    <Plus size={20} color='white' />
                    <span className="action-label">Nouveau</span>
                  </Link>
                )}
                
                <button className="theme-switcher" onClick={toggleDarkMode} aria-label="Toggle Theme">
                  <div className="theme-icon-wrapper">
                    {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                  </div>
                </button>
                
                <div className="user-section">
                  {localuserProfile.profileEmail && localuserProfile.profileEmail !== '' && localuserProfile.profileEmail !== 'null' ? (
                    <div className="user-profile-menu">
                      <button className="profile-trigger">
                        <div className="avatar-container">
                          <img 
                            src={localuserProfile.profileImg === '' || localuserProfile.profileImg === null || localuserProfile.profileImg === 'null' ? user : localuserProfile.profileImg} 
                            alt="Profile" 
                            className="user-avatar"
                          />
                          <div className="online-indicator"></div>
                        </div>
                        <div className="user-info">
                          <span className="user-name">{localuserProfile.profileFirstName}</span>
                          <span className="user-role">Administrateur</span>
                        </div>
                      </button>
                    </div>
                  ) : (
                    <Link to="/sign-in" className="login-prompt">
                      <TriangleAlert size={20} />
                      <span>Connexion</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </nav>
        </div>
      </header>
      <div className={`app-body ${isSidebarHidden ? 'sidebar-collapsed' : 'sidebar-expanded'}`} style={{ overflow: 'hidden', height: 'calc(100vh - var(--header-height))' }}>
        <div className="backdrop-overlay" onClick={toggleSidebar}></div>
        
        <aside className="floating-sidebar">
          <div className="sidebar-header">
            <div className="sidebar-brand">
              <div className="compact-logo">
                <span className="logo-letter">S</span>
              </div>
              <h2 className="sidebar-title">Une Meilleure Gestion</h2>
            </div>
            <button className="sidebar-close" onClick={toggleSidebar} aria-label="Close Sidebar">
              <X size={18} />
            </button>
          </div>
    
          <div className="sidebar-body">
            <div className="welcome-panel">
              <DynamicDateTime />
              <div className="user-greeting">
                <h3 className="greeting-text">
                  👋 Salut, <span className="highlight-name">{localuserProfile.profileSecondName}</span>
                </h3>
              </div>
              
              <div className={`subscription-panel ${currentDelay.nbDelay < 10 ? 'warning-state' : 'active-state'}`}>
                <div className="status-indicator">
                  {currentDelay.nbDelay < 10 ? (
                    <Zap className="warning-icon" size={16} />
                  ) : (
                    <div className="success-dot"></div>
                  )}
                </div>
                <div className="status-content">
                  {currentDelay.nbDelay >= 0 && currentDelay.nbDelay < 10 ? (
                    <span className="status-warning">
                      {currentDelay.nbDelay === 0
                        ? "Forfait expire aujourd'hui !"
                        // : `${currentDelay.nbDelay} jour${currentDelay.nbDelay > 1 ? 's' : ''} restant${currentDelay.nbDelay > 1 ? 's' : ''}`}
                        : `Illimité`}
                    </span>
                  ) : (
                    <span className="status-active">
                      {/* {currentDelay.nbDelay} jours restants */}
                      Unlimited Access
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <nav className="main-navigation">
              <div className="nav-section">
                <h4 className="section-label">Principal</h4>
                <button 
                  onClick={() => navigate('/home')} 
                  className={`nav-item ${isActiveMenuItem(["/home"]) ? "active" : ""}`}
                >
                  <House size={20} />
                  <span className="nav-text">Tableau de bord</span>
                  <div className="nav-indicator"></div>
                </button>
              </div>
              
              {(localuserProfile.profileDegree == 1 || localuserProfile.profileDegree == 2) && (
                <div className="nav-section">
                  <h4 className="section-label">Gestion Produits</h4>
                  <button 
                    onClick={() => navigate('/categories')} 
                    className={`nav-item ${isActiveMenuItem(["/categories", "/category/edit", "/category/new"]) ? "active" : ""}`}
                  >
                    <ChartColumnStacked size={20} />
                    <span className="nav-text">Catégories</span>
                    <div className="nav-indicator"></div>
                  </button>
                  <button 
                    onClick={() => navigate('/products')} 
                    className={`nav-item ${isActiveMenuItem(["/products", "/product/edit", "/product/new"]) ? "active" : ""}`}
                  >
                    <ShoppingBasket size={20} />
                    <span className="nav-text">Inventaire</span>
                    <div className="nav-indicator"></div>
                  </button>
                </div>
              )}
              
              {localuserProfile.profileDegree == 1 && (
                <div className="nav-section">
                  <h4 className="section-label">Administration</h4>
                  <button 
                    onClick={() => navigate('/users')} 
                    className={`nav-item ${isActiveMenuItem(["/users", "/user/new"]) ? "active" : ""}`}
                  >
                    <Users size={20} />
                    <span className="nav-text">Utilisateurs</span>
                    <div className="nav-indicator"></div>
                  </button>
                </div>
              )}
              
              <div className="nav-section">
                <h4 className="section-label">Profil</h4>
                <button 
                  onClick={() => navigate('/profile')} 
                  className={`nav-item ${isActiveMenuItem(["/profile"]) ? "active" : ""}`}
                >
                  <SquareUserRound size={20} />
                  <span className="nav-text">Profil</span>
                  <div className="nav-indicator"></div>
                </button>
              </div>
              
              {(localuserProfile.profileDegree == 1 || localuserProfile.profileDegree == 2) && (
                <div className="nav-section">
                  <h4 className="section-label">Statistiques</h4>
                  <button 
                    onClick={() => navigate('/stats')} 
                    className={`nav-item ${isActiveMenuItem(["/stats"]) ? "active" : ""}`}
                  >
                    <ChartBarStacked size={20} />
                    <span className="nav-text">Statistiques</span>
                    <div className="nav-indicator"></div>
                  </button>
                  <button 
                    onClick={() => navigate('/entries')} 
                    className={`nav-item ${isActiveMenuItem(["/entries", "/entry/new"]) ? "active" : ""}`}
                  >
                    <ClipboardList size={20} />
                    <span className="nav-text">Entrées Stock</span>
                    <div className="nav-indicator"></div>
                  </button>
                </div>
              )}
              
              <div className="nav-section">
                <h4 className="section-label">Commerce</h4>
                <button 
                  onClick={() => navigate('/user-orders')} 
                  className={`nav-item ${isActiveMenuItem(["/orders", "/order/new", "/user-orders"]) ? "active" : ""}`}
                >
                  <ClipboardList size={20} />
                  <span className="nav-text">Commandes</span>
                  <div className="nav-indicator"></div>
                </button>
                <button 
                  onClick={() => navigate('/expenses')} 
                  className={`nav-item ${isActiveMenuItem(["/expenses", "/expense/new"]) ? "active" : ""}`}
                >
                  <CircleDollarSign size={20} />
                  <span className="nav-text">Dépenses</span>
                  <div className="nav-indicator"></div>
                </button>
                <button 
                  onClick={() => navigate('/caisse')} 
                  className={`nav-item ${isActiveMenuItem(["/caisse"]) ? "active" : ""}`}
                >
                  <CircleDollarSign size={20} />
                  <span className="nav-text">Caisse</span>
                  <div className="nav-indicator"></div>
                </button>
                <button 
                  onClick={() => navigate('/creance')} 
                  className={`nav-item ${isActiveMenuItem(["/creance"]) ? "active" : ""}`}
                >
                  <ClipboardList size={20} />
                  <span className="nav-text">Créances</span>
                  <div className="nav-indicator"></div>
                </button>
              </div>
              
              
              <div className="nav-section">
                <h4 className="section-label">Services d'Impression</h4>
                <button 
                  onClick={() => navigate('/print-services')} 
                  className={`nav-item ${isActiveMenuItem(["/print-services", "/print-service/new", "/print-service/edit"]) ? "active" : ""}`}
                >
                  <ClipboardList size={20} />
                  <span className="nav-text">Gestion Services</span>
                  <div className="nav-indicator"></div>
                </button>
                <button 
                  onClick={() => navigate('/photocopies')} 
                  style={{ display:"none" }}
                  className={`nav-item ${isActiveMenuItem(["/photocopies", "/photocopy/new"]) ? "active" : ""}`}
                >
                  <CircleDollarSign size={20} />
                  <span className="nav-text">Photocopies</span>
                  <div className="nav-indicator"></div>
                </button>
                <button 
                  onClick={() => navigate('/printing')} 
                  style={{ display:"none" }}
                  className={`nav-item ${isActiveMenuItem(["/printing", "/printing/new"]) ? "active" : ""}`}
                >
                  <ClipboardList size={20} />
                  <span className="nav-text">Impression</span>
                  <div className="nav-indicator"></div>
                </button>
              </div>
              
              <div className="nav-section">
                <h4 className="section-label">Système</h4>
                <button 
                  onClick={() => navigate('/password/edit')} 
                  className={`nav-item ${isActiveMenuItem(["/password/edit"]) ? "active" : ""}`}
                >
                  <Settings size={20} />
                  <span className="nav-text">Paramètres</span>
                  <div className="nav-indicator"></div>
                </button>
                <button 
                  onClick={() => navigate('/help')} 
                  className={`nav-item ${isActiveMenuItem(["/help"]) ? "active" : ""}`}
                >
                  <CircleHelp size={20} />
                  <span className="nav-text">Centre d'aide</span>
                  <div className="nav-indicator"></div>
                </button>
              </div>
            </nav>
          </div>
          
          <div className="sidebar-footer">
            {localuserProfile.profileEmail && localuserProfile.profileEmail !== '' && localuserProfile.profileEmail !== 'null' ? (
              <button onClick={handleLogout} className="logout-button">
                <Lock size={18} />
                <span>Déconnexion</span>
              </button>
            ) : (
              <button onClick={() => navigate('/sign-in')} className="signin-button">
                <TriangleAlert size={18} />
                <span>Se connecter</span>
              </button>
            )}
          </div>
        </aside>
        
        <main className="content-area" style={{ padding:"7px", overflowY: "auto", height: "100%" }}>
          {children}
        </main>
      </div>
      
      {/* Modal de bonne année */}
      {showNewYearModal && (
        <div className="new-year-modal-overlay" onClick={closeNewYearModal}>
          <div className="new-year-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeNewYearModal}>
              <X size={24} />
            </button>
            
            <div className="modal-content">
              <div className="celebration-header">
                <div className="sparkles-container">
                  <Sparkles className="sparkle sparkle-1" size={32} />
                  <Sparkles className="sparkle sparkle-2" size={24} />
                  <Sparkles className="sparkle sparkle-3" size={28} />
                  <Sparkles className="sparkle sparkle-4" size={20} />
                  <Sparkles className="sparkle sparkle-5" size={26} />
                </div>
                <h1 className="modal-title">🎉 Bonne Année 2026 ! 🎉</h1>
              </div>
              
              <div className="modal-body">
                <div className="company-logo">
                  <div className="logo-circle">
                    <span className="logo-text">SC</span>
                  </div>
                </div>
                
                <div className="message-content">
                  <h2 className="company-name">Speed-Concept SARL</h2>
                  <p className="wishes-text">
                    Nous vous souhaitons une année pleine de succès, d'innovations 
                    et de réalisations extraordinaires !
                  </p>
                  <p className="gratitude-text">
                    Merci de votre confiance et de votre fidélité.
                    Ensemble, construisons un avenir brillant ! ✨
                  </p>
                </div>
                
                <button className="celebrate-btn" onClick={closeNewYearModal}>
                  <Sparkles size={20} />
                  <span>Commencer l'année en beauté !</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppLayout;