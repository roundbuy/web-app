import React, { useState } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { CountryProvider } from './context/CountryContext';
import { HelmetProvider } from 'react-helmet-async';
import AppRoutes from './routes/AppRoutes';
import CountrySelectorModal from './components/modals/CountrySelectorModal';
import KYCRequiredModal from './components/modals/KYCRequiredModal';
import ScrollToTop from './components/common/ScrollToTop';
import './App.css';

// Inner component so it can access AuthContext for KYC modal
const AppInner = () => {
    const { user } = useAuth();
    const [kycDismissed, setKycDismissed] = useState(false);

    return (
        <>
            <AppRoutes />
            <CountrySelectorModal />
            {!kycDismissed && (
                <KYCRequiredModal user={user} onDismiss={() => setKycDismissed(true)} />
            )}
        </>
    );
};

function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <FavoritesProvider>
          <CountryProvider>
            <Router>
              <ScrollToTop />
              <AppInner />
            </Router>
          </CountryProvider>
        </FavoritesProvider>
      </AuthProvider>
    </HelmetProvider>
  );
}

export default App;

