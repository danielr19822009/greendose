import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/ClientDashboard';
import ClientOrders from './pages/ClientOrders';
import OperatorDashboard from './pages/OperatorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import CreateOrder from './pages/CreateOrder';
import OrderDetail from './pages/OrderDetail';
import Navbar from './components/Navbar';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <div className="container">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/client"
              element={
                <PrivateRoute role="client">
                  <ClientDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/client/orders"
              element={
                <PrivateRoute role="client">
                  <ClientOrders />
                </PrivateRoute>
              }
            />
            <Route
              path="/client/new-order"
              element={
                <PrivateRoute role="client">
                  <CreateOrder />
                </PrivateRoute>
              }
            />
            <Route
              path="/client/orders/:id"
              element={
                <PrivateRoute role="client">
                  <OrderDetail />
                </PrivateRoute>
              }
            />
            <Route
              path="/operator"
              element={
                <PrivateRoute role="operator">
                  <OperatorDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/operator/orders"
              element={
                <PrivateRoute role="operator">
                  <OperatorDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/operator/orders/:id"
              element={
                <PrivateRoute role="operator">
                  <OrderDetail />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <PrivateRoute role="admin">
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <PrivateRoute role="admin">
                  <AdminUsers />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/orders/:id"
              element={
                <PrivateRoute role="admin">
                  <OrderDetail />
                </PrivateRoute>
              }
            />
            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
