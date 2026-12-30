export function HowToPlaySection() {
  const steps = [
    {
      number: '01.',
      title: 'Pick a Story Type & Perspective',
      description:
        'Choose between Romantic Suspense, Psychological Thriller, Heist & Desire, or Midnight Mystery. Play as her, as him, or experience both points of view side by side.',
    },
    {
      number: '02.',
      title: 'Check & Cross-Verify Every Hint',
      description:
        'Inspect each scene for physical clues, dialogue tells, and timing gaps. Open the Hint Board anytime to check off hints, reveal 3-tier nudges, and solve pair deductions.',
    },
    {
      number: '03.',
      title: 'Shape Trust, Bond & Tension',
      description:
        'Every choice shifts your relationship meters and unlocks secret finale options. Verified hints let you expose traps, save your partner, and reach True Romance endings.',
    },
  ];

  return (
    <section
      id="how-to-play"
      className="mx-auto max-w-[1280px] px-6 py-16 md:px-10 md:py-24"
    >
      <div className="max-w-xl">
        <p className="text-sm text-[#D4A96A] mb-2">How It Works</p>
        <h2 className="font-display text-balance text-3xl md:text-4xl font-semibold text-[#F5ECE6]">
          Built to Keep You Guessing Until the Final Line
        </h2>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10 border-t border-[#F5ECE6]/10 pt-10">
        {steps.map((step) => (
          <div key={step.number}>
            <p className="font-mono text-sm tabular-nums text-[#D4A96A]">{step.number}</p>
            <h3 className="mt-3 font-display text-2xl font-semibold text-[#F5ECE6]">
              {step.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#B7A6A0]">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
