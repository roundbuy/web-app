import React from 'react';
import MainLayout from '../../layouts/MainLayout';
import Footer from '../../components/layout/Footer';
import './InfoPages.css';

const InfoLayout = ({ title, subtitle, footerTitle, children }) => {
    return (
        <MainLayout hideFooter={true}>
            <div className="info-page-wrapper">
                <div className="info-page-header-container">
                    <div className="container">
                        <header className="info-main-header">
                            <h1>{title}</h1>
                            {subtitle && <p className="info-subtitle">{subtitle}</p>}
                        </header>
                    </div>
                </div>

                <main className="info-main-body">
                    <div className="container">
                        {children}
                    </div>
                </main>

                {footerTitle && (
                    <div className="info-bottom-banner">
                        <div className="container">
                            <p>{footerTitle}</p>
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </MainLayout>
    );
};

export default InfoLayout;
