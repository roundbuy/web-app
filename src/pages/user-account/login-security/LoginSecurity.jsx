import React, { useState } from 'react';
import { useTranslation } from '../../../context/TranslationContext';
import { useAuth } from '../../../context/AuthContext';
import userService from '../../../services/userService';
import { ChevronRight, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import './LoginSecurity.css';

const LoginSecurity = () => {
    const { t } = useTranslation();
    const { user, updateUser } = useAuth();
    const [currentView, setCurrentView] = useState('menu'); // 'menu', 'username', 'password'
    
    // --- Username State ---
    const [newUsername, setNewUsername] = useState(user?.username || '');
    const [isSavingUsername, setIsSavingUsername] = useState(false);
    
    // --- Password State ---
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSavingPassword, setIsSavingPassword] = useState(false);

    // --- Handlers ---
    const handleSaveUsername = async () => {
        if (!newUsername.trim()) {
            alert('Username cannot be empty');
            return;
        }
        
        try {
            setIsSavingUsername(true);
            const response = await userService.updateUserProfile({ username: newUsername });
            if (response.success) {
                if (updateUser) {
                    updateUser({ ...user, username: newUsername });
                }
                alert(t('account.username_success', 'Username updated successfully.'));
                setCurrentView('menu');
            } else {
                throw new Error(response.message || 'Failed to update username');
            }
        } catch (error) {
            console.error('Error updating username:', error);
            alert(error.message || t('account.username_error', 'Failed to update username.'));
        } finally {
            setIsSavingUsername(false);
        }
    };

    const handleSavePassword = async () => {
        if (!oldPassword || !newPassword || !confirmPassword) {
            alert('All fields are required');
            return;
        }
        if (newPassword !== confirmPassword) {
            alert('New passwords do not match');
            return;
        }
        
        try {
            setIsSavingPassword(true);
            const response = await userService.changePassword({
                oldPassword,
                newPassword,
            });
            
            if (response.success) {
                alert(t('account.password_success', 'Password changed successfully.'));
                setOldPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setCurrentView('menu');
            } else {
                throw new Error(response.message || 'Failed to change password');
            }
        } catch (error) {
            console.error('Error changing password:', error);
            alert(error.message || t('account.password_error', 'Failed to change password.'));
        } finally {
            setIsSavingPassword(false);
        }
    };

    // --- Renderers ---
    if (currentView === 'username') {
        return (
            <div className="ls-subview-container">
                <button className="ls-back-btn" onClick={() => setCurrentView('menu')}>
                    <ArrowLeft size={20} />
                    <span>Back</span>
                </button>
                <h3 className="ls-view-title">{t('account.edit_username', 'Edit Username')}</h3>
                
                <div className="ls-form-group">
                    <label>{t('account.new_username', 'New Username')}</label>
                    <input 
                        type="text" 
                        className="ls-input"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder={t('account.enter_username', 'Enter new username')}
                    />
                    <p className="ls-helper-text">
                        Your username must be unique and can contain letters, numbers, and underscores.
                    </p>
                </div>
                
                <button 
                    className="btn-ls-save" 
                    onClick={handleSaveUsername}
                    disabled={isSavingUsername}
                >
                    {isSavingUsername ? <><Loader2 size={18} className="spinner" /> Saving...</> : 'Save Username'}
                </button>
            </div>
        );
    }

    if (currentView === 'password') {
        return (
            <div className="ls-subview-container">
                <button className="ls-back-btn" onClick={() => setCurrentView('menu')}>
                    <ArrowLeft size={20} />
                    <span>Back</span>
                </button>
                <h3 className="ls-view-title">{t('account.change_password', 'Change Password')}</h3>
                
                <div className="ls-form-group">
                    <label>{t('account.old_password', 'Old Password')}</label>
                    <div className="ls-password-wrapper">
                        <input 
                            type={showOldPassword ? "text" : "password"}
                            className="ls-input ls-pwd-input"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                            placeholder={t('account.enter_old_password', 'Enter old password')}
                        />
                        <button className="ls-eye-btn" onClick={() => setShowOldPassword(!showOldPassword)}>
                            {showOldPassword ? <EyeOff size={20} color="#6b7280" /> : <Eye size={20} color="#6b7280" />}
                        </button>
                    </div>
                </div>

                <div className="ls-form-group">
                    <label>{t('account.new_password', 'New Password')}</label>
                    <div className="ls-password-wrapper">
                        <input 
                            type={showNewPassword ? "text" : "password"}
                            className="ls-input ls-pwd-input"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder={t('account.enter_new_password', 'Enter new password')}
                        />
                        <button className="ls-eye-btn" onClick={() => setShowNewPassword(!showNewPassword)}>
                            {showNewPassword ? <EyeOff size={20} color="#6b7280" /> : <Eye size={20} color="#6b7280" />}
                        </button>
                    </div>
                </div>

                <div className="ls-form-group">
                    <label>{t('account.confirm_password', 'Confirm Password')}</label>
                    <div className="ls-password-wrapper">
                        <input 
                            type={showConfirmPassword ? "text" : "password"}
                            className="ls-input ls-pwd-input"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder={t('account.confirm_new_password', 'Confirm new password')}
                        />
                        <button className="ls-eye-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                            {showConfirmPassword ? <EyeOff size={20} color="#6b7280" /> : <Eye size={20} color="#6b7280" />}
                        </button>
                    </div>
                </div>

                <button 
                    className="btn-ls-save" 
                    onClick={handleSavePassword}
                    disabled={isSavingPassword}
                >
                    {isSavingPassword ? <><Loader2 size={18} className="spinner" /> Saving...</> : 'Save Password'}
                </button>
            </div>
        );
    }

    // Default Menu View
    return (
        <div className="login-security-container">
            <h3 className="ls-section-heading">Authentication</h3>
            <div className="ls-menu-section">
                <button
                    className="ls-menu-item"
                    onClick={() => setCurrentView('username')}
                >
                    <div className="ls-item-left">
                        <span className="ls-item-title">{t('account.username', 'Username')}</span>
                        <span className="ls-item-subtitle">{user?.username || 'Not set'}</span>
                    </div>
                    <ChevronRight size={20} className="ls-item-icon" />
                </button>

                <button
                    className="ls-menu-item"
                    onClick={() => setCurrentView('password')}
                >
                    <div className="ls-item-left">
                        <span className="ls-item-title">{t('account.password', 'Password')}</span>
                        <span className="ls-item-subtitle">********</span>
                    </div>
                    <ChevronRight size={20} className="ls-item-icon" />
                </button>
            </div>
        </div>
    );
};

export default LoginSecurity;
