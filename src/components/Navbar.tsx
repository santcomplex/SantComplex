'use client';

import { useRef, useState } from 'react';
import ClientLink from './ClientLink';
import Image from 'next/image';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Close menu when route changes
  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <nav
      className="navbar"
      aria-label="Primary navigation"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
          menuButtonRef.current?.focus();
        }
      }}
    >
      <div className="container navbar-inner">
        <ClientLink href="/" className="logo-wrap" onClick={handleLinkClick}>
          <Image src="/sant-complex-logo.jpg" alt="Sant Complex Logo" width={40} height={40} className="logo-img" />
          <div className="logo-text">
            <strong>Sant Complex</strong>
            <small>Goraya Road, Jandiala Manjki</small>
          </div>
        </ClientLink>
        
        {/* Mobile menu toggle button */}
        <button 
          ref={menuButtonRef}
          className="mobile-menu-btn" 
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
        >
          {isOpen ? (
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          )}
        </button>

        <ul id="primary-navigation" className={`nav-links ${isOpen ? 'open' : ''}`}>
          <li><ClientLink href="/businesses" onClick={handleLinkClick}>Businesses</ClientLink></li>
          <li><ClientLink href="/spaces" onClick={handleLinkClick}>Available Spaces</ClientLink></li>
          <li><ClientLink href="/about" onClick={handleLinkClick}>About</ClientLink></li>
          <li><ClientLink href="/location" onClick={handleLinkClick}>Location</ClientLink></li>
          <li className="nav-cta">
            <ClientLink href="/contact" className="btn btn-primary btn-sm" onClick={handleLinkClick}>Contact Us</ClientLink>
          </li>
        </ul>
      </div>
    </nav>
  );
}
