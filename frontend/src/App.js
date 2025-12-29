import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import { initAuthFromStorage } from './api/api';
import Home from './pages/Home';
import Login from './pages/Login';
import Family from './pages/Family';
import Member from './pages/Member';
import Profile from './pages/Profile';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import CreateFamily from './pages/CreateFamily';
import FamilyDetail from './pages/FamilyDetail';
import FamilyEdit from './pages/FamilyEdit';
import MemberForm from './pages/MemberForm';
import Permissions from './pages/Permissions';
import FamilyConnections from './pages/FamilyConnections';
import MemberConnections from './pages/MemberConnections';
import CaseTree from './pages/CaseTree';
import NearbyFamilies from './pages/NearbyFamilies';
import Screens from './pages/Screens';

const App = () => {
  useEffect(() => {
    initAuthFromStorage();
  }, []);

  return (
    <div className="app-shell">
      <Header />
      <main className="app-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/screens" element={<Screens />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/family" element={<Family />} />
            <Route path="/family/create" element={<CreateFamily />} />
            <Route path="/family/:id" element={<FamilyDetail />} />
            <Route path="/family/:id/edit" element={<FamilyEdit />} />
            <Route path="/member" element={<Member />} />
            <Route path="/member/create" element={<MemberForm />} />
            <Route path="/member/:id" element={<Member />} />
            <Route path="/member/:id/edit" element={<MemberForm mode="edit" />} />
            <Route path="/permissions" element={<Permissions />} />
            <Route path="/connections/family" element={<FamilyConnections />} />
            <Route path="/connections/member" element={<MemberConnections />} />
            <Route path="/case/:caseId" element={<CaseTree />} />
            <Route path="/nearby" element={<NearbyFamilies />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
};

export default App;
