import React, { useEffect, useState } from 'react';
import { Facebook, Instagram, MessageCircle, Music2, Phone, Share2, X, Youtube } from 'lucide-react';
import { publicSocialLinks } from '@/data/publicSocialLinks';

const socialLinks = [
  { label: 'تيك توك', href: publicSocialLinks.tiktok, Icon: Music2 },
  { label: 'يوتيوب', href: publicSocialLinks.youtube, Icon: Youtube },
  { label: 'واتساب', href: publicSocialLinks.whatsapp, Icon: MessageCircle },
  { label: 'فيسبوك', href: publicSocialLinks.facebook, Icon: Facebook },
  { label: 'إنستجرام', href: publicSocialLinks.instagram, Icon: Instagram },
];

const PublicSocialSlideout: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPinnedOpen, setIsPinnedOpen] = useState(false);
  const isOpen = isHovered || isFocused || isPinnedOpen;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsHovered(false);
        setIsFocused(false);
        setIsPinnedOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <aside
      className={`social-side-dock ${isOpen ? 'is-open' : ''}`}
      dir="ltr"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
          setIsFocused(false);
        }
      }}
    >
      <div
        id="public-social-links"
        className="social-side-dock-tray"
        role="group"
        aria-label="حسابات الوجيه على مواقع التواصل"
        aria-hidden={!isOpen}
      >
        <span className="social-side-follow-label" dir="rtl">تابعنا</span>
        <div className="social-side-links">
          {socialLinks.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              tabIndex={isOpen ? 0 : -1}
              className="social-side-link"
            >
              {label === 'واتساب' ? (
                <span className="relative flex h-5 w-5 items-center justify-center">
                  <Icon className="absolute h-5 w-5" />
                  <Phone className="relative h-2.5 w-2.5 fill-current" />
                </span>
              ) : (
                <Icon className="h-4 w-4" />
              )}
            </a>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="social-side-dock-toggle"
        onClick={(event) => {
          if (isPinnedOpen) {
            setIsPinnedOpen(false);
            event.currentTarget.blur();
          } else {
            setIsPinnedOpen(true);
          }
        }}
        aria-label={isPinnedOpen ? 'إغلاق روابط التواصل' : 'تثبيت روابط التواصل'}
        aria-expanded={isOpen}
        aria-controls="public-social-links"
      >
        {isPinnedOpen ? <X className="h-5 w-5" /> : <Share2 className="h-5 w-5" />}
      </button>
    </aside>
  );
};

export default PublicSocialSlideout;
