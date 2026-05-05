import React, { useState } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { CreditCard, Plus, Trash2, Check } from 'lucide-react';
import './BillingPayments.css';

const BillingPayments = () => {
    const { t } = useTranslation();
    
    const [savedCards, setSavedCards] = useState([
        {
            id: 1,
            lastFour: '3251',
            expiryMonth: '12',
            expiryYear: '25',
            country: 'United Kingdom',
            zip: '',
            brand: 'visa' // mastercard, visa, amex
        },
    ]);
    
    const [showAddCard, setShowAddCard] = useState(false);
    const [saveCardFuture, setSaveCardFuture] = useState(false);

    const [newCard, setNewCard] = useState({
        cardNumber: '',
        expiryDate: '',
        cvc: '',
        country: 'United Kingdom',
        zip: '',
    });

    const handleRemoveCard = (cardId) => {
        if (window.confirm(t('account.confirm_remove_card', 'Are you sure you want to remove this card?'))) {
            setSavedCards(savedCards.filter(card => card.id !== cardId));
        }
    };

    const handleAddCardSubmit = (e) => {
        e.preventDefault();
        
        // Basic spoof logic to simulate saving a card securely
        if (!newCard.cardNumber || !newCard.expiryDate || !newCard.cvc) {
            alert(t('account.fill_card_details', 'Please fill in all card details.'));
            return;
        }

        const newCardData = {
            id: Date.now(),
            lastFour: newCard.cardNumber.slice(-4) || '0000',
            expiryMonth: newCard.expiryDate.split('/')[0] || '12',
            expiryYear: newCard.expiryDate.split('/')[1] || '99',
            country: newCard.country,
            zip: newCard.zip,
            brand: 'unknown'
        };

        if (saveCardFuture) {
            setSavedCards([...savedCards, newCardData]);
        }
        
        // Reset form
        setNewCard({
            cardNumber: '',
            expiryDate: '',
            cvc: '',
            country: 'United Kingdom',
            zip: '',
        });
        setSaveCardFuture(false);
        setShowAddCard(false);
        alert(t('account.card_added_success', 'Card processed successfully.'));
    };

    // --- Renderers ---
    if (showAddCard) {
        return (
            <div className="bp-container">
                <div className="bp-header-flex">
                    <h3 className="bp-section-title">{t('account.choose_payment', 'Choose a payment method')}</h3>
                    <button className="bp-cancel-btn" onClick={() => setShowAddCard(false)}>Cancel</button>
                </div>
                
                <p className="bp-subtitle">{t('account.pay_using', 'Pay using')}</p>
                
                <div className="bp-payment-icons">
                    <div className="bp-pay-icon"><CreditCard size={24} color="#111827" /></div>
                    <div className="bp-pay-icon"><div className="brand-mc"></div></div>
                    <div className="bp-pay-icon"><div className="brand-visa">Visa</div></div>
                </div>

                <form onSubmit={handleAddCardSubmit} className="bp-form">
                    <div className="bp-form-group">
                        <label>{t('account.card_info', 'Card information')}</label>
                        <div className="bp-input-wrapper">
                            <input 
                                type="text" 
                                className="bp-input" 
                                placeholder={t('account.card_number', 'Card number')}
                                value={newCard.cardNumber}
                                onChange={(e) => setNewCard({...newCard, cardNumber: e.target.value})}
                                maxLength={19}
                            />
                            <CreditCard size={20} className="bp-input-icon" />
                        </div>
                    </div>

                    <div className="bp-row-inputs">
                        <input 
                            type="text" 
                            className="bp-input bp-half" 
                            placeholder={t('account.mm_yy', 'MM/YY')}
                            value={newCard.expiryDate}
                            onChange={(e) => setNewCard({...newCard, expiryDate: e.target.value})}
                            maxLength={5}
                        />
                        <input 
                            type="text" 
                            className="bp-input bp-half" 
                            placeholder={t('account.cvc', 'CVC')}
                            value={newCard.cvc}
                            onChange={(e) => setNewCard({...newCard, cvc: e.target.value})}
                            maxLength={4}
                        />
                    </div>

                    <div className="bp-form-group mt-16">
                        <label>{t('account.country_region', 'Country or region')}</label>
                        <select 
                            className="bp-input"
                            value={newCard.country}
                            onChange={(e) => setNewCard({...newCard, country: e.target.value})}
                        >
                            <option value="United Kingdom">United Kingdom</option>
                            <option value="United States">United States</option>
                            <option value="Canada">Canada</option>
                            <option value="Australia">Australia</option>
                        </select>
                    </div>

                    <div className="bp-form-group">
                        <label>{t('account.zip', 'ZIP')}</label>
                        <input 
                            type="text" 
                            className="bp-input" 
                            placeholder={t('account.enter_zip', 'Enter ZIP')}
                            value={newCard.zip}
                            onChange={(e) => setNewCard({...newCard, zip: e.target.value})}
                        />
                    </div>

                    <label className="bp-checkbox-wrapper">
                        <div className={`bp-checkbox ${saveCardFuture ? 'checked' : ''}`}>
                            {saveCardFuture && <Check size={14} color="#fff" strokeWidth={3} />}
                        </div>
                        <input 
                            type="checkbox" 
                            hidden 
                            checked={saveCardFuture} 
                            onChange={() => setSaveCardFuture(!saveCardFuture)} 
                        />
                        <span>{t('account.save_for_future', 'Save for future RoundBuy payments')}</span>
                    </label>

                    <button type="submit" className="bp-btn-primary mt-16">
                        {t('account.continue', 'Continue')}
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="bp-container">
            <h3 className="bp-section-title">{t('account.my_payment_method', 'My Payment method')}</h3>

            {savedCards.length === 0 ? (
                <div className="bp-empty-state">
                    <CreditCard size={48} color="#d1d5db" strokeWidth={1} />
                    <p>{t('account.no_cards', "You don't have any cards saved")}</p>
                    <button className="bp-btn-primary" onClick={() => setShowAddCard(true)}>
                        <Plus size={18} />
                        {t('account.add_new_card', 'Add New Card')}
                    </button>
                </div>
            ) : (
                <div className="bp-cards-list">
                    {savedCards.map(card => (
                        <div key={card.id} className="bp-saved-card">
                            <div className="bp-card-header">
                                <div className="bp-card-brand">
                                    <CreditCard size={24} color="#4b5563" />
                                    <span className="bp-card-dots">•••• •••• •••• {card.lastFour}</span>
                                </div>
                                <button className="bp-btn-remove" onClick={() => handleRemoveCard(card.id)}>
                                    <Trash2 size={18} />
                                </button>
                            </div>
                            
                            <div className="bp-card-details">
                                <div className="bp-detail-col">
                                    <span className="bp-detail-label">{t('account.expiry', 'Expiry date')}</span>
                                    <span className="bp-detail-value">{card.expiryMonth}/{card.expiryYear}</span>
                                </div>
                                <div className="bp-detail-col">
                                    <span className="bp-detail-label">{t('account.country', 'Country')}</span>
                                    <span className="bp-detail-value">{card.country}</span>
                                </div>
                            </div>
                            
                            <p className="bp-card-notice">
                                {t('account.card_saved_notice', 'This card has been saved for future RoundBuy payments.')}
                            </p>
                        </div>
                    ))}
                    
                    <button className="bp-btn-outline" onClick={() => setShowAddCard(true)}>
                        <Plus size={18} />
                        {t('account.add_new_card', 'Add New Card')}
                    </button>
                </div>
            )}
        </div>
    );
};

export default BillingPayments;
