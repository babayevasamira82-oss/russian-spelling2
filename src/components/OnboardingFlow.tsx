import React, { useState } from 'react';
import { ArrowRight, Check, Volume2 } from 'lucide-react';
import { OwlMascot } from './OwlMascot';
import { speakRussian, playSfx } from '../utils/audio';

interface OnboardingFlowProps {
  soundEnabled: boolean;
  onComplete: (name: string, avatar: string) => void;
}

const AVATARS = ['🦊', '🐼', '🦁', '🐰', '🚀', '🎨'];

const TOUR_STEPS = [
  {
    ru: 'Приве́т!',
    azTitle: '1. Dinlə və təkrar et',
    azText:
      'Hər yeni hərf və sözün yanında 🔊 səs düyməsi var. Kliklə, qulaq as və ucadan təkrar et!',
    demoWord: 'Приве́т!',
    demoAz: 'Salam!',
  },
  {
    ru: 'Ма́ма!',
    azTitle: '2. Narıncı hərf = Vurğu',
    azText:
      'Sözlərdə narıncı rəngli hərf vurğunu göstərir — həmin səsi bir az daha güclü və aydın oxu.',
    demoWord: 'ма́ма',
    demoAz: 'ana',
  },
  {
    ru: 'Молоде́ц!',
    azTitle: '3. Məktəb dəftərində yaz',
    azText:
      'Əl yazısı (Прописи) bölməsində əvvəl animasiyanı izlə, sonra xətlərin üzərindən barmağınla və ya siçanla yaz!',
    demoWord: 'А а',
    demoAz: 'Məşqə hazırsan!',
  },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ soundEnabled, onComplete }) => {
  const [step, setStep] = useState<'profile' | 'tour'>('profile');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('🦊');
  const [tourIndex, setTourIndex] = useState(0);

  const handleStartTour = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || 'Dostum';
    setName(cleanName);
    playSfx('click', soundEnabled);
    speakRussian('Привет!');
    setStep('tour');
  };

  const handleNextTour = () => {
    playSfx('click', soundEnabled);
    if (tourIndex < TOUR_STEPS.length - 1) {
      const nextIdx = tourIndex + 1;
      setTourIndex(nextIdx);
      speakRussian(TOUR_STEPS[nextIdx].ru);
    } else {
      playSfx('celebration', soundEnabled);
      onComplete(name.trim() || 'Dostum', avatar);
    }
  };

  const currentTour = TOUR_STEPS[tourIndex];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Русский с нуля
          </h1>
          <p className="text-base font-semibold text-slate-500">
            Dərslik üzrə oxu və yazı məşqləri · 5-ci sinif
          </p>
        </div>

        {step === 'profile' ? (
          <form onSubmit={handleStartTour} className="space-y-7">
            <OwlMascot
              mood="happy"
              ruPhrase="Приве́т! Дава́й познако́мимся!"
              azMessage="Salam! Mən Bayquş Bilikəm. Rus dilini sıfırdan birlikdə öyrənəcəyik! Adını yaz və özünə avatar seç:"
              onSpeak={() => speakRussian('Привет! Давай познакомимся!')}
            />

            <div className="space-y-3">
              <label htmlFor="student-name" className="block text-base font-bold text-slate-800">
                Adın və ya ləqəbin nədir?
              </label>
              <input
                id="student-name"
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Məsələn: Aylin, Murad..."
                className="w-full h-14 px-4 text-lg font-bold text-slate-900 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-sky-500 focus:bg-white transition-colors"
              />
            </div>

            <div className="space-y-3">
              <span className="block text-base font-bold text-slate-800">
                Özünə sevimli avatar seç:
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {AVATARS.map((item) => {
                  const selected = avatar === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setAvatar(item);
                        playSfx('click', soundEnabled);
                      }}
                      aria-label={`Avatar ${item}`}
                      aria-pressed={selected}
                      className={`h-16 rounded-2xl text-3xl flex items-center justify-center border-2 transition-all cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-emerald-500 scale-105 shadow-sm'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-lg rounded-2xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Tanışlıq turuna başla</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        ) : (
          <div className="space-y-7">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-500">
                Qısa tanışlıq ({tourIndex + 1} / {TOUR_STEPS.length})
              </span>
              <button
                type="button"
                onClick={() => onComplete(name || 'Dostum', avatar)}
                className="text-sm font-bold text-sky-700 hover:underline cursor-pointer px-2 py-1"
              >
                Turu keç
              </button>
            </div>

            <OwlMascot
              mood="cheering"
              ruPhrase={currentTour.ru}
              azMessage={currentTour.azText}
              onSpeak={() => speakRussian(currentTour.ru)}
            />

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">{currentTour.azTitle}</h2>
              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => speakRussian(currentTour.demoWord)}
                  className="inline-flex items-center gap-3 px-6 py-4 bg-white border-2 border-sky-200 hover:border-sky-400 rounded-2xl text-2xl sm:text-3xl font-extrabold text-slate-900 cursor-pointer transition-colors"
                >
                  <span>{currentTour.demoWord}</span>
                  <Volume2 className="w-6 h-6 text-sky-600" />
                </button>
              </div>
              <p className="text-base font-bold text-emerald-700">{currentTour.demoAz}</p>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex gap-2">
                {TOUR_STEPS.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === tourIndex ? 'w-8 bg-emerald-600' : 'w-2.5 bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleNextTour}
                className="h-14 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-lg rounded-2xl flex items-center gap-2 transition-colors cursor-pointer"
              >
                {tourIndex < TOUR_STEPS.length - 1 ? (
                  <>
                    <span>Növbəti</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Öyrənməyə başla!</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
