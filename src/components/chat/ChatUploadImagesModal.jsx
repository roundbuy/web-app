import React, { useState, useEffect } from 'react';
import { X, Camera, Send, Loader2 } from 'lucide-react';
import { getMyAdvertisement, updateAdvertisement, uploadImages } from '../../services/advertisementService';
import messagingService from '../../services/messagingService';
import './ChatUploadImagesModal.css';

const ChatUploadImagesModal = ({ visible, onClose, advertisementId, conversationId }) => {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (visible && advertisementId) {
            loadAdvertisement();
        }
    }, [visible, advertisementId]);

    const loadAdvertisement = async () => {
        setLoading(true);
        try {
            const res = await getMyAdvertisement(advertisementId);
            if (res.success && res.advertisement) {
                let parsedImages = [];
                try {
                    if (typeof res.advertisement.images === 'string') {
                        parsedImages = JSON.parse(res.advertisement.images);
                    } else if (Array.isArray(res.advertisement.images)) {
                        parsedImages = res.advertisement.images;
                    }
                } catch (e) { console.error('Error parsing images', e); }
                setImages(parsedImages || []);
            }
        } catch (error) {
            console.error('Failed to load advertisement:', error);
            alert('Could not load product details.');
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setSaving(true);
        try {
            // 1. Upload the image to our server to get the URL
            const uploadResponse = await uploadImages(files);
            if (uploadResponse.success && uploadResponse.data?.images?.length > 0) {
                const newImageUrl = uploadResponse.data.images[0];
                const updatedImages = [...images, newImageUrl];

                // 2. Update the advertisement with the new list of images
                await updateAdvertisement(advertisementId, { images: JSON.stringify(updatedImages) });

                // 3. Update local state
                setImages(updatedImages);
            } else {
                throw new Error('Upload failed');
            }
        } catch (error) {
            console.error('Image upload error:', error);
            alert('Could not upload the image.');
        } finally {
            setSaving(false);
            e.target.value = null; // reset file input
        }
    };

    const handleRemoveImage = async (indexToRemove) => {
        if (!window.confirm("Are you sure you want to remove this image?")) return;

        setSaving(true);
        try {
            const updatedImages = images.filter((_, idx) => idx !== indexToRemove);
            await updateAdvertisement(advertisementId, { images: JSON.stringify(updatedImages) });
            setImages(updatedImages);
        } catch (error) {
            console.error('Failed to remove image:', error);
            alert('Could not remove the image.');
        } finally {
            setSaving(false);
        }
    };

    const sendToBuyer = async () => {
        setSaving(true);
        try {
            let activeConvId = conversationId;

            if (!activeConvId) {
                const messageResponse = await messagingService.sendMessage({
                    advertisement_id: advertisementId,
                    message: '[PRODUCT_IMAGES_UPDATE]'
                });
                if (messageResponse.data && messageResponse.data.success) {
                    activeConvId = messageResponse.data.conversation_id;
                }
            } else {
                await messagingService.sendMessage({
                    conversation_id: activeConvId,
                    advertisement_id: advertisementId,
                    message: '[PRODUCT_IMAGES_UPDATE]'
                });
            }

            onClose(true); // pass true to indicate a refresh is needed
        } catch (error) {
            console.error('Failed to send notification:', error);
            alert('Could not send notification to buyer.');
        } finally {
            setSaving(false);
        }
    };

    const getImageUrl = (url) => {
        if (!url) return 'https://placehold.co/150x150';
        if (url.startsWith('http')) return url;
        return `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${url.startsWith('/') ? url : '/' + url}`;
    };

    if (!visible) return null;

    return (
        <div className="modal-overlay" onClick={() => !saving && onClose()}>
            <div className="chat-upload-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Product Images</h2>
                    <button className="close-button" onClick={() => !saving && onClose()}>
                        <X size={24} color="#1a1a1a" />
                    </button>
                </div>

                {loading ? (
                    <div className="upload-loading-area">
                        <Loader2 className="spinner" size={32} />
                    </div>
                ) : (
                    <div className="modal-content">
                        <p className="disclaimer-text">
                            Upload additional images so the buyer can inspect the item. These images will be added to your product listing.
                        </p>

                        <div className="upload-gallery-grid">
                            {images.map((item, index) => (
                                <div key={index} className="upload-image-wrapper">
                                    <img src={getImageUrl(item)} alt={`Product ${index}`} className="upload-thumbnail" />
                                    {!saving && (
                                        <button className="remove-image-btn" onClick={() => handleRemoveImage(index)}>
                                            <X size={16} color="#ffffff" />
                                        </button>
                                    )}
                                </div>
                            ))}

                            <label className={`add-image-box ${saving ? 'disabled' : ''}`}>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden-file-input"
                                    onChange={handleFileSelect}
                                    disabled={saving}
                                />
                                {saving ? (
                                    <Loader2 className="spinner" size={24} color="#001C64" />
                                ) : (
                                    <>
                                        <Camera size={32} color="#001C64" />
                                        <span className="add-image-text">Add Image</span>
                                    </>
                                )}
                            </label>
                        </div>
                    </div>
                )}

                <div className="modal-footer">
                    <button className="send-buyer-btn" onClick={sendToBuyer} disabled={saving || loading}>
                        {saving ? 'Sending...' : 'Send link to Buyer'}
                        {!saving && <Send size={18} className="send-icon" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatUploadImagesModal;
