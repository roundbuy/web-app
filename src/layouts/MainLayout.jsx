import React from 'react';
import TopHeader from '../components/layout/TopHeader';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const MainLayout = ({ children, hideFooter = false }) => {
    return (
        <div className="main-layout" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <TopHeader />
            <Navbar />
            <main style={{ flex: 1 }}>{children}</main>
            {!hideFooter && <Footer />}
        </div>
    );
};

export default MainLayout;
