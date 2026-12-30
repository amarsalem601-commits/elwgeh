import React, { useEffect, useState } from 'react';
import PublicPageLayout from '@/components/PublicPageLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock3, MapPin, Navigation, Sparkles } from 'lucide-react';
import { BRANCHES } from '@/data/companyInfo';

const NEW_BRANCH_PROMO_END = new Date('2027-01-10T00:01:41+02:00').getTime();

const getRemainingDays = (now: number) =>
  Math.max(0, Math.ceil((NEW_BRANCH_PROMO_END - now) / (1000 * 60 * 60 * 24)));

const BranchesPage: React.FC = () => {
  const [now, setNow] = useState(() => Date.now());
  const promoActive = now < NEW_BRANCH_PROMO_END;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <PublicPageLayout title="فروعنا">
      {promoActive && (
        <div className="overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-l from-primary via-red-600 to-red-500 p-[1px] shadow-lg">
          <div className="flex flex-col gap-3 rounded-[15px] bg-gradient-to-l from-red-600/95 to-red-500/95 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-full bg-white/15 p-2">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-cairo font-black text-lg leading-7">افتتاح فرعنا الجديد في زفتى</p>
                <p className="font-cairo text-sm text-white/85">عرض الافتتاح متاح لمدة 10 أيام فقط</p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-start rounded-xl bg-white/15 px-3 py-2 text-sm font-bold sm:self-auto">
              <Clock3 className="h-4 w-4" />
              متبقي {getRemainingDays(now)} أيام
            </div>
          </div>
        </div>
      )}

      <h2 className="text-2xl font-bold font-cairo text-primary mb-2">فروعنا في خدمتك</h2>
      <p className="text-muted-foreground font-cairo mb-4">اختار أقرب فرع ليك واحصل على اتجاهات الوصول مباشرة.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {BRANCHES.map((b, i) => (
          <Card
            key={i}
            className={`branch-location-card overflow-hidden transition-shadow ${
              b.isNew
                ? 'border-primary/50 bg-gradient-to-br from-white via-white to-red-50 shadow-lg ring-1 ring-primary/10'
                : 'border-primary/20 hover:shadow-lg'
            }`}
          >
            <CardContent className="p-5 space-y-3">
              {b.isNew && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                  فرع جديد
                </div>
              )}
              <div className="flex items-start gap-3">
                <div className="branch-pin-wrap p-3 rounded-xl bg-primary/10 shrink-0">
                  <MapPin className="branch-pin-icon h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-cairo font-bold text-lg">{b.city}</h3>
                  <p className="text-sm text-muted-foreground font-cairo leading-7">{b.address}</p>
                </div>
              </div>
              <Button asChild className="w-full font-cairo gap-2">
                <a href={b.mapUrl} target="_blank" rel="noopener noreferrer">
                  <Navigation className="h-4 w-4" />
                  افتح في الخريطة
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </PublicPageLayout>
  );
};

export default BranchesPage;
