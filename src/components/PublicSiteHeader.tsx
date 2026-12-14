import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowDownToLine, Calendar, CalendarPlus, Ellipsis, Home, MapPin, Menu, Package, Phone, ShoppingBag, Users, X } from 'lucide-react';
import logo from '@/assets/el-wageh-brand.png';

interface PublicSiteHeaderProps {
  onBook?: () => void;
  onBookings?: () => void;
}

const navigation = [
  { path: '/home', label: 'الرئيسية', icon: Home },
  { path: '/about', label: 'من نحن', icon: Users },
  { path: '/team', label: 'فريقنا', icon: Users },
  { path: '/public-products', label: 'منتجاتنا', icon: Package },
  { path: '/branches', label: 'فروعنا', icon: MapPin },
  { path: '/contact', label: 'تواصل معنا', icon: Phone },
];
const moreNavigation = navigation.filter(({ path }) => path !== '/home' && path !== '/branches');

const PublicSiteHeader: React.FC<PublicSiteHeaderProps> = ({ onBook, onBookings }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isStandalone, setIsStandalone] = useState(
    () => window.matchMedia('(display-mode: standalone)').matches
  );
  const [magnifiedIndex, setMagnifiedIndex] = useState<number | null>(null);
  const mobileNavRef = useRef<HTMLElement | null>(null);
  const pointerGestureRef = useRef<{ pointerId: number; startX: number; hasMoved: boolean } | null>(null);
  const suppressClickUntilRef = useRef(0);

  useEffect(() => {
    const media = window.matchMedia('(display-mode: standalone)');
    const updateMode = () => setIsStandalone(media.matches);
    updateMode();
    media.addEventListener('change', updateMode);
    return () => media.removeEventListener('change', updateMode);
  }, []);

  useEffect(() => {
    if (!isStandalone) return;
    document.body.classList.add('has-standalone-public-nav');
    return () => document.body.classList.remove('has-standalone-public-nav');
  }, [isStandalone]);

  useEffect(() => {
    setMoreOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (location.hash) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.pathname]);

  const isActive = (path: string) => {
    if (path === '/home') return location.pathname === '/home' && !location.hash;
    return location.pathname === path;
  };
  const isBookingsActive =
    location.pathname === '/repair-booking' &&
    new URLSearchParams(location.search).get('view') === 'bookings';
  const isBookingActive =
    location.pathname === '/repair-booking' && !isBookingsActive;
  const isMoreActive = moreOpen || moreNavigation.some(({ path }) => isActive(path));

  const getMobileNavIndex = (clientX: number) => {
    const buttons = mobileNavRef.current?.querySelectorAll<HTMLButtonElement>('[data-mobile-nav-index]');
    if (!buttons?.length) return null;

    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;
    buttons.forEach((button, index) => {
      const bounds = button.getBoundingClientRect();
      const distance = Math.abs(clientX - (bounds.left + bounds.width / 2));
      if (distance < closestDistance) {
        closestIndex = index;
        closestDistance = distance;
      }
    });
    return closestIndex;
  };

  const activateMobileNavItem = (index: number, toggleMore = false) => {
    switch (index) {
      case 0:
        navigateTo('/home');
        break;
      case 1:
        showBookings();
        break;
      case 2:
        book();
        break;
      case 3:
        navigateTo('/branches');
        break;
      case 4:
        setMoreOpen(open => (toggleMore ? !open : true));
        break;
    }
  };

  const handleMobileNavPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const index = getMobileNavIndex(event.clientX);
    if (index === null) return;

    pointerGestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      hasMoved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setMagnifiedIndex(index);
  };

  const handleMobileNavPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const gesture = pointerGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    if (Math.abs(event.clientX - gesture.startX) > 8) gesture.hasMoved = true;
    const index = getMobileNavIndex(event.clientX);
    if (index !== null) setMagnifiedIndex(index);
  };

  const handleMobileNavPointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const gesture = pointerGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    const index = getMobileNavIndex(event.clientX) ?? magnifiedIndex;
    pointerGestureRef.current = null;
    setMagnifiedIndex(null);
    suppressClickUntilRef.current = Date.now() + 500;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (index !== null) activateMobileNavItem(index, !gesture.hasMoved);
  };

  const handleMobileNavPointerCancel = (event: React.PointerEvent<HTMLElement>) => {
    if (pointerGestureRef.current?.pointerId !== event.pointerId) return;
    pointerGestureRef.current = null;
    setMagnifiedIndex(null);
  };

  const handleMobileNavClick = (index: number) => {
    if (Date.now() < suppressClickUntilRef.current) {
      suppressClickUntilRef.current = 0;
      return;
    }
    activateMobileNavItem(index, true);
  };

  const navigateTo = (path: string) => {
    navigate(path);
  };

  const book = () => {
    if (onBook) {
      onBook();
    } else {
      navigate('/repair-booking?step=form');
    }
  };

  const showBookings = () => {
    if (onBookings) {
      onBookings();
    } else {
      navigate('/repair-booking?view=bookings');
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-[82px] border-b-2 border-red-600 bg-[#090909] text-white shadow-lg ${
          isStandalone ? 'hidden lg:block' : 'block'
        }`}
      >
      <div dir="ltr" className="relative mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-4 lg:px-6">
        <div className="pointer-events-none absolute inset-y-0 left-[34%] w-14 -skew-x-[35deg] bg-red-600/90" />
        <button onClick={() => navigateTo('/home')} className="relative z-10 flex shrink-0 items-center" aria-label="الوجيه - الرئيسية">
          <img src={logo} alt="الوجيه" className="h-14 w-[4.5rem] object-contain" />
          <span dir="rtl" className="mr-2 hidden text-right leading-tight sm:block">
            <span className="block text-lg font-black text-white">الوجيه</span>
            <span className="block text-xs font-bold text-white/85">لمنظمات الهواء</span>
            <span dir="ltr" className="mt-0.5 inline-block rounded-sm bg-red-600 px-1.5 py-0.5 text-[8px] font-bold text-white">Air Brake &amp; Clutch Servo</span>
          </span>
        </button>

        <nav dir="rtl" className="relative z-10 hidden items-center gap-0.5 lg:flex">
          {navigation.map(({ path, label, icon: Icon }) => (
            <button
              key={path}
              onClick={() => navigateTo(path)}
              aria-current={isActive(path) ? 'page' : undefined}
              className={`flex h-11 items-center gap-1.5 rounded-md px-2.5 text-xs font-bold transition-colors xl:gap-2 xl:px-3 xl:text-sm ${isActive(path) ? 'rounded-b-xl bg-red-600 text-white' : 'text-white/85 hover:bg-white/10'}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </button>
          ))}
          <button onClick={showBookings} className="flex h-11 items-center gap-1.5 rounded-md px-2.5 text-xs font-bold text-white/85 transition-colors hover:bg-white/10 xl:gap-2 xl:px-3 xl:text-sm">
            <ShoppingBag className="h-4 w-4 shrink-0" /> حجوزاتي
          </button>
          <button onClick={book} className="flex h-11 items-center gap-1.5 rounded-md bg-red-600 px-2.5 text-xs font-black text-white transition-colors hover:bg-red-700 xl:gap-2 xl:px-3 xl:text-sm">
            <Calendar className="h-4 w-4 shrink-0" /> احجز موعد إصلاح
          </button>
          {!isStandalone && (
            <button
              type="button"
              onClick={() => navigateTo('/download')}
              className="flex h-11 items-center gap-1.5 rounded-md border border-white/25 px-2.5 text-xs font-bold text-white transition-colors hover:border-red-500 hover:bg-white/10 xl:gap-2 xl:px-3 xl:text-sm"
            >
              <ArrowDownToLine className="h-4 w-4 shrink-0" />
              تحميل التطبيق
            </button>
          )}
        </nav>

        {!isStandalone && (
          <div dir="rtl" className="relative z-10 flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => navigateTo('/download')}
              className="flex h-10 items-center gap-1.5 rounded-md bg-red-600 px-3 text-xs font-black text-white"
            >
              <ArrowDownToLine className="h-4 w-4" />
              التطبيق
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(open => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-white/25 text-white"
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        )}

        {!isStandalone && mobileMenuOpen && (
          <nav
            dir="rtl"
            className="absolute inset-x-0 top-full z-50 grid gap-1 border-t border-white/10 bg-[#090909] p-3 shadow-xl lg:hidden"
          >
            {navigation.map(({ path, label, icon: Icon }) => (
              <button
                key={path}
                type="button"
                onClick={() => navigateTo(path)}
                aria-current={isActive(path) ? 'page' : undefined}
                className={`flex h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold ${
                  isActive(path) ? 'bg-red-600 text-white' : 'text-white hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={showBookings}
              className="flex h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              <ShoppingBag className="h-4 w-4" />
              حجوزاتي
            </button>
          </nav>
        )}

      </div>
      </header>
      <div aria-hidden="true" className={isStandalone ? 'hidden lg:block lg:h-[82px]' : 'h-[82px]'} />

      {isStandalone && <nav
        ref={mobileNavRef}
        dir="rtl"
        aria-label="التنقل الرئيسي للموبايل"
        onPointerDown={handleMobileNavPointerDown}
        onPointerMove={handleMobileNavPointerMove}
        onPointerUp={handleMobileNavPointerUp}
        onPointerCancel={handleMobileNavPointerCancel}
        className="fixed inset-x-3 bottom-3 z-[60] grid h-[76px] grid-cols-5 items-center rounded-[1.6rem] border border-white/10 bg-[#101010]/95 px-1 shadow-[0_8px_30px_rgba(0,0,0,0.32)] backdrop-blur-xl mb-[env(safe-area-inset-bottom)] touch-pan-y select-none lg:hidden"
      >
        <button
          type="button"
          data-mobile-nav-index={0}
          onClick={() => handleMobileNavClick(0)}
          aria-current={isActive('/home') ? 'page' : undefined}
          className={`flex min-w-0 flex-col items-center justify-center gap-1 font-cairo text-[10px] font-bold transition-colors ${
            isActive('/home') ? 'text-white' : 'text-white/55 hover:text-white'
          }`}
        >
          <span className={`flex h-8 w-12 items-center justify-center rounded-full transition-all duration-200 ${isActive('/home') ? 'bg-white/10 text-red-500' : ''} ${magnifiedIndex === 0 ? 'z-20 scale-125 -translate-y-1' : ''}`}>
            <Home className="h-5 w-5" strokeWidth={isActive('/home') ? 2.5 : 2} />
          </span>
          الرئيسية
        </button>
        <button
          type="button"
          data-mobile-nav-index={1}
          onClick={() => handleMobileNavClick(1)}
          aria-current={isBookingsActive ? 'page' : undefined}
          className={`flex min-w-0 flex-col items-center justify-center gap-1 font-cairo text-[10px] font-bold transition-colors ${
            isBookingsActive ? 'text-white' : 'text-white/55 hover:text-white'
          }`}
        >
          <span className={`flex h-8 w-12 items-center justify-center rounded-full transition-all duration-200 ${isBookingsActive ? 'bg-white/10 text-red-500' : ''} ${magnifiedIndex === 1 ? 'z-20 scale-125 -translate-y-1' : ''}`}>
            <ShoppingBag className="h-5 w-5" strokeWidth={isBookingsActive ? 2.5 : 2} />
          </span>
          حجوزاتي
        </button>
        <button
          type="button"
          data-mobile-nav-index={2}
          onClick={() => handleMobileNavClick(2)}
          aria-current={isBookingActive ? 'page' : undefined}
          className={`mobile-booking-nav-button !overflow-visible relative z-10 flex min-w-0 flex-col items-center justify-center gap-1 font-cairo text-[10px] font-black transition-colors ${
            isBookingActive ? 'text-red-400' : 'text-white/75 hover:text-white'
          }`}
        >
          <span className={`-mt-6 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-[#101010] bg-red-600 text-white shadow-lg shadow-red-950/40 transition-all duration-200 ${magnifiedIndex === 2 ? 'z-20 scale-125 -translate-y-1' : ''}`}>
            <CalendarPlus className="h-6 w-6" strokeWidth={2.25} />
          </span>
          احجز الآن
        </button>
        <button
          type="button"
          data-mobile-nav-index={3}
          onClick={() => handleMobileNavClick(3)}
          aria-current={isActive('/branches') ? 'page' : undefined}
          className={`flex min-w-0 flex-col items-center justify-center gap-1 font-cairo text-[10px] font-bold transition-colors ${
            isActive('/branches') ? 'text-white' : 'text-white/55 hover:text-white'
          }`}
        >
          <span className={`flex h-8 w-12 items-center justify-center rounded-full transition-all duration-200 ${isActive('/branches') ? 'bg-white/10 text-red-500' : ''} ${magnifiedIndex === 3 ? 'z-20 scale-125 -translate-y-1' : ''}`}>
            <MapPin className="h-5 w-5" strokeWidth={isActive('/branches') ? 2.5 : 2} />
          </span>
          الفروع
        </button>
        <button
          type="button"
          data-mobile-nav-index={4}
          onClick={() => handleMobileNavClick(4)}
          aria-expanded={moreOpen}
          aria-controls="public-mobile-more"
          className={`flex min-w-0 flex-col items-center justify-center gap-1 font-cairo text-[10px] font-bold transition-colors ${
            isMoreActive ? 'text-white' : 'text-white/55 hover:text-white'
          }`}
        >
          <span className={`flex h-8 w-12 items-center justify-center rounded-full transition-all duration-200 ${isMoreActive ? 'bg-white/10 text-red-500' : ''} ${magnifiedIndex === 4 ? 'z-20 scale-125 -translate-y-1' : ''}`}>
            {moreOpen ? <X className="h-5 w-5" /> : <Ellipsis className="h-5 w-5" />}
          </span>
          المزيد
        </button>
      </nav>}

      {isStandalone && moreOpen && (
        <>
          <button
            type="button"
            aria-label="إغلاق المزيد"
            onClick={() => setMoreOpen(false)}
            className="fixed inset-0 z-[58] bg-slate-950/35 backdrop-blur-[2px] lg:hidden"
          />
          <nav
            id="public-mobile-more"
            dir="rtl"
            aria-label="المزيد من الأقسام"
            className="fixed bottom-24 left-3 right-3 z-[59] mb-[env(safe-area-inset-bottom)] grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[#111]/95 p-3 shadow-[0_-12px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl lg:hidden"
          >
            {moreNavigation.map(({ path, label, icon: Icon }) => (
              <button
                key={path}
                type="button"
                onClick={() => navigateTo(path)}
                aria-current={isActive(path) ? 'page' : undefined}
                className={`flex min-h-14 items-center gap-3 rounded-xl border px-3 font-cairo text-sm font-bold transition-colors ${
                  isActive(path)
                    ? 'border-red-500/30 bg-red-500/10 text-white'
                    : 'border-white/10 bg-white/5 text-white/80'
                }`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isActive(path) ? 'bg-red-600 text-white' : 'bg-white/10 text-red-400'}`}>
                  <Icon className="h-5 w-5" />
                </span>
                {label}
              </button>
            ))}
          </nav>
        </>
      )}
    </>
  );
};

export default PublicSiteHeader;
