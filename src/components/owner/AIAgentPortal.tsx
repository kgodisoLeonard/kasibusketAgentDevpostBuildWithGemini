import React, { useState } from 'react';
import { Owner } from '../../types';
import { toast } from 'sonner';

interface AIAgentPortalProps {
    owner: Owner;
}

const TIERS = [
    {
        id: 'free',
        name: 'Free',
        price: 'R0/month',
        icon: '🌱',
        color: '#6b7280',
        bg: '#f9fafb',
        border: '#d1d5db',
        features: ['Basic AI Copilot (5 prompts/day)', 'Product listing', 'Customer chat (manual)'],
        cta: 'Current Plan',
    },
    {
        id: 'pro',
        name: 'Pro',
        price: 'R39/month',
        icon: '⚡',
        color: '#2563eb',
        bg: '#eff6ff',
        border: '#93c5fd',
        features: ['Unlimited AI Copilot', 'AI Video Promo Generator', 'Auto social-media posts (3/week)', 'Priority delivery routing'],
        cta: 'Upgrade to Pro',
    },
    {
        id: 'elite',
        name: 'Elite',
        price: 'R89/month',
        icon: '👑',
        color: '#d97706',
        bg: '#fffbeb',
        border: '#fcd34d',
        features: ['Everything in Pro', 'Unlimited daily social posts', 'AI Auto-Responder (24/7)', 'Advanced sales forecasting', 'Dedicated success agent'],
        cta: 'Go Elite',
    },
];

const SOCIAL_FEED = [
    { platform: '📘 Facebook', time: '2 min ago', content: '🛒 New stock just in at Lydia\'s Spaza! Fresh bread, eggs & milk. Come grab yours before it sells out! 🇿🇦 #Soweto #SpazaLife', status: 'Published' },
    { platform: '🐦 Twitter/X', time: '1 hour ago', content: 'Township vibes + quality goods 🔥 Mama Lydia\'s has what you need for the week! Open 6AM–8PM #KasiBusket', status: 'Published' },
    { platform: '📸 Instagram', time: '3 hours ago', content: 'Freshness you can taste 💚 Your neighbourhood spaza just got restocked. Swing by today!', status: 'Published' },
    { platform: '📱 WhatsApp Business', time: 'Scheduled 18:00', content: 'Good evening neighbours! Quick reminder: Lydia\'s Spaza closes at 8PM. Stock up on essentials tonight 🙏', status: 'Scheduled' },
];

const AI_CHAT_STARTERS = [
    'Write a promo for my new bread stock',
    'Create a WhatsApp message for Sunday specials',
    'Generate a catchy slogan for my salon',
    'Write a Facebook post promoting delivery',
];

export function AIAgentPortal({ owner }: AIAgentPortalProps) {
    const currentTier = owner.tier || 'free';
    const [selectedTier, setSelectedTier] = useState(currentTier);
    const [chatPrompt, setChatPrompt] = useState('');
    const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'agent'; text: string }[]>([
        { role: 'agent', text: `👋 Sawubona ${owner.fullName.split(' ')[0]}! I'm your KASIBUSKETAgent AI Copilot. I can write promotional copy, schedule social posts, and help grow your business. What would you like to create today?` }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const [autoResponder, setAutoResponder] = useState(currentTier === 'elite');
    const [showVideoPromo, setShowVideoPromo] = useState(false);

    const sendMessage = () => {
        if (!chatPrompt.trim()) return;
        const userMsg = chatPrompt;
        setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setChatPrompt('');
        setIsTyping(true);

        setTimeout(() => {
            const responses: Record<string, string> = {
                promo: `🔥 **Hot Deal at ${owner.shopName}!**\n\nFresh stock just arrived! Get your daily essentials — bread, milk, eggs — at unbeatable kasi prices. Open early, close late, always stocked!\n\n📍 Find us in the neighbourhood\n📞 Call ahead for bulk orders\n💳 Credit available for regular customers\n\n*Powered by KASIBUSKETAgent AI* 🤖`,
                whatsapp: `Heita neighbours! 🌟\n\n${owner.shopName} has your weekend covered:\n✅ Fresh groceries restocked\n✅ Specials on cooking essentials\n✅ Quick delivery available\n\nReply YES to order! 📲`,
                slogan: `Here are 3 catchy slogans for ${owner.shopName}:\n\n1. *"Your neighbourhood, your shop, your pride"* 🇿🇦\n2. *"From kasi to kitchen — fresh daily!"* 🌿\n3. *"Quality you trust. Prices that make sense."* 💚`,
                facebook: `🛒 **${owner.shopName} — Open Now!**\n\nNeighbours, we've restocked! Come grab your essentials before the Sunday rush.\n\nDelivery available 📦 | Credit accepted 💳 | Disability friendly ♿\n\n#${owner.shopName.replace(/\s/g, '')} #KasiLife #SpazaStrong #SouthAfrica`,
            };
            const lower = userMsg.toLowerCase();
            let response = `✨ Here's your AI-generated content for **${owner.shopName}**:\n\n`;
            if (lower.includes('slogan') || lower.includes('salon')) response += responses.slogan;
            else if (lower.includes('whatsapp') || lower.includes('sunday') || lower.includes('message')) response += responses.whatsapp;
            else if (lower.includes('facebook') || lower.includes('delivery')) response += responses.facebook;
            else response += responses.promo;
            response += '\n\n*Copy this and share it across your social channels! 🚀*';

            setChatMessages(prev => [...prev, { role: 'agent', text: response }]);
            setIsTyping(false);
        }, 1800);
    };

    const handleTierUpgrade = (tierId: string) => {
        if (tierId === currentTier) return;
        setSelectedTier(tierId as 'free' | 'pro' | 'elite');
        toast.success(`Upgrading to ${tierId.toUpperCase()} tier! Redirecting to payment...`);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {/* Hero Banner */}
            <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0c4a6e 100%)', borderRadius: '1.25rem', padding: '2rem', color: 'white', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-3rem', right: '-3rem', width: '14rem', height: '14rem', background: 'rgba(59,130,246,0.15)', borderRadius: '50%' }} />
                <div style={{ position: 'absolute', bottom: '-2rem', left: '60%', width: '10rem', height: '10rem', background: 'rgba(245,158,11,0.12)', borderRadius: '50%' }} />
                <div style={{ position: 'relative' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(59,130,246,0.25)', borderRadius: '9999px', padding: '0.3rem 0.8rem', fontSize: '0.72rem', fontWeight: 700, marginBottom: '0.75rem', border: '1px solid rgba(59,130,246,0.4)' }}>
                        🤖 AI-Native Business Operations
                    </div>
                    <h1 style={{ fontSize: '1.7rem', fontWeight: 800, margin: '0 0 0.5rem', lineHeight: 1.2 }}>
                        KASIBUSKETAgent <span style={{ color: '#60a5fa' }}>AI Portal</span>
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem', margin: '0 0 1rem' }}>
                        Your AI-powered copilot for marketing, customer engagement, and business growth — built for township entrepreneurs.
                    </p>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {[{ label: 'AI Agents Active', value: '3', icon: '🤖' }, { label: 'Posts Scheduled', value: '12', icon: '📅' }, { label: 'Avg Engagement', value: '+47%', icon: '📈' }].map(stat => (
                            <div key={stat.label} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '0.75rem', padding: '0.6rem 1rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.15)' }}>
                                <div style={{ fontSize: '1.1rem' }}>{stat.icon}</div>
                                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#60a5fa' }}>{stat.value}</div>
                                <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.55)' }}>{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Subscription Tiers */}
            <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0d1f0e', marginBottom: '0.75rem' }}>💎 Subscription Plans</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    {TIERS.map(tier => {
                        const isActive = selectedTier === tier.id || currentTier === tier.id;
                        return (
                            <div key={tier.id} style={{ background: isActive ? tier.bg : 'white', border: `2px solid ${isActive ? tier.border : '#e5e7eb'}`, borderRadius: '1rem', padding: '1.25rem', position: 'relative', transition: 'all 0.2s', cursor: 'pointer' }}
                                onClick={() => handleTierUpgrade(tier.id)}
                            >
                                {isActive && <div style={{ position: 'absolute', top: '-0.5rem', right: '0.75rem', background: tier.color, color: 'white', fontSize: '0.65rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '9999px' }}>
                                    {currentTier === tier.id ? '✓ CURRENT' : 'SELECTED'}
                                </div>}
                                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{tier.icon}</div>
                                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: tier.color, marginBottom: '0.15rem' }}>{tier.name}</div>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#374151', marginBottom: '0.75rem' }}>{tier.price}</div>
                                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                    {tier.features.map(f => <li key={f} style={{ fontSize: '0.78rem', color: '#4b5563', display: 'flex', gap: '0.35rem', alignItems: 'flex-start' }}>
                                        <span style={{ color: tier.color, flexShrink: 0 }}>✓</span>{f}
                                    </li>)}
                                </ul>
                                <button
                                    style={{ width: '100%', padding: '0.6rem', background: currentTier === tier.id ? '#e5e7eb' : tier.color, color: currentTier === tier.id ? '#6b7280' : 'white', border: 'none', borderRadius: '0.6rem', fontWeight: 700, fontSize: '0.82rem', cursor: currentTier === tier.id ? 'default' : 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                                    onClick={() => handleTierUpgrade(tier.id)}
                                >
                                    {tier.cta}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* AI Copilot Chat */}
            <div style={{ background: 'white', border: '1.5px solid #e5e7eb', borderRadius: '1.25rem', overflow: 'hidden' }}>
                <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div style={{ width: '2rem', height: '2rem', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>🤖</div>
                        <div>
                            <div style={{ fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>AI Marketing Copilot</div>
                            <div style={{ fontSize: '0.65rem', color: '#60a5fa' }}>● Online — Powered by Vertex AI</div>
                        </div>
                    </div>
                    <span style={{ background: 'rgba(59,130,246,0.2)', color: '#93c5fd', fontSize: '0.65rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '9999px', border: '1px solid rgba(59,130,246,0.3)' }}>
                        {currentTier.toUpperCase()} TIER
                    </span>
                </div>

                {/* Quick starters */}
                <div style={{ padding: '0.75rem 1.25rem', background: '#f8fafc', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {AI_CHAT_STARTERS.map(s => (
                        <button key={s} onClick={() => { setChatPrompt(s); }} style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '9999px', padding: '0.3rem 0.75rem', fontSize: '0.72rem', fontWeight: 600, color: '#1d4ed8', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                            {s}
                        </button>
                    ))}
                </div>

                {/* Messages */}
                <div style={{ padding: '1rem 1.25rem', maxHeight: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {chatMessages.map((msg, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                            <div style={{ maxWidth: '80%', background: msg.role === 'user' ? '#226b2a' : '#f1f5f9', color: msg.role === 'user' ? 'white' : '#1e293b', padding: '0.7rem 1rem', borderRadius: msg.role === 'user' ? '1rem 1rem 0.2rem 1rem' : '1rem 1rem 1rem 0.2rem', fontSize: '0.82rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.78rem' }}>
                            <div style={{ display: 'flex', gap: '0.2rem' }}>
                                {[0, 1, 2].map(d => (
                                    <div key={d} style={{ width: '6px', height: '6px', background: '#3b82f6', borderRadius: '50%', animation: `bounce 1s infinite ${d * 0.2}s` }} />
                                ))}
                            </div>
                            AI is writing...
                        </div>
                    )}
                </div>

                {/* Input */}
                <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '0.6rem' }}>
                    <input
                        value={chatPrompt}
                        onChange={e => setChatPrompt(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && sendMessage()}
                        placeholder="Type a request e.g. 'Write a promo for my new bread stock'..."
                        style={{ flex: 1, padding: '0.6rem 1rem', border: '1.5px solid #e2e8f0', borderRadius: '0.75rem', fontSize: '0.85rem', outline: 'none', fontFamily: 'Plus Jakarta Sans, sans-serif', color: '#1e293b' }}
                        onFocus={e => (e.currentTarget.style.borderColor = '#3b82f6')}
                        onBlur={e => (e.currentTarget.style.borderColor = '#e2e8f0')}
                    />
                    <button
                        onClick={sendMessage}
                        style={{ padding: '0.6rem 1.2rem', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                    >
                        Send 🚀
                    </button>
                </div>
            </div>

            {/* AI Video Promo + Auto-Responder + Social Feed in a grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {/* AI Video Promo Generator */}
                <div style={{ background: 'white', border: '1.5px solid #e5e7eb', borderRadius: '1.25rem', overflow: 'hidden' }}>
                    <div style={{ padding: '1rem 1.25rem', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <span style={{ fontSize: '1.3rem' }}>🎬</span>
                        <div>
                            <div style={{ fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>AI Video Promo Generator</div>
                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)' }}>Create promo clips powered by AI</div>
                        </div>
                    </div>
                    <div style={{ padding: '1.25rem' }}>
                        {!showVideoPromo ? (
                            <>
                                <p style={{ fontSize: '0.82rem', color: '#4b5563', marginBottom: '1rem', lineHeight: 1.6 }}>
                                    Generate a 15-second promo video for your shop using AI. Choose your style and our agent will create it automatically.
                                </p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
                                    {['🌟 Township Glow-Up Style', '🔥 Hype & Energy Style', '💚 Trust & Value Style'].map(style => (
                                        <label key={style} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: 'pointer', color: '#374151' }}>
                                            <input type="radio" name="promoStyle" defaultChecked={style.includes('Glow')} style={{ accentColor: '#7c3aed' }} />
                                            {style}
                                        </label>
                                    ))}
                                </div>
                                <button
                                    onClick={() => { setShowVideoPromo(true); toast.success('Generating your AI promo video... 🎬'); }}
                                    style={{ width: '100%', padding: '0.7rem', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                                >
                                    ✨ Generate Promo Video
                                </button>
                            </>
                        ) : (
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ background: 'linear-gradient(135deg, #4c1d95, #7c3aed)', borderRadius: '1rem', padding: '2rem', marginBottom: '1rem', position: 'relative' }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎬</div>
                                    <div style={{ color: 'white', fontWeight: 800, fontSize: '1.1rem' }}>{owner.shopName}</div>
                                    <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem', marginTop: '0.25rem' }}>Your Neighbourhood Goes-To Store</div>
                                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                                        {['🛒', '💳', '🚀', '🇿🇦'].map((e, i) => <span key={i} style={{ fontSize: '1.3rem', animation: `bounce 1s ${i * 0.15}s infinite` }}>{e}</span>)}
                                    </div>
                                    <div style={{ position: 'absolute', top: '0.5rem', right: '0.75rem', background: 'rgba(255,255,255,0.2)', borderRadius: '9999px', padding: '0.2rem 0.5rem', fontSize: '0.6rem', color: 'white', fontWeight: 700 }}>● AI Generated</div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => toast.success('Promo video shared to social media! 🚀')} style={{ flex: 1, padding: '0.6rem', background: '#226b2a', color: 'white', border: 'none', borderRadius: '0.6rem', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer' }}>Share 📤</button>
                                    <button onClick={() => setShowVideoPromo(false)} style={{ flex: 1, padding: '0.6rem', background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: '0.6rem', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer' }}>Regenerate 🔄</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* AI Auto-Responder */}
                <div style={{ background: 'white', border: '1.5px solid #e5e7eb', borderRadius: '1.25rem', overflow: 'hidden' }}>
                    <div style={{ padding: '1rem 1.25rem', background: 'linear-gradient(135deg, #065f46, #047857)', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <span style={{ fontSize: '1.3rem' }}>💬</span>
                        <div>
                            <div style={{ fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>AI Customer Auto-Responder</div>
                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)' }}>Powered by Vertex AI (Google Cloud)</div>
                        </div>
                    </div>
                    <div style={{ padding: '1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', padding: '0.75rem 1rem', background: autoResponder ? '#d1fae5' : '#f9fafb', borderRadius: '0.75rem', border: `1.5px solid ${autoResponder ? '#34d399' : '#e5e7eb'}` }}>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: autoResponder ? '#065f46' : '#374151' }}>
                                    {autoResponder ? '✅ Auto-Responder Active' : '⏸ Auto-Responder Paused'}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.15rem' }}>Responds to WhatsApp + Facebook 24/7</div>
                            </div>
                            <button
                                onClick={() => { setAutoResponder(r => !r); toast.success(autoResponder ? 'Auto-Responder paused' : 'Auto-Responder activated! 🤖'); }}
                                style={{ padding: '0.5rem 1rem', background: autoResponder ? '#ef4444' : '#226b2a', color: 'white', border: 'none', borderRadius: '0.6rem', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                            >
                                {autoResponder ? 'Pause' : 'Activate'}
                            </button>
                        </div>
                        {/* Sample responses */}
                        {[
                            { q: '"Do you deliver to Alex?"', a: 'Yes! We deliver to Alexandra in 30-45 min. Minimum order R50. 🚲' },
                            { q: '"What are your hours?"', a: `We're open ${new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })} today. Usually 6AM–8PM Mon-Sun! 🕐` },
                        ].map((item, i) => (
                            <div key={i} style={{ marginBottom: '0.6rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '0.6rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.75rem', color: '#374151', fontWeight: 600, marginBottom: '0.25rem' }}>Customer: {item.q}</div>
                                <div style={{ fontSize: '0.75rem', color: '#047857', display: 'flex', gap: '0.3rem', alignItems: 'flex-start' }}>
                                    <span>🤖</span> AI: {item.a}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Auto Social Feed */}
            <div style={{ background: 'white', border: '1.5px solid #e5e7eb', borderRadius: '1.25rem', overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.25rem', background: 'linear-gradient(135deg, #c2410c, #9a3412)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <span style={{ fontSize: '1.3rem' }}>📡</span>
                        <div>
                            <div style={{ fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>Auto Social Media Scheduler</div>
                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)' }}>AI-managed posts across all platforms</div>
                        </div>
                    </div>
                    <button onClick={() => toast.success('New post queued for all platforms! 🚀')} style={{ padding: '0.4rem 0.9rem', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '0.5rem', color: 'white', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                        + Add Post
                    </button>
                </div>
                <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {SOCIAL_FEED.map((post, i) => (
                        <div key={i} style={{ padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                                <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#1e293b' }}>{post.platform}</span>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.68rem', color: '#6b7280' }}>{post.time}</span>
                                    <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '9999px', background: post.status === 'Published' ? '#d1fae5' : '#fef3c7', color: post.status === 'Published' ? '#065f46' : '#92400e' }}>
                                        {post.status}
                                    </span>
                                </div>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: '#374151', margin: 0, lineHeight: 1.5 }}>{post.content}</p>
                        </div>
                    ))}
                </div>
            </div>

            <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }`}</style>
        </div>
    );
}
