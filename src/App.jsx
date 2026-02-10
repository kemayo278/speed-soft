import { useContext, useEffect, useState } from 'react'
import axiosClient from '@/axios-client';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import nprogress from 'nprogress';
import 'nprogress/nprogress.css';
import SignIn from './auth/sign-in';
import '@assets/css/custom-ngprogress.css';
import '@assets/css/dashboard.css';
import '@assets/css/login.css';
import '@assets/css/form.css';
import '@assets/css/badge.css';
import '@assets/css/collapse.css';
import '@assets/css/radio.css';
import '@assets/css/start.css';
import '@assets/css/newcardreport.css';
import '@assets/css/alert.css';
import '@assets/css/checkbox.css';
import '@assets/css/checkbcustom.css';
import '@assets/css/print.css';
import Register from './auth/register';
import { AuthContext } from '@context/AuthContext';
import Help from '@private/settings/help';
import ChangePassword from '@private/settings/change-password';
import Profile from '@private/settings/profile';
import Category from '@private/category/list';
import AddUpdateCategory from '@private/category/add-update';
import Dashboard from '@private/dashboard';
import ForgetPassword from '@auth/forget-password/forget-password';
import Products from '@private/product/list';
import AddUpdateProduct from '@private/product/add-update';
import CurrentEntries from '@private/entry/list';
import AddEntry from '@private/entry/add';
import Orders from '@private/order/list';
import AddOrder from '@private/order/add';
import PrintOrder from '@private/print/order/order'
import PrintOrders from '@private/print/order/orders'
import UsersOrders from '@private/order/user/list';
import Caisse from '@private/order/caisse/list';
import Creance from '@private/order/creance/list';
import Users from '@private/user/list';
import UpdateUser from '@private/user/update';
import AddUser from '@private/user/add';
import ApiUrlUpdater from './ApiUrlUpdater';
import Statistics from '@private/stats/list';
import Expenses from './private/expense/expenses';
import AddExpense from './private/expense/add';
import CurrentExpenses from './private/expense/list';
import PrintServicesList from '@private/print-service/list';
import AddUpdatePrintService from '@private/print-service/add-update';
import PhotocopyOrders from '@private/photocopy/list';
import PrintingOrders from '@private/printing/list';
import CaisseModule from '@private/modules/CaisseModule';
import StockModule from '@private/modules/StockModule';
import DashboardModule from '@private/modules/DashboardModule';
import SettingsModule from '@private/modules/SettingsModule';
import NavigationModules from '@components/NavigationModules';
import ExpenseModule from './private/modules/ExpenseModule';

function App() {
  const location = useLocation();

  const navigate = useNavigate();

  useEffect(() => {
    nprogress.start();
    nprogress.done();
  }, [location]);

  const { currentUser, token } = useContext(AuthContext);

  const RequireAuth = ({ children }) => {
    const isAuthenticated = currentUser && token; 
    return currentUser ? children : <Navigate to="/sign-in" />;
  };

  const handleL = async () => {
    // if (currentUser.id != '') {
    //   navigate("/home");
    // }
  };

  useEffect(() => {
    handleL();
  }, [currentUser]);

  return (
    <>
      <Routes>

        {/* Page principale qui redirige vers NavigationModules */}
        <Route path="/dashboard" element={<RequireAuth><NavigationModules/></RequireAuth>} />
        
        {/* Routes des modules */}
        <Route path="/dashboard/caisse" element={<RequireAuth><CaisseModule/></RequireAuth>} />
        <Route path="/dashboard/stock" element={<RequireAuth><StockModule/></RequireAuth>} />
        <Route path="/dashboard/overview" element={<RequireAuth><DashboardModule/></RequireAuth>} />
        <Route path="/dashboard/settings" element={<RequireAuth><SettingsModule/></RequireAuth>} />
        <Route path="/dashboard/expenses" element={<RequireAuth><ExpenseModule/></RequireAuth>} />

        {/* Ancien dashboard pour compatibilité */}
        <Route path="/home" element={<RequireAuth><Dashboard/></RequireAuth>} />
        <Route path="/old-dashboard" element={<RequireAuth><Dashboard/></RequireAuth>} />

        <Route path="/categories" element={<RequireAuth><Category/></RequireAuth>} />
        <Route path="/category/edit/:categoryId/" element={<RequireAuth><AddUpdateCategory/></RequireAuth>} />
        <Route path="/category/new" element={<RequireAuth><AddUpdateCategory/></RequireAuth>} /> 

        <Route path="/products" element={<RequireAuth><Products/></RequireAuth>} />
        <Route path="/product/edit/:productId/" element={<RequireAuth><AddUpdateProduct/></RequireAuth>} />
        <Route path="/product/new" element={<RequireAuth><AddUpdateProduct/></RequireAuth>} />

        <Route path="/stats" element={<RequireAuth><Statistics/></RequireAuth>} />

        <Route path="/users" element={<RequireAuth><Users/></RequireAuth>} />
        <Route path="/user/new" element={<RequireAuth><AddUser/></RequireAuth>} />   
        <Route path="/users/edit/:userId/" element={<RequireAuth><UpdateUser/></RequireAuth>} />

        <Route path="/entries" element={<RequireAuth><CurrentEntries/></RequireAuth>} />
        <Route path="/entry/new" element={<RequireAuth><AddEntry/></RequireAuth>} />   

        <Route path="/expenses" element={<RequireAuth><CurrentExpenses/></RequireAuth>} />
        <Route path="/expense/new" element={<RequireAuth><AddExpense/></RequireAuth>} />

        <Route path="/print-services" element={<RequireAuth><PrintServicesList/></RequireAuth>} />
        <Route path="/print-service/new" element={<RequireAuth><AddUpdatePrintService/></RequireAuth>} />
        <Route path="/print-service/edit/:id" element={<RequireAuth><AddUpdatePrintService/></RequireAuth>} />

        <Route path="/photocopies" element={<RequireAuth><PhotocopyOrders/></RequireAuth>} />
        
        <Route path="/printing" element={<RequireAuth><PrintingOrders/></RequireAuth>} />

        <Route path="/user-orders" element={<RequireAuth><UsersOrders/></RequireAuth>} />
        <Route path="/caisse" element={<RequireAuth><Caisse/></RequireAuth>} />
        <Route path="/creance" element={<RequireAuth><Creance/></RequireAuth>} />
        <Route path="/orders/:userId/" element={<RequireAuth><Orders/></RequireAuth>} />

        {/* <Route path="/orders" element={<RequireAuth><Orders/></RequireAuth>} /> */}
        <Route path="/order/new" element={<RequireAuth><AddOrder/></RequireAuth>} />
        <Route path="/print-order" element={<RequireAuth><PrintOrder/></RequireAuth>} />
        <Route path="/print-orders" element={<RequireAuth><PrintOrders/></RequireAuth>} />

        <Route path="/help" element={<Help/>} />

        <Route path="/password/edit" element={<RequireAuth><ChangePassword/></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><Profile/></RequireAuth>} />

        <Route path="/forget-password" element={<ForgetPassword/>} />
        <Route path="/sign-in" element={<SignIn/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="/" element={<SignIn/>} />

        <Route path="/config" element={<ApiUrlUpdater/>} />
      </Routes>
    </>
  );
}

export default App
