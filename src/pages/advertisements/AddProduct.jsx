import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Select from 'react-select';
import { Camera, Image as ImageIcon, Plus, X } from 'lucide-react';
import advertisementService from '../../services/advertisementService';
import './AddProduct.css';

const customSelectStyles = {
    control: (provided) => ({
        ...provided,
        padding: '4px',
        borderRadius: '8px',
        borderColor: '#ddd',
        boxShadow: 'none',
        '&:hover': { borderColor: '#111' }
    }),
    option: (provided, state) => ({
        ...provided,
        backgroundColor: state.isSelected ? '#001C64' : (state.isFocused ? '#f5f5f5' : '#fff'),
        color: state.isSelected ? '#fff' : '#111',
        cursor: 'pointer'
    })
};

const AddProduct = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // Form data
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        displayTime: '60days',
        referralCode: '',
        images: [], // File objects
        existingImages: [], // URLs for edit mode
        category_id: '',
        subcategory_id: '',
        activity_id: '',
        price: '',
        condition_id: '',
        gender_id: '',
        location_ids: [],
        age_id: '',
        size_type: 'not_applicable',
        size_id: '',
        dim_length: '',
        dim_width: '',
        dim_height: '',
        dim_unit: 'cm',
        color_id: ''
    });

    const [filterOptions, setFilterOptions] = useState(null);
    const [userLocations, setUserLocations] = useState([]);
    const [showLocationModal, setShowLocationModal] = useState(false);

    const fileInputRef = useRef(null);
    const cameraInputRef = useRef(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [filtersRes, locsRes] = await Promise.all([
                    advertisementService.getFilters(),
                    advertisementService.getUserLocations()
                ]);
                
                if (filtersRes.success) setFilterOptions(filtersRes.data);
                if (locsRes.success) setUserLocations(locsRes.data.locations || []);

                if (isEdit) {
                    const adRes = await advertisementService.getMyAdvertisement(id);
                    if (adRes.success) {
                        const ad = adRes.data.advertisement;
                        setFormData({
                            title: ad.title || '',
                            description: ad.description || '',
                            displayTime: ad.display_duration_days === 60 ? '60days' : 'continuous',
                            referralCode: '',
                            images: [],
                            existingImages: ad.images || [],
                            category_id: ad.category_id || '',
                            subcategory_id: ad.subcategory_id || '',
                            activity_id: ad.activity_id || '',
                            price: ad.price || '',
                            condition_id: ad.condition_id || '',
                            gender_id: ad.gender_id || '',
                            location_ids: ad.locations?.map(l => l.id) || [],
                            age_id: ad.age_id || '',
                            size_type: ad.dim_length ? 'dimensions' : (ad.size_id ? 'clothing' : 'not_applicable'),
                            size_id: ad.size_id || '',
                            dim_length: ad.dim_length || '',
                            dim_width: ad.dim_width || '',
                            dim_height: ad.dim_height || '',
                            dim_unit: ad.dim_unit || 'cm',
                            color_id: ad.color_id || ''
                        });
                    }
                } else if (locsRes.data?.locations?.length > 0) {
                    const defaultLoc = locsRes.data.locations.find(l => l.is_default) || locsRes.data.locations[0];
                    setFormData(prev => ({ ...prev, location_ids: [defaultLoc.id] }));
                }
            } catch (err) {
                console.error("Error loading form data", err);
                setError("Failed to load necessary data");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id, isEdit]);

    const handleChange = (field, value) => {
        setFormData(prev => {
            const upd = { ...prev, [field]: value };
            if (field === 'category_id') upd.subcategory_id = '';
            if (field === 'size_type') {
                if (value !== 'clothing') upd.size_id = '';
                if (value !== 'dimensions') {
                    upd.dim_length = ''; upd.dim_width = ''; upd.dim_height = '';
                }
            }
            return upd;
        });
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        
        const currentCount = formData.images.length + formData.existingImages.length;
        const slotsAvailable = 3 - currentCount;
        
        if (slotsAvailable <= 0) {
            alert('Maximum of 3 images allowed.');
            return;
        }

        const filesToAdd = files.slice(0, slotsAvailable);
        const validFiles = filesToAdd.filter(f => f.size <= 300 * 1024);
        
        if (validFiles.length < filesToAdd.length) {
            alert('Some images exceed the 300kb limit and were skipped.');
        }

        if (validFiles.length > 0) {
            setFormData(prev => ({ ...prev, images: [...prev.images, ...validFiles] }));
        }
        
        // Reset input
        e.target.value = '';
    };

    const removeImage = (index, isExisting = false) => {
        setFormData(prev => {
            if (isExisting) {
                const newExisting = [...prev.existingImages];
                newExisting.splice(index, 1);
                return { ...prev, existingImages: newExisting };
            } else {
                const newImages = [...prev.images];
                newImages.splice(index, 1);
                return { ...prev, images: newImages };
            }
        });
    };

    const validateStep = () => {
        if (step === 1) {
            if (!formData.title || !formData.description) return "Title and description required";
            if (formData.images.length + formData.existingImages.length === 0) return "At least 1 image required";
        }
        if (step === 2) {
            if (!formData.category_id || !formData.activity_id || !formData.price || !formData.condition_id || !formData.gender_id || formData.location_ids.length === 0) {
                return "All fields are required";
            }
        }
        if (step === 3) {
            if (!formData.age_id || !formData.color_id) return "Age and color required";
            if (formData.size_type === 'clothing' && !formData.size_id) return "Size required";
            if (formData.size_type === 'dimensions' && (!formData.dim_length || !formData.dim_width || !formData.dim_height)) return "Dimensions required";
        }
        return null;
    };

    const nextStep = () => {
        const err = validateStep();
        if (err) { alert(err); return; }
        window.scrollTo(0,0);
        setStep(s => s + 1);
    };

    const prevStep = () => {
        window.scrollTo(0,0);
        setStep(s => s - 1);
    }

    const handleSubmit = async () => {
        try {
            setSubmitting(true);
            let finalImageUrls = [...formData.existingImages];

            if (formData.images.length > 0) {
                const upRes = await advertisementService.uploadImages(formData.images);
                if (upRes.success) {
                    finalImageUrls = [...finalImageUrls, ...upRes.data.images];
                } else {
                    throw new Error("Image upload failed");
                }
            }

            const payload = {
                title: formData.title,
                description: formData.description,
                images: finalImageUrls,
                category_id: formData.category_id,
                subcategory_id: formData.subcategory_id || null,
                activity_id: formData.activity_id,
                condition_id: formData.condition_id,
                gender_id: formData.gender_id,
                age_id: formData.age_id,
                color_id: formData.color_id,
                size_id: formData.size_type === 'clothing' ? formData.size_id : null,
                dim_length: formData.size_type === 'dimensions' ? formData.dim_length : null,
                dim_width: formData.size_type === 'dimensions' ? formData.dim_width : null,
                dim_height: formData.size_type === 'dimensions' ? formData.dim_height : null,
                dim_unit: formData.size_type === 'dimensions' ? formData.dim_unit : null,
                price: formData.price,
                location_ids: formData.location_ids,
                display_duration_days: formData.displayTime === '60days' ? 60 : null
            };

            let res;
            if (isEdit) {
                res = await advertisementService.updateAdvertisement(id, payload);
            } else {
                res = await advertisementService.createAdvertisement(payload);
            }

            if (res.success) {
                navigate(`/publish-ad/${res.data.advertisement.id}`);
            } else {
                alert(res.message || "Failed to save ad");
            }
        } catch (err) {
            console.error(err);
            alert("Error saving ad");
        } finally {
            setSubmitting(false);
        }
    };

    const getImageUrl = (path) => {
        if (!path) return '';
        if (path.startsWith('http')) return path;
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        return `${apiUrl}/uploads/${path.startsWith('/') ? path.substring(1) : path}`;
    };

    const formatSelectOptions = (arr) => arr?.map(item => ({ value: item.id, label: item.name })) || [];

    if (loading) return <div className="add-product-root" style={{padding:'40px',textAlign:'center'}}>Loading...</div>;
    if (error) return <div className="add-product-root" style={{padding:'40px',textAlign:'center',color:'red'}}>{error}</div>;

    const currentCategory = filterOptions?.categories?.find(c => c.id == formData.category_id);
    const selectedLocationsObjects = userLocations.filter(l => formData.location_ids.includes(l.id));
    
    // Calculate image slots
    const totalImages = formData.existingImages.length + formData.images.length;
    const emptySlotsCount = Math.max(0, 3 - totalImages);
    const emptySlots = Array.from({length: emptySlotsCount});

    return (
        <div className="add-product-root">
            <div className="add-product-container">
                <div className="wizard-header">
                    <button className="back-arrow" onClick={() => navigate(-1)}>&larr;</button>
                    <h1>{isEdit ? 'Update an Item' : 'List an Item'}</h1>
                    <div className="wizard-progress">
                        {[1,2,3,4].map(s => <div key={s} className={`progress-step ${s <= step ? 'active' : ''}`} />)}
                    </div>
                </div>

                <div className="wizard-content">
                    {step === 1 && (
                        <div className="step-content">
                            <h2 className="section-title">Choose images:</h2>
                            <p className="section-subtitle">Add max 3 x images with max picture size 300 kb</p>
                            
                            <div className="image-source-buttons">
                                <button className="source-btn" onClick={() => cameraInputRef.current?.click()}>
                                    <Camera size={18} /> Camera
                                </button>
                                <button className="source-btn" onClick={() => fileInputRef.current?.click()}>
                                    <ImageIcon size={18} /> Gallery
                                </button>
                                <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" style={{display:'none'}} onChange={handleImageChange} />
                                <input ref={fileInputRef} type="file" multiple accept="image/*" style={{display:'none'}} onChange={handleImageChange} />
                            </div>

                            <div className="image-slots-container">
                                {formData.existingImages.map((img, i) => (
                                    <div key={`ext-${i}`} className="image-slot filled">
                                        <img src={getImageUrl(img)} alt={`ad-${i}`} />
                                        <button className="remove-badge" onClick={() => removeImage(i, true)}><X size={12} strokeWidth={3}/></button>
                                    </div>
                                ))}
                                {formData.images.map((img, i) => (
                                    <div key={`new-${i}`} className="image-slot filled">
                                        <img src={URL.createObjectURL(img)} alt={`new-${i}`} />
                                        <button className="remove-badge" onClick={() => removeImage(i, false)}><X size={12} strokeWidth={3}/></button>
                                    </div>
                                ))}
                                {emptySlots.map((_, i) => (
                                    <div key={`empty-${i}`} className="image-slot empty" onClick={() => fileInputRef.current?.click()}>
                                        <Plus size={24} color="#ccc" />
                                    </div>
                                ))}
                            </div>
                            <p className="file-types">Allowed file types: .jpg, .jpeg, .png, .gif, .bmp, .webp</p>

                            <h2 className="section-title mt-4">Choose a title and description:</h2>
                            <div className="form-group">
                                <input type="text" className="gray-input" value={formData.title} onChange={e => handleChange('title', e.target.value)} placeholder="Ad title" />
                            </div>
                            <div className="form-group">
                                <textarea rows="3" className="gray-input" value={formData.description} onChange={e => handleChange('description', e.target.value)} placeholder="Description" />
                                <small className="input-hint">Enter description max 300 words</small>
                            </div>

                            <h2 className="section-title mt-4">Referral Code (Optional):</h2>
                            <div className="form-group">
                                <input type="text" className="gray-input" value={formData.referralCode} onChange={e => handleChange('referralCode', e.target.value)} placeholder="Enter referral code" />
                            </div>

                            <h2 className="section-title mt-4">Choose display time:</h2>
                            <div className="segmented-control">
                                <button 
                                    className={`segment-btn ${formData.displayTime === '60days' ? 'active' : ''}`}
                                    onClick={() => handleChange('displayTime', '60days')}
                                >
                                    60 days
                                </button>
                                <button 
                                    className={`segment-btn ${formData.displayTime === 'continuous' ? 'active' : ''}`}
                                    onClick={() => handleChange('displayTime', 'continuous')}
                                >
                                    Continuous
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="step-content">
                            <h2 className="section-title large">Choose filters:</h2>
                            <div className="form-group">
                                <label>Category *</label>
                                <Select 
                                    styles={customSelectStyles}
                                    options={formatSelectOptions(filterOptions?.categories)}
                                    value={formatSelectOptions(filterOptions?.categories).find(o => o.value == formData.category_id) || null}
                                    onChange={opt => handleChange('category_id', opt.value)}
                                    placeholder="Select a category"
                                    isSearchable
                                />
                            </div>
                            {currentCategory?.subcategories?.length > 0 && (
                                <div className="form-group">
                                    <label>Subcategory *</label>
                                    <Select 
                                        styles={customSelectStyles}
                                        options={formatSelectOptions(currentCategory.subcategories)}
                                        value={formatSelectOptions(currentCategory.subcategories).find(o => o.value == formData.subcategory_id) || null}
                                        onChange={opt => handleChange('subcategory_id', opt.value)}
                                        placeholder="Select a subcategory"
                                        isSearchable
                                    />
                                </div>
                            )}
                            <div className="form-group">
                                <label>Activity *</label>
                                <Select 
                                    styles={customSelectStyles}
                                    options={formatSelectOptions(filterOptions?.activities)}
                                    value={formatSelectOptions(filterOptions?.activities).find(o => o.value == formData.activity_id) || null}
                                    onChange={opt => handleChange('activity_id', opt.value)}
                                    placeholder="Select activity type"
                                    isSearchable
                                />
                            </div>
                            <div className="form-group">
                                <label>Price *</label>
                                <input type="number" min="0" className="gray-input box-style" value={formData.price} onChange={e => handleChange('price', e.target.value)} placeholder="Enter price (£)" />
                            </div>
                            <div className="form-group">
                                <label>Condition *</label>
                                <Select 
                                    styles={customSelectStyles}
                                    options={formatSelectOptions(filterOptions?.conditions)}
                                    value={formatSelectOptions(filterOptions?.conditions).find(o => o.value == formData.condition_id) || null}
                                    onChange={opt => handleChange('condition_id', opt.value)}
                                    placeholder="Select condition"
                                    isSearchable
                                />
                            </div>
                            <div className="form-group">
                                <label>Gender *</label>
                                <Select 
                                    styles={customSelectStyles}
                                    options={formatSelectOptions(filterOptions?.genders)}
                                    value={formatSelectOptions(filterOptions?.genders).find(o => o.value == formData.gender_id) || null}
                                    onChange={opt => handleChange('gender_id', opt.value)}
                                    placeholder="Select gender"
                                    isSearchable
                                />
                            </div>
                            
                            <div className="location-section">
                                <label>Choose location: *</label>
                                {selectedLocationsObjects.length > 0 ? (
                                    <div className="location-card">
                                        <div className="loc-info">
                                            <h4>
                                                {selectedLocationsObjects[0].name}
                                                {selectedLocationsObjects.length > 1 && ` (+${selectedLocationsObjects.length - 1} more)`}
                                            </h4>
                                            <p>{selectedLocationsObjects[0].street ? `${selectedLocationsObjects[0].street} ` : ''}{selectedLocationsObjects[0].city}, {selectedLocationsObjects[0].country}</p>
                                        </div>
                                        <button className="loc-change-btn" onClick={() => setShowLocationModal(true)}>Change</button>
                                    </div>
                                ) : (
                                    <div className="location-card">
                                        <div className="loc-info">
                                            <h4>No location selected</h4>
                                        </div>
                                        <button className="loc-change-btn" onClick={() => setShowLocationModal(true)}>Select</button>
                                    </div>
                                )}
                                <button className="loc-show-all" onClick={() => setShowLocationModal(true)}>
                                    Show all locations ({userLocations.length}) &rarr;
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="step-content">
                            <h2 className="section-title large">Choose rest of the filters:</h2>
                            <div className="form-group">
                                <label>Age *</label>
                                <Select 
                                    styles={customSelectStyles}
                                    options={formatSelectOptions(filterOptions?.ages)}
                                    value={formatSelectOptions(filterOptions?.ages).find(o => o.value == formData.age_id) || null}
                                    onChange={opt => handleChange('age_id', opt.value)}
                                    placeholder="Select age group"
                                    isSearchable
                                />
                            </div>
                            <div className="form-group">
                                <label>Size Type *</label>
                                <Select 
                                    styles={customSelectStyles}
                                    options={[
                                        {value:'not_applicable', label:'Not Applicable'},
                                        {value:'clothing', label:'Clothing Size'},
                                        {value:'dimensions', label:'Dimensions (HxWxL)'}
                                    ]}
                                    value={{
                                        value: formData.size_type, 
                                        label: formData.size_type === 'clothing' ? 'Clothing Size' : (formData.size_type === 'dimensions' ? 'Dimensions (HxWxL)' : 'Not Applicable')
                                    }}
                                    onChange={opt => handleChange('size_type', opt.value)}
                                    isSearchable={false}
                                />
                            </div>
                            {formData.size_type === 'clothing' && (
                                <div className="form-group">
                                    <label>Size *</label>
                                    <Select 
                                        styles={customSelectStyles}
                                        options={formatSelectOptions(filterOptions?.sizes)}
                                        value={formatSelectOptions(filterOptions?.sizes).find(o => o.value == formData.size_id) || null}
                                        onChange={opt => handleChange('size_id', opt.value)}
                                        placeholder="Select size"
                                        isSearchable
                                    />
                                </div>
                            )}
                            {formData.size_type === 'dimensions' && (
                                <div className="form-group">
                                    <label>Dimensions (H x W x L) *</label>
                                    <div className="dimensions-row">
                                        <input type="number" className="gray-input dim-input" placeholder="H" value={formData.dim_height} onChange={e => handleChange('dim_height', e.target.value)} />
                                        <span className="dim-x">x</span>
                                        <input type="number" className="gray-input dim-input" placeholder="W" value={formData.dim_width} onChange={e => handleChange('dim_width', e.target.value)} />
                                        <span className="dim-x">x</span>
                                        <input type="number" className="gray-input dim-input" placeholder="L" value={formData.dim_length} onChange={e => handleChange('dim_length', e.target.value)} />
                                        <div className="dim-unit-display">{formData.dim_unit}</div>
                                    </div>
                                </div>
                            )}
                            <div className="form-group">
                                <label>Color *</label>
                                <Select 
                                    styles={customSelectStyles}
                                    options={formatSelectOptions(filterOptions?.colors)}
                                    value={formatSelectOptions(filterOptions?.colors).find(o => o.value == formData.color_id) || null}
                                    onChange={opt => handleChange('color_id', opt.value)}
                                    placeholder="Select color"
                                    isSearchable
                                />
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="step-content">
                            <h2 className="section-title large">Preview and Check</h2>
                            <div className="preview-card">
                                <div className="preview-image-container">
                                    {formData.existingImages.length > 0 ? (
                                        <img src={getImageUrl(formData.existingImages[0])} alt="ad" className="preview-main-img" />
                                    ) : formData.images.length > 0 ? (
                                        <img src={URL.createObjectURL(formData.images[0])} alt="ad" className="preview-main-img" />
                                    ) : (
                                        <div className="preview-no-img">No Image</div>
                                    )}
                                </div>
                                <div className="preview-header">
                                    <div>
                                        <h3 className="preview-title">{formData.title || 'Untitled Ad'}</h3>
                                        <span className="preview-display-time">Display Time: {formData.displayTime === '60days' ? '60 days' : 'Continuous'}</span>
                                    </div>
                                    <div className="preview-price-badge">£{formData.price || '0.00'}</div>
                                </div>
                                
                                <div className="preview-section">
                                    <h4>Description</h4>
                                    <p>{formData.description || 'No description provided.'}</p>
                                </div>
                                
                                <div className="preview-section">
                                    <h4>Advertisement Details</h4>
                                    <div className="preview-details-grid">
                                        <div className="detail-item">
                                            <span className="detail-label">Category:</span>
                                            <span className="detail-value">{currentCategory?.name || '-'}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Location(s):</span>
                                            <span className="detail-value">{selectedLocationsObjects.length > 0 ? selectedLocationsObjects.map(l => l.name).join(', ') : '-'}</span>
                                        </div>
                                        {/* Simplified preview details for brevity, replicates mobile app details */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="wizard-footer">
                        {step > 1 ? (
                            <button className="btn-secondary" onClick={prevStep} disabled={submitting}>Back</button>
                        ) : <div></div>}
                        
                        {step < 4 ? (
                            <button className="btn-primary" onClick={nextStep}>Continue</button>
                        ) : (
                            <button className="btn-primary" onClick={handleSubmit} disabled={submitting}>
                                {submitting ? 'Saving...' : (isEdit ? 'Update Ad' : 'Save The Ad')}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Location Selection Modal */}
            {showLocationModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Select Locations</h3>
                            <button className="modal-close" onClick={() => setShowLocationModal(false)}><X size={20}/></button>
                        </div>
                        <div className="modal-body">
                            {userLocations.map(loc => {
                                const isSelected = formData.location_ids.includes(loc.id);
                                return (
                                    <div 
                                        key={loc.id} 
                                        className={`location-list-item ${isSelected ? 'selected' : ''}`}
                                        onClick={() => {
                                            setFormData(prev => {
                                                const ids = prev.location_ids;
                                                return {
                                                    ...prev,
                                                    location_ids: ids.includes(loc.id) ? ids.filter(i => i !== loc.id) : [...ids, loc.id]
                                                };
                                            });
                                        }}
                                    >
                                        <div className="loc-list-info">
                                            <h4>{loc.name}</h4>
                                            <p>{loc.street} {loc.city}, {loc.country}</p>
                                            {loc.is_default && <span className="default-badge">Default</span>}
                                        </div>
                                        <div className="radio-circle">
                                            {isSelected && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="modal-footer">
                            <button className="btn-primary w-100" onClick={() => setShowLocationModal(false)}>Confirm ({formData.location_ids.length})</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AddProduct;
