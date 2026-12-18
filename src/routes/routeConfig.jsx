// src/routes/routeConfig.jsx
/* eslint-disable react-refresh/only-export-components -- route table, not a component module (lazy() pages are declared here) */
import { lazy } from 'react';
import Home from '../pages/Home';
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const Shop = lazy(() => import('../pages/Shop'));
const ProductDetail = lazy(() => import('../pages/ProductDetail'));
const Cart = lazy(() => import('../pages/Cart'));
const Checkout = lazy(() => import('../pages/Checkout'));
const Orders = lazy(() => import('../pages/Orders'));
const OrderDetail = lazy(() => import('../pages/OrderDetail'));
const Profile = lazy(() => import('../pages/Profile'));
const Wishlist = lazy(() => import('../pages/Wishlist'));
const Policy = lazy(() => import('../pages/Policy'));
const BecomeSeller = lazy(() => import('../pages/BecomeSeller'));
const SellerDashboard = lazy(() => import('../pages/SellerDashboard'));
const MyProducts = lazy(() => import('../pages/MyProducts'));
const AdminOverview = lazy(() => import('../pages/admin/AdminOverview'));
const AdminUsers = lazy(() => import('../pages/admin/AdminUsers'));
const AdminSellers = lazy(() => import('../pages/admin/AdminSellers'));
const AdminProducts = lazy(() => import('../pages/admin/AdminProducts'));
const AdminCategories = lazy(() => import('../pages/admin/AdminCategories'));
const AdminCoupons = lazy(() => import('../pages/admin/AdminCoupons'));
const AdminBanners = lazy(() => import('../pages/admin/AdminBanners'));
const SellerOrders = lazy(() => import('../pages/SellerOrders'));
const Deals = lazy(() => import('../pages/Deals'));
const SearchResults = lazy(() => import('../pages/SearchResults'));
const About = lazy(() => import('../pages/About'));
const Contact = lazy(() => import('../pages/Contact'));
const AdminMessages = lazy(() => import('../pages/admin/AdminMessages'));
const NotFound = lazy(() => import('../pages/NotFound'));
const NotAuthorized = lazy(() => import('../pages/NotAuthorized'));
import ProtectedRoute from '../components/auth/ProtectedRoute';

const routeConfig = [
  { path: '/', element: <Home /> },
  { path: '/login', element: <Login />, layout: 'auth' },
  { path: '/register', element: <Register />, layout: 'auth' },
  { path: '/shop', element: <Shop /> },
  { path: '/products/:id', element: <ProductDetail /> },
  { path: '/cart', element: <Cart /> },
  { path: '/checkout', element: <Checkout /> },
  { path: '/orders', element: <Orders /> },
  { path: '/orders/:id', element: <OrderDetail /> },
  { path: '/profile', element: <Profile /> },
  { path: '/wishlist', element: <Wishlist /> },
  { path: '/become-seller', element: <BecomeSeller /> },
  { path: '/not-authorized', element: <NotAuthorized /> },

  {
    path: '/seller/dashboard',
    element: <ProtectedRoute requiredRole="ROLE_SELLER"><SellerDashboard /></ProtectedRoute>,
  },
  {
    path: '/seller/products',
    element: <ProtectedRoute requiredRole="ROLE_SELLER"><MyProducts /></ProtectedRoute>,
  },
  {
    path: '/seller/orders',
    element: <ProtectedRoute requiredRole="ROLE_SELLER"><SellerOrders /></ProtectedRoute>,
  },

  {
    path: '/admin',
    element: <ProtectedRoute requiredRole="ROLE_ADMIN"><AdminOverview /></ProtectedRoute>,
  },
  {
    path: '/admin/users',
    element: <ProtectedRoute requiredRole="ROLE_ADMIN"><AdminUsers /></ProtectedRoute>,
  },
  {
    path: '/admin/sellers',
    element: <ProtectedRoute requiredRole="ROLE_ADMIN"><AdminSellers /></ProtectedRoute>,
  },
  {
    path: '/admin/products',
    element: <ProtectedRoute requiredRole="ROLE_ADMIN"><AdminProducts /></ProtectedRoute>,
  },
  {
    path: '/admin/categories',
    element: <ProtectedRoute requiredRole="ROLE_ADMIN"><AdminCategories /></ProtectedRoute>,
  },
  {
    path: '/admin/coupons',
    element: <ProtectedRoute requiredRole="ROLE_ADMIN"><AdminCoupons /></ProtectedRoute>,
  },
  {
    path: '/admin/banners',
    element: <ProtectedRoute requiredRole="ROLE_ADMIN"><AdminBanners /></ProtectedRoute>,
  },
  {
    path: '/admin/messages',
    element: <ProtectedRoute requiredRole="ROLE_ADMIN"><AdminMessages /></ProtectedRoute>,
  },

  { path: '/deals', element: <Deals /> },
  { path: '/search', element: <SearchResults /> },
  { path: '/about', element: <About /> },
  { path: '/contact', element: <Contact /> },
  { path: '/policy/:slug', element: <Policy /> },

  // must stay last: anything that matched nothing above
  { path: '*', element: <NotFound /> },
];

export default routeConfig;