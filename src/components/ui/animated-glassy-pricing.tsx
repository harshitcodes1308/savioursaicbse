'use client';

import { useEffect, useRef, useState } from 'react';
import { EBOOK_BUNDLE_FEATURES, EBOOK_BUNDLE_VALUE } from '@/lib/ebook-access';

// ─── WebGL Shader Background ─────────────────────────────────

// Shader removed for light theme

// ─── Pricing Card ─────────────────────────────────────────────

export interface PricingCardProps {
  planName: string;
  description: string;
  price: string;
  priceSymbol: string;
  billingLabel: string;
  savingsLabel?: string;
  features: string[];
  buttonText: string;
  buttonVariant: 'primary' | 'secondary';
  isPopular: boolean;
  discountedPrice?: string;
  discountPct?: number;
  creatorName?: string;
  originalPrice?: string;
  onClick?: () => void;
}

function PricingCard({
  planName,
  description,
  price,
  priceSymbol,
  billingLabel,
  savingsLabel,
  features,
  buttonText,
  buttonVariant,
  isPopular,
  discountedPrice,
  discountPct,
  creatorName,
  originalPrice,
  onClick,
}: PricingCardProps) {
  const [hovered, setHovered] = useState(false);
  const hasDiscount = !!discountedPrice && !!discountPct;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#FFFFFF',
        border: isPopular
          ? '2px solid var(--brand-blue)'
          : '1px solid var(--border)',
        borderRadius: '20px',
        padding: '32px 28px',
        position: 'relative',
        overflow: 'hidden',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: isPopular
          ? '0 12px 32px rgba(45,129,247,0.12)'
          : hovered
          ? '0 12px 32px rgba(0,0,0,0.06)'
          : '0 4px 12px rgba(0,0,0,0.03)',
        transition: 'all 350ms cubic-bezier(0.16,1,0.3,1)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {isPopular && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 20,
            background: 'var(--brand-blue)',
            color: '#FFFFFF',
            fontFamily: 'var(--font-display)',
            letterSpacing: '0.08em',
            fontSize: '10px',
            fontWeight: 700,
            textTransform: 'uppercase',
            padding: '5px 14px 6px',
            borderRadius: '0 0 8px 8px',
          }}
        >
          Most Popular
        </div>
      )}

      {/* Plan name */}
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '13px',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          marginBottom: '16px',
          fontWeight: 700,
        }}
      >
        {planName}
      </div>

      {/* Price */}
      {hasDiscount ? (
        <div style={{ marginBottom: '4px' }}>
          {/* Creator discount badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '3px 10px', borderRadius: 100, marginBottom: 6,
            background: 'var(--green-light)',
            border: '1px solid var(--green-border)',
            fontFamily: 'var(--font-body)', fontSize: 11, fontWeight: 600,
            color: 'var(--brand-green)', letterSpacing: '0.02em',
          }}>
            🎉 {discountPct}% off via {creatorName}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: 20,
              color: 'var(--text-muted)', fontWeight: 700,
              textDecoration: 'line-through', opacity: 0.6,
            }}>
              {priceSymbol}{price}
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--brand-green)', fontWeight: 700 }}>{priceSymbol}</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 48, color: 'var(--brand-green)', fontWeight: 700, lineHeight: 1 }}>{discountedPrice}</span>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '4px', flexWrap: 'wrap' }}>
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: '20px',
            color: 'var(--text-primary)', fontWeight: 700,
          }}>
            {priceSymbol}
          </span>
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: '52px',
            color: 'var(--text-primary)', fontWeight: 700, lineHeight: 1,
          }}>
            {price}
          </span>
          {originalPrice && (
            <span style={{
              fontFamily: 'var(--font-body)', fontSize: '24px',
              color: 'var(--brand-green)', fontWeight: 700, textDecoration: 'line-through', marginLeft: '4px'
            }}>
              {originalPrice}
            </span>
          )}
        </div>
      )}

      {/* Billing label */}
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '13px',
          color: 'var(--text-muted)',
          marginBottom: savingsLabel ? '8px' : '12px',
        }}
      >
        {billingLabel}
      </div>

      {/* Savings label */}
      {savingsLabel && (
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '12px',
            color: 'var(--brand-green)',
            marginBottom: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            background: 'var(--green-light)',
            padding: '3px 10px',
            borderRadius: '100px',
            width: 'fit-content',
            fontWeight: 500,
          }}
        >
          {savingsLabel}
        </div>
      )}

      {/* Description */}
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
          color: 'var(--text-secondary)',
          lineHeight: 1.5,
          marginBottom: '20px',
          margin: '0 0 20px',
        }}
      >
        {description}
      </p>

      {/* Divider */}
      <div
        style={{
          borderTop: '1px solid var(--border)',
          marginBottom: '16px',
        }}
      />

      {/* Features */}
      <ul
        style={{
          listStyle: 'none',
          padding: 0,
          margin: '0 0 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          flex: 1,
        }}
      >
        {features.map((f) => (
          <li
            key={f}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
            }}
          >
            <span style={{ color: 'var(--brand-blue)', flexShrink: 0, marginTop: '1px' }}>
              ✓
            </span>
            {f}
          </li>
        ))}
      </ul>

      {/* Button */}
      <button
        onClick={onClick}
        style={{
          width: '100%',
          padding: '13px 24px',
          borderRadius: '100px',
          fontFamily: 'var(--font-display)',
          fontSize: '15px',
          letterSpacing: '0.03em',
          cursor: 'pointer',
          transition: 'all 200ms ease',
          ...(buttonVariant === 'primary'
            ? {
                background: 'var(--brand-blue)',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 600,
              }
            : {
                background: 'transparent',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
                fontWeight: 500,
              }),
        }}
        onMouseOver={(e) => {
          if (buttonVariant === 'primary') {
            e.currentTarget.style.filter = 'brightness(1.1)';
          } else {
            e.currentTarget.style.borderColor = 'var(--brand-blue)';
            e.currentTarget.style.color = 'var(--brand-blue)';
          }
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.filter = 'none';
          if (buttonVariant !== 'primary') {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.color = 'var(--text-primary)';
          }
        }}
      >
        {buttonText}
      </button>
    </div>
  );
}

// ─── Pricing Page ─────────────────────────────────────────────

type PlanKey = 'FREE' | 'PRO' | 'BUNDLE';

const savioursPlans: (PricingCardProps & { key: PlanKey })[] = [
  {
    key: 'FREE',
    planName: 'Free',
    description: 'Start your prep without spending a rupee.',
    price: '0',
    priceSymbol: '₹',
    billingLabel: 'forever',
    features: ['Dashboard', 'Smart Planner', 'Monthly Mission', 'Study Flow', 'Competency Practice', 'Focus Mode', 'Free e-book previews'],
    buttonText: 'Get Started Free',
    buttonVariant: 'secondary',
    isPopular: false,
  },
  {
    key: 'PRO',
    planName: 'Pro',
    description: 'Every study tool, until your boards end.',
    price: '99',
    priceSymbol: '₹',
    billingLabel: 'one-time',
    features: [
      'Everything in Free',
      'Customise Test',
      'ChronoScroll',
      'Date Battle Arena',
      'Access until boards end',
    ],
    buttonText: 'Get Pro',
    buttonVariant: 'primary',
    isPopular: false,
  },
  {
    key: 'BUNDLE',
    planName: 'Sidekick Bundle',
    description: 'Pro plus the full Sidekick e-book library.',
    price: '299',
    priceSymbol: '₹',
    billingLabel: 'one-time',
    savingsLabel: `₹${EBOOK_BUNDLE_VALUE} if bought separately`,
    features: EBOOK_BUNDLE_FEATURES,
    buttonText: 'Get the Bundle',
    buttonVariant: 'primary',
    isPopular: true,
  },
];

interface AnimatedGlassyPricingProps {
  isMobile: boolean;
  onSelectPlan: (plan: PlanKey) => void;
  userName?: string;
}

export default function AnimatedGlassyPricing({
  isMobile,
  onSelectPlan,
  userName,
}: AnimatedGlassyPricingProps) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        overflowY: 'auto',
        zIndex: 1000,
        background: 'var(--bg-base, #FFFFFF)',
      }}
    >
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1060px',
          width: '100%',
          margin: 'auto 0',
          padding: isMobile ? '24px 16px' : '48px 32px',
          animation: 'fadeIn 600ms ease-out both',
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: isMobile ? '32px' : '48px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            textAlign: 'center',
            marginBottom: '8px',
            lineHeight: 1.1,
          }}
        >
          Choose your <span style={{ color: 'var(--brand-blue)' }}>plan</span>
          {userName ? `, ${userName.split(' ')[0]}` : ''}
        </h1>

        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: isMobile ? '14px' : '16px',
            color: 'var(--text-secondary)',
            textAlign: 'center',
            marginBottom: isMobile ? '32px' : '48px',
          }}
        >
          One-time payments. No subscriptions, no autopay.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
            gap: isMobile ? '16px' : '20px',
            marginBottom: '32px',
            alignItems: 'start',
          }}
        >
          {savioursPlans.map(({ key, ...plan }, i) => (
            <div key={key} style={{ animation: `slideInUp 0.5s ease-out ${i * 100}ms both` }}>
              <PricingCard {...plan} onClick={() => onSelectPlan(key)} />
            </div>
          ))}
        </div>

        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '11px',
            color: 'var(--text-muted)',
            textAlign: 'center',
            opacity: 0.8,
          }}
        >
          Secure payment via Razorpay. One-time payment, no subscriptions.
        </p>
      </div>
    </div>
  );
}
