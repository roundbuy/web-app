import React from 'react';
import { Helmet } from 'react-helmet-async';

/**
 * SEOSchema Component
 * Renders JSON-LD structured data and meta tags for SEO
 * 
 * @param {string} type - 'Organization' or 'Product' or 'General'
 * @param {object} data - The data to include in the schema and meta tags
 */
const SEOSchema = ({ type, data }) => {
    const schemas = [];
    const siteName = "RoundBuy";
    const defaultTitle = "RoundBuy | Local Second-Hand Marketplace";
    const defaultDesc = "Buy and sell second-hand items around you. Save energy, cash, and time with RoundBuy's local community marketplace.";
    
    const title = data?.title ? `${data.title} | ${siteName}` : defaultTitle;
    const description = data?.description || defaultDesc;
    const url = window.location.href;
    const image = data?.images?.[0] || `${window.location.origin}/og-image.png`;

    if (type === 'Organization' || type === 'General') {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": siteName,
            "url": window.location.origin,
            "logo": `${window.location.origin}/logo.png`,
            "sameAs": [
                "https://facebook.com/roundbuy",
                "https://instagram.com/roundbuy",
                "https://twitter.com/roundbuy"
            ],
            "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+1-000-000-0000",
                "contactType": "customer service"
            }
        });

        schemas.push({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": siteName,
            "url": window.location.origin,
            "potentialAction": {
                "@type": "SearchAction",
                "target": {
                    "@type": "EntryPoint",
                    "urlTemplate": `${window.location.origin}/search?q={search_term_string}`
                },
                "query-input": "required name=search_term_string"
            }
        });
    } else if (type === 'Product' && data) {
        const productSchema = {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": data.title,
            "image": data.images || [],
            "description": data.description,
            "brand": {
                "@type": "Brand",
                "name": data.brand || siteName
            },
            "offers": {
                "@type": "Offer",
                "url": url,
                "priceCurrency": data.currency || "GBP",
                "price": data.price,
                "availability": "https://schema.org/InStock",
                "seller": {
                    "@type": "Organization",
                    "name": data.seller_name || "RoundBuy Seller"
                }
            }
        };

        if (data.rating) {
            productSchema.aggregateRating = {
                "@type": "AggregateRating",
                "ratingValue": data.rating,
                "reviewCount": data.reviewCount || 1
            };
        }

        schemas.push(productSchema);

        // Add Breadcrumb List
        schemas.push({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {
                    "@type": "ListItem",
                    "position": 1,
                    "name": "Home",
                    "item": window.location.origin
                },
                {
                    "@type": "ListItem",
                    "position": 2,
                    "name": data.category || "Products",
                    "item": `${window.location.origin}/search?category=${encodeURIComponent(data.category || '')}`
                },
                {
                    "@type": "ListItem",
                    "position": 3,
                    "name": data.title,
                    "item": url
                }
            ]
        });
    }

    return (
        <Helmet>
            {/* Standard Meta Tags */}
            <title>{title}</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={url} />

            {/* Open Graph Tags */}
            <meta property="og:type" content={type === 'Product' ? 'product' : 'website'} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={url} />
            <meta property="og:site_name" content={siteName} />
            <meta property="og:image" content={image} />

            {/* Twitter Tags */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={image} />

            {/* Structured Data */}
            {schemas.map((s, idx) => (
                <script key={idx} type="application/ld+json">
                    {JSON.stringify(s)}
                </script>
            ))}
        </Helmet>
    );
};

export default SEOSchema;
