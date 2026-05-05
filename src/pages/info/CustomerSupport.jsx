import React, { useState } from 'react';
import InfoLayout from './InfoLayout';
import './CustomerSupport.css';

const faqs = [
    {
        question: 'How do I buy an item on RoundBuy?',
        answer: `Browse or search for an item, then click "Make an offer" or "Buy" on the product page. You'll be guided through selecting delivery and completing payment securely.`,
    },
    {
        question: 'How do I list an item for sale?',
        answer: `Click "+ Add Product" from the top navigation. Fill in the details, add photos, set a price and your preferred delivery options, then publish.`,
    },
    {
        question: 'What payment methods are accepted?',
        answer: 'RoundBuy accepts major credit/debit cards via Stripe, as well as your RoundBuy Wallet balance.',
    },
    {
        question: 'How do I track my order?',
        answer: 'Go to Action Centre from your account menu. All active orders, deliveries and pickups are listed there with real-time status updates.',
    },
    {
        question: 'What if I have an issue with my purchase?',
        answer: 'Open the relevant transaction in your Action Centre and use the "Raise Issue" option. Our team mediates disputes and aims to resolve them within 3 business days.',
    },
    {
        question: 'How do I cancel or return an item?',
        answer: 'Contact the seller via in-app chat first. If no resolution is reached, raise a dispute through the Action Centre and our support team will step in.',
    },
    {
        question: 'Is my personal data safe?',
        answer: 'Yes. RoundBuy complies with GDPR and uses industry-standard encryption. Your data is never sold to third parties. See our Privacy Policy for full details.',
    },
];

const SupportChannel = ({ icon, title, description, action, actionLabel }) => (
    <div className="support-channel-card">
        <div className="support-channel-icon">{icon}</div>
        <div className="support-channel-body">
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
        {action && (
            <a href={action} className="support-channel-btn">{actionLabel}</a>
        )}
    </div>
);

const FaqItem = ({ question, answer }) => {
    const [open, setOpen] = useState(false);
    return (
        <div className={`faq-item ${open ? 'open' : ''}`}>
            <button className="faq-question" onClick={() => setOpen(!open)}>
                {question}
                <span className="faq-chevron">{open ? '−' : '+'}</span>
            </button>
            {open && <div className="faq-answer">{answer}</div>}
        </div>
    );
};

const CustomerSupport = () => (
    <InfoLayout
        title="Customer Support"
        subtitle="We're here to help. Find answers quickly or reach our team directly."
    >
        <div className="support-page">

            {/* Support Channels */}
            <section className="support-section">
                <h2 className="support-section-title">Get in Touch</h2>
                <div className="support-channels-grid">
                    <SupportChannel
                        icon="💬"
                        title="Live Chat"
                        description="Chat with a support agent directly from the app. Available Mon–Fri, 9am–6pm GMT."
                        action="/contact"
                        actionLabel="Start Chat"
                    />
                    <SupportChannel
                        icon="📧"
                        title="Email Support"
                        description="Send us a message and we'll respond within 24 hours on business days."
                        action="mailto:support@roundbuy.com"
                        actionLabel="Email Us"
                    />
                    <SupportChannel
                        icon="📞"
                        title="Phone Support"
                        description="Speak to our team for urgent matters. Available Mon–Fri, 10am–5pm GMT."
                        action="tel:+441234567890"
                        actionLabel="Call Us"
                    />
                    <SupportChannel
                        icon="📚"
                        title="Help Centre"
                        description="Browse our full knowledge base, guides, and how-to articles."
                        action="#faq"
                        actionLabel="Browse Articles"
                    />
                </div>
            </section>

            {/* Response Times */}
            <section className="support-section support-response-times">
                <h2 className="support-section-title">Response Times</h2>
                <div className="response-times-grid">
                    <div className="response-time-item">
                        <span className="response-time-badge green">Live</span>
                        <div className="response-time-label">Live Chat</div>
                        <div className="response-time-value">Under 2 minutes</div>
                    </div>
                    <div className="response-time-item">
                        <span className="response-time-badge blue">Fast</span>
                        <div className="response-time-label">Email</div>
                        <div className="response-time-value">Within 24 hours</div>
                    </div>
                    <div className="response-time-item">
                        <span className="response-time-badge purple">Urgent</span>
                        <div className="response-time-label">Phone</div>
                        <div className="response-time-value">Immediate</div>
                    </div>
                    <div className="response-time-item">
                        <span className="response-time-badge grey">Always</span>
                        <div className="response-time-label">Help Centre</div>
                        <div className="response-time-value">Self-service 24/7</div>
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="support-section" id="faq">
                <h2 className="support-section-title">Frequently Asked Questions</h2>
                <div className="faq-list">
                    {faqs.map((faq, i) => (
                        <FaqItem key={i} question={faq.question} answer={faq.answer} />
                    ))}
                </div>
            </section>

            {/* Escalation */}
            <section className="support-section support-escalation">
                <div className="escalation-box">
                    <h2>Still Need Help?</h2>
                    <p>If your issue hasn't been resolved through live chat or email, you can raise a formal complaint and our senior support team will personally review your case within 2 business days.</p>
                    <a href="mailto:complaints@roundbuy.com" className="btn-escalate">Raise a Complaint</a>
                </div>
            </section>

        </div>
    </InfoLayout>
);

export default CustomerSupport;
