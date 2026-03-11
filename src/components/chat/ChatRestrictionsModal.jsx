import React from 'react';
import { X } from 'lucide-react';
import './ChatRestrictionsModal.css';

const ChatRestrictionsModal = ({ visible, onClose }) => {
    if (!visible) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-container" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header">
                    <h2 className="modal-title">Chat Safety & Restrictions</h2>
                    <button className="close-button" onClick={onClose}>
                        <X size={24} color="#1a1a1a" />
                    </button>
                </div>

                {/* Content */}
                <div className="modal-content">
                    <p className="disclaimer-text">
                        <span className="bold-text">Important: Keep Your Conversations Safe</span>
                    </p>

                    <p className="disclaimer-text">
                        To protect all users, our chat system is monitored and certain types of content are restricted. Please follow these guidelines to ensure a safe and positive experience for everyone.
                    </p>

                    <p className="disclaimer-text">
                        <span className="bold-text">🚫 Prohibited Content:</span>
                    </p>

                    <p className="bullet-point">
                        • <span className="bold-text">No Phone Numbers:</span> Do not share phone numbers, mobile numbers, or any direct contact information
                    </p>
                    <p className="bullet-point">
                        • <span className="bold-text">No Email Addresses:</span> Sharing email addresses is not permitted
                    </p>
                    <p className="bullet-point">
                        • <span className="bold-text">No External Links:</span> Do not share links to external websites, social media, or messaging apps
                    </p>
                    <p className="bullet-point">
                        • <span className="bold-text">No Personal Addresses:</span> Never share your home address or exact location
                    </p>
                    <p className="bullet-point">
                        • <span className="bold-text">No Payment Details:</span> Do not share bank account numbers, credit card information, or payment app details
                    </p>

                    <p className="disclaimer-text">
                        <span className="bold-text">⚠️ Content Moderation:</span>
                    </p>

                    <p className="bullet-point">• All messages are automatically scanned for prohibited content</p>
                    <p className="bullet-point">• Messages containing restricted information will be blocked</p>
                    <p className="bullet-point">• Repeated violations may result in account suspension</p>
                    <p className="bullet-point">• We use AI and human moderation to ensure compliance</p>

                    <p className="disclaimer-text">
                        <span className="bold-text">✅ Safe Communication Practices:</span>
                    </p>

                    <p className="bullet-point">• Use only the in-app messaging system for all communications</p>
                    <p className="bullet-point">• Arrange meetings in public, well-lit locations</p>
                    <p className="bullet-point">• Use the "Pick Up Exchange" feature to schedule safe meetups</p>
                    <p className="bullet-point">• Report suspicious behavior or messages immediately</p>
                    <p className="bullet-point">• Never send money before inspecting the item in person</p>

                    <p className="disclaimer-text">
                        <span className="bold-text">🔒 Why These Restrictions Exist:</span>
                    </p>

                    <p className="disclaimer-text">
                        These rules protect you from scams, fraud, and privacy violations. By keeping all communication within the app, we can:
                    </p>

                    <p className="bullet-point">• Monitor for fraudulent activity</p>
                    <p className="bullet-point">• Provide evidence in case of disputes</p>
                    <p className="bullet-point">• Protect your personal information</p>
                    <p className="bullet-point">• Ensure accountability for all users</p>

                    <p className="disclaimer-text">
                        <span className="bold-text">📞 How to Arrange Meetups:</span>
                    </p>

                    <p className="disclaimer-text">
                        Instead of sharing phone numbers, use our "Pick Up Exchange" feature to:
                    </p>

                    <p className="bullet-point">• Schedule a meeting time and date</p>
                    <p className="bullet-point">• Choose a safe, public meeting location</p>
                    <p className="bullet-point">• Get notifications and reminders</p>
                    <p className="bullet-point">• Keep a record of the transaction</p>

                    <p className="disclaimer-text">
                        <span className="bold-text">🚨 Report Violations:</span>
                    </p>

                    <p className="disclaimer-text">
                        If someone asks you to move the conversation off-platform or share personal information, please report them immediately using the report button.
                    </p>

                    <p className="disclaimer-text">
                        By using our chat system, you agree to follow these guidelines and understand that violations may result in account restrictions or termination.
                    </p>
                </div>

                {/* Footer Button */}
                <div className="modal-footer">
                    <button className="accept-button" onClick={onClose}>
                        I Understand
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatRestrictionsModal;
