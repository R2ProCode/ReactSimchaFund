import React from 'react';

const GiftArtwork = () => (
    <svg className="gift-artwork" viewBox="0 0 360 210" aria-hidden="true">
        <defs>
            <linearGradient id="giftFront" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#e7a563" /><stop offset="1" stopColor="#c96c4e" />
            </linearGradient>
            <linearGradient id="giftSide" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#b75d48" /><stop offset="1" stopColor="#924a40" />
            </linearGradient>
        </defs>
        <g fill="none" stroke="#e9c58d" opacity=".28">
            <ellipse cx="201" cy="112" rx="146" ry="74" transform="rotate(-15 201 112)" />
            <ellipse cx="201" cy="112" rx="166" ry="91" transform="rotate(-15 201 112)" />
            <ellipse cx="201" cy="112" rx="185" ry="108" transform="rotate(-15 201 112)" />
        </g>
        <g stroke="#f3d7a6" strokeWidth="2" strokeLinejoin="round">
            <path d="M105 101 L215 117 L215 187 L105 169 Z" fill="url(#giftFront)" />
            <path d="M215 117 L279 86 L279 155 L215 187 Z" fill="url(#giftSide)" />
            <path d="M100 89 L164 60 L285 77 L218 109 Z" fill="#e9af76" />
            <path d="M100 89 L218 109 L218 124 L100 104 Z" fill="#db875f" />
            <path d="M218 109 L285 77 L285 92 L218 124 Z" fill="#b7654d" />
            <path d="M144 96 L161 99 L161 178 L144 175 Z" fill="#f2d49a" />
            <path d="M144 96 L210 67 L227 70 L161 99 Z" fill="#f2d49a" />
            <path d="M185 72 C155 65 143 43 156 37 C169 30 186 49 190 70 C194 45 213 28 226 35 C241 45 216 67 190 73" fill="#eac58b" />
            <path d="M185 72 C175 57 163 50 157 45 M192 70 C207 52 218 44 226 40" fill="none" />
        </g>
        <g fill="#f3d7a6">
            <path d="M78 46 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3 Z" />
            <path d="M297 26 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z" />
            <circle cx="57" cy="119" r="3" /><circle cx="315" cy="126" r="3" />
        </g>
    </svg>
);

const DashboardHero = ({ eyebrow, title, description, actions }) => (
    <section className="dashboard-hero">
        <div className="hero-copy">
            <p className="hero-eyebrow"><span />{eyebrow}</p>
            <h2>{title}</h2>
            <p className="hero-description">{description}</p>
            <div className="hero-actions">{actions}</div>
        </div>
        <GiftArtwork />
    </section>
);

export default DashboardHero;
