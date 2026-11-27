'use client';

import { motion } from 'motion/react';

type Voice = { name: string; meta: string; body: string };

const VOICES: Voice[] = [
  { name: 'Aarav S.', meta: 'Class X · 92%', body: 'It helped me score 85 and above in every subject.' },
  { name: 'Diya M.', meta: 'Class X · 88%', body: "I wasn't prepared and boards were coming. This AI made me productive and I didn't waste a single day." },
  { name: 'Kabir R.', meta: 'Class X · 90%', body: 'It gave me twisted questions which helped me tackle the same topics in a much harder way.' },
  { name: 'Ananya P.', meta: 'Class X · 95%', body: 'Helped me ace all my competency-based questions and MCQs. That section used to scare me.' },
  { name: 'Vivaan T.', meta: 'Class X · 87%', body: "They cleared all my doubts. Ask what didn't they help with instead." },
  { name: 'Sara K.', meta: 'Class X · 91%', body: 'The best part is the affordable price with so many features.' },
];

const row1 = VOICES.slice(0, 3);
const row2 = VOICES.slice(3);

function MarqueeRow({ items, reverse = false, isMobile = false, duration = 40 }: { items: Voice[], reverse?: boolean, isMobile?: boolean, duration?: number }) {
  const cardWidth = isMobile ? 300 : 420;

  return (
    <div
      style={{
        display: 'flex',
        gap: isMobile ? '16px' : '24px',
        width: 'max-content',
        animation: `scroll-horizontal ${duration}s linear infinite ${reverse ? 'reverse' : 'normal'}`,
        paddingLeft: isMobile ? '8px' : '12px',
        paddingRight: isMobile ? '8px' : '12px',
      }}
    >
      {[...items, ...items, ...items].map((v, index) => (
        <div
          key={`${v.name}-${index}`}
          style={{
            width: cardWidth,
            flexShrink: 0,
            borderRadius: '16px',
            boxShadow: '0 10px 30px -10px rgba(0,0,0,0.15)',
            backgroundColor: '#ffffff',
            border: '1px solid #DFE8F4',
            padding: isMobile ? '16px 18px' : '20px 24px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 32, height: 32, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(45,129,247,0.1)', color: '#2D81F7', fontWeight: 700, fontSize: 14 }}>{v.name[0]}</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1A1A1A' }}>{v.name}</div>
              <div style={{ fontSize: 12, color: '#70757A' }}>{v.meta}</div>
            </div>
          </div>
          <p style={{ margin: '12px 0 0', fontSize: isMobile ? 13 : 14, lineHeight: 1.55, color: '#2D3236' }}>{v.body}</p>
        </div>
      ))}
    </div>
  );
}

export default function ShuffleCards({
  onContinue,
  isMobile = false,
}: {
  onContinue: () => void;
  isMobile?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#F0F4F8',
      }}
    >
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scroll-horizontal {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(-33.333% - ${isMobile ? 5 : 8}px)); }
        }
      `}} />
      
      {/* Fixed Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        style={{
          position: 'absolute',
          top: isMobile ? '40px' : '60px',
          left: 0,
          right: 0,
          textAlign: 'center',
          zIndex: 20,
        }}
      >
        <h2
          style={{
            fontSize: isMobile ? '24px' : '36px',
            fontWeight: 800,
            color: '#1A1A1A',
            margin: 0,
            letterSpacing: '-0.02em',
          }}
        >
          Trusted by Top Scorers
        </h2>
        <p
          style={{
            fontSize: isMobile ? '14px' : '16px',
            color: '#666',
            marginTop: '8px',
            maxWidth: '300px',
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          Join thousands of students upgrading their board prep.
        </p>
      </motion.div>

      {/* Horizontal Marquee Wrapper */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: isMobile ? '16px' : '24px',
        width: '100vw',
        maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
        marginTop: isMobile ? '20px' : '0px',
      }}>
        <MarqueeRow items={row1} isMobile={isMobile} duration={46} />
        <MarqueeRow items={row2} reverse isMobile={isMobile} duration={52} />
      </div>

      {/* Fixed Button */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        style={{
          position: 'absolute',
          bottom: isMobile ? '40px' : '60px',
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 20,
        }}
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onContinue}
          style={{
            padding: isMobile ? '16px 40px' : '18px 56px',
            background: 'linear-gradient(135deg, #1A1A1A 0%, #333 100%)',
            color: 'white',
            fontSize: isMobile ? '16px' : '18px',
            fontWeight: 600,
            borderRadius: '999px',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          Continue to Checkout
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
