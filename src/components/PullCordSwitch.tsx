import React, { useEffect, useRef, useState } from 'react';

interface PullCordSwitchProps {
  children: React.ReactNode;
}

const PullCordSwitch: React.FC<PullCordSwitchProps> = ({ children }) => {
  const [isOn, setIsOn] = useState(true);
  const [isPulling, setIsPulling] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
  }, []);

  const pullCord = () => {
    if (isPulling) return;

    setIsPulling(true);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      setIsOn(current => !current);
      setIsPulling(false);
    }, 280);
  };

  return (
    <div className="relative min-h-screen">
      <div
        aria-hidden={!isOn}
        className={`min-h-screen transition-[filter,opacity] duration-500 ${
          isOn ? '' : 'pointer-events-none select-none opacity-[0.08] blur-[2px]'
        }`}
      >
        {children}
      </div>

      <button
        type="button"
        onClick={pullCord}
        aria-label={isOn ? 'إطفاء الموقع' : 'تشغيل الموقع'}
        aria-pressed={!isOn}
        className="group fixed left-1/2 top-0 z-[110] flex -translate-x-1/2 flex-col items-center outline-none"
      >
        <span
          aria-hidden="true"
          className={`block h-[64px] w-[3px] origin-top rounded-full bg-gradient-to-b from-white/20 via-red-500 to-red-700 shadow-[0_0_8px_rgba(239,68,68,0.35)] ${
            isPulling ? 'pull-cord-stretched' : ''
          } sm:h-[72px]`}
        />
        <span
          aria-hidden="true"
          className={`-mt-[2px] flex h-9 w-7 items-center justify-center rounded-b-full border border-red-300/40 bg-gradient-to-b from-red-500 to-red-800 text-[9px] font-black text-white shadow-[0_5px_14px_rgba(239,68,68,0.45)] transition-transform duration-200 group-hover:-translate-y-1 group-active:translate-y-1 ${
            isPulling ? 'pull-cord-handle' : ''
          }`}
        >
          اسحب
        </span>
      </button>

      {!isOn && (
        <div
          role="status"
          aria-label="الموقع مطفأ"
          className="fixed inset-0 z-[105] flex items-center justify-center bg-[#050505] text-white"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(239,68,68,0.12),transparent_28rem)]" />
          <div className="relative flex flex-col items-center gap-3 opacity-70">
            <span className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_18px_rgba(239,68,68,0.9)]" />
            <span className="font-cairo text-sm font-bold tracking-wide">الموقع مطفأ</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PullCordSwitch;
