import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { useAuth } from '../../../context/AuthContext';
import userService from '../../../services/userService';
import { Camera, User as UserIcon, Loader2, Info } from 'lucide-react';
import SuggestionsFooter from '../../../components/common/SuggestionsFooter';
import './PersonalInformation.css';

const PersonalInformation = () => {
    const { t } = useTranslation();
    const { user, updateUser } = useAuth();
    
    const [isEditMode, setIsEditMode] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    
    const [profileImage, setProfileImage] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        billingAddress: '',
    });

    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            setIsLoading(true);
            const response = await userService.getUserProfile();

            if (response.success && response.data) {
                const userData = response.data;
                setFormData({
                    name: userData.full_name || '',
                    email: userData.email || '',
                    phone: userData.phone || '',
                    billingAddress: userData.billing_address || '',
                });
                setProfileImage(userData.profile_image || null);
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
            alert(t('account.fetch_error', 'Failed to load user information. Please try again.'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageClick = () => {
        if (!isUploadingImage) {
            fileInputRef.current?.click();
        }
    };

    const handleFileChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            setIsUploadingImage(true);
            
            const formDataPayload = new FormData();
            formDataPayload.append('profile_image', file);

            const response = await userService.updateProfileImage(formDataPayload);

            if (response.success) {
                setProfileImage(response.data.profile_image);
                if (updateUser) {
                    updateUser({ ...user, profile_image: response.data.profile_image });
                }
                alert(t('account.image_success', 'Profile picture updated successfully!'));
            } else {
                throw new Error(response.message || 'Failed to upload image');
            }
        } catch (error) {
            console.error('Error uploading image:', error);
            alert(error.message || t('account.image_error', 'Failed to upload profile picture. Please try again.'));
        } finally {
            setIsUploadingImage(false);
            // Reset input so same file can be selected again
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleSave = async () => {
        try {
            setIsSaving(true);

            const updateData = {
                full_name: formData.name,
                phone: formData.phone,
                billing_address: formData.billingAddress,
            };

            const response = await userService.updateUserProfile(updateData);

            if (response.success) {
                alert(t('account.save_success', 'Your information has been updated successfully.'));
                setIsEditMode(false);
                if (updateUser) {
                    updateUser({ ...user, full_name: formData.name, phone: formData.phone });
                }
            } else {
                throw new Error(response.message || 'Failed to update profile');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            alert(error.message || t('account.save_error', 'Failed to update your information. Please try again.'));
        } finally {
            setIsSaving(false);
        }
    };

    const updateField = (field, value) => {
        setFormData({ ...formData, [field]: value });
    };

    // Helper for Full Image URL since backend usually sends relative paths
    const getFullImageUrl = (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${apiUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    };

    if (isLoading) {
        return (
            <div className="settings-loading-state">
                <Loader2 className="spinner" size={32} />
                <p>{t('account.loading_info', 'Loading your information...')}</p>
            </div>
        );
    }

    return (
        <div className="personal-info-container">
            {/* Hidden File Input */}
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/jpeg, image/png, image/webp" 
                style={{ display: 'none' }} 
            />

            {/* Profile Image Section */}
            <div className="pi-image-section">
                <div 
                    className={`pi-image-wrapper ${isUploadingImage ? 'uploading' : ''}`}
                    onClick={handleImageClick}
                >
                    {profileImage ? (
                        <img src={getFullImageUrl(profileImage)} alt="Profile" className="pi-image-preview" />
                    ) : (
                        <div className="pi-image-placeholder">
                            <UserIcon size={48} color="#9ca3af" />
                        </div>
                    )}
                    
                    <div className="pi-camera-badge">
                        {isUploadingImage ? (
                            <Loader2 size={16} color="#fff" className="spinner" />
                        ) : (
                            <Camera size={16} color="#fff" />
                        )}
                    </div>
                </div>
                <p className="pi-image-hint">{t('account.tap_to_change', 'Tap to change profile picture')}</p>
            </div>

            {/* Form Fields */}
            <div className="pi-form-wrapper">
                <div className="pi-form-group">
                    <label>{t('account.your_name', 'Your Name')}</label>
                    <input 
                        type="text" 
                        className={`pi-input ${!isEditMode ? 'disabled' : ''}`}
                        value={formData.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        disabled={!isEditMode}
                        placeholder={t('account.enter_name', 'Enter your name')}
                    />
                </div>

                <div className="pi-form-group">
                    <label>{t('account.email_address', 'Email address')}</label>
                    <input 
                        type="email" 
                        className={`pi-input ${!isEditMode ? 'disabled' : ''}`}
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        disabled={!isEditMode}
                        placeholder={t('account.enter_email', 'Enter your email')}
                    />
                </div>

                <div className="pi-form-group">
                    <label>{t('account.phone_number', 'Phone number')}</label>
                    <input 
                        type="tel" 
                        className={`pi-input ${!isEditMode ? 'disabled' : ''}`}
                        value={formData.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        disabled={!isEditMode}
                        placeholder={t('account.enter_phone', 'Enter your phone number')}
                    />
                </div>

                <div className="pi-form-group">
                    <label>{t('account.billing_address', 'Billing address')}</label>
                    <textarea 
                        className={`pi-input pi-textarea ${!isEditMode ? 'disabled' : ''}`}
                        value={formData.billingAddress}
                        onChange={(e) => updateField('billingAddress', e.target.value)}
                        disabled={!isEditMode}
                        placeholder={t('account.enter_billing', 'Enter your billing address')}
                        rows={3}
                    />
                </div>
            </div>

            {/* Info Box */}
            <div className="pi-info-box">
                <Info size={20} color="#6b7280" className="pi-info-icon" />
                <p>
                    {t('account.billing_note', "Please note! The billing address is only used for billing, and it is not shared at the service with other users, and it's neither centre-point nor product location address.")}
                </p>
            </div>

            {/* Action Buttons */}
            <div className="pi-actions">
                {isEditMode ? (
                    <button 
                        className="btn-pi-save" 
                        onClick={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? (
                            <>
                                <Loader2 size={18} className="spinner" />
                                Saving...
                            </>
                        ) : (
                            'Save changes'
                        )}
                    </button>
                ) : (
                    <button 
                        className="btn-pi-edit" 
                        onClick={() => setIsEditMode(true)}
                    >
                        Edit Information
                    </button>
                )}
            </div>

            <SuggestionsFooter sourceRoute="PersonalInformation" />
        </div>
    );
};

export default PersonalInformation;
