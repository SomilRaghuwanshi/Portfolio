import heroPortrait from '../assets/hero-portrait.jpg';
import { SITE_CONTENT } from '../data/content';
import { usePortfolioStats } from '../context/StatsContext';
import RevealImage from './RevealImage';

export default function AboutPanel() {
  const { paragraphs, facts } = SITE_CONTENT.sections.about;
  const { leetcode, codechef } = usePortfolioStats();

  const achievements = [
    `LeetCode ${leetcode.contestRating.toLocaleString('en-US')} rating (Top ${leetcode.topPercent}%)`,
    `${leetcode.solved.total.toLocaleString('en-US')} LeetCode problems solved`,
    `${leetcode.maxStreak}-day max streak`,
    `CodeChef ${codechef.stars}★ (${codechef.rating.toLocaleString('en-US')})`,
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Second untouched crop of the same portrait (top ~71%, sparkle mark hidden) */}
        <div className="group lg:col-span-4 flex justify-center lg:justify-start">
          <RevealImage
            src={heroPortrait}
            alt={SITE_CONTENT.hero.portraitAlt}
            hoverZoom
            className="w-full max-w-[280px] aspect-[1/0.95] portrait-fade-mask"
            imgClassName="select-none"
          />
        </div>

        {/* Bio + Quick Facts */}
        <div className="lg:col-span-8 space-y-5">
          {paragraphs.map((text, idx) => (
            <p key={idx} className="text-base text-ink/90 leading-relaxed">
              {text}
            </p>
          ))}

          <div className="horizon-divider my-2" aria-hidden="true" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-3">
            {facts.map((fact) => (
              <div key={fact.label}>
                <div className="font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-muted">
                  {fact.label}
                </div>
                <div className="text-base lg:text-sm text-ink mt-1">{fact.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Achievements Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
        {achievements.map((item) => (
          <div
            key={item}
            className="glass-card rounded-[18px] px-4 py-3 text-base lg:text-xs font-ui tabular-nums text-ink flex items-center gap-2.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-coral flex-shrink-0" aria-hidden="true" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
