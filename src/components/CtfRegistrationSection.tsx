import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Send,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  CTF_TRACKS,
  EXPERIENCE_LEVELS,
  ctfEventConfig,
  type CtfTrack,
  type ExperienceLevel,
} from '../data/ctfEvent';
import { siteConfig } from '../data/siteConfig';
import { MagneticButton, MaskedReveal, ScrollRule } from './KineticMotion';

interface RegistrationConfirmation {
  refId: string;
  submittedAt: string;
  fullName: string;
  telegram: string;
  tracks: string[];
}

export const CtfRegistrationSection: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [telegram, setTelegram] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [city, setCity] = useState('');
  const [experienceLevel, setExperienceLevel] =
    useState<ExperienceLevel>('Intermediate');
  const [selectedTracks, setSelectedTracks] = useState<CtfTrack[]>([
    'Web',
    'Cryptography',
  ]);
  const [notes, setNotes] = useState('');
  const [agreedToRules, setAgreedToRules] = useState(false);
  // Hidden anti-spam honeypot
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<RegistrationConfirmation | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const toggleTrack = (track: CtfTrack) => {
    setSelectedTracks((prev) =>
      prev.includes(track) ? prev.filter((t) => t !== track) : [...prev, track]
    );
    setFieldErrors((prev) => {
      if (!prev.tracks) return prev;
      const next = { ...prev };
      delete next.tracks;
      return next;
    });
  };

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errors.fullName = 'Enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    const cleanTg = telegram
      .trim()
      .replace(/^https?:\/\/t\.me\//i, '')
      .replace(/^@+/, '');
    if (!/^[A-Za-z0-9_]{3,32}$/.test(cleanTg)) {
      errors.telegram = 'Enter a valid Telegram username (e.g. @username).';
    }
    if (affiliation.trim().length < 2) {
      errors.affiliation = 'Enter your university, school, or organization.';
    }
    if (city.trim().length < 2) {
      errors.city = 'Enter your city or region.';
    }
    if (selectedTracks.length === 0) {
      errors.tracks = 'Select at least one challenge category.';
    }
    if (!agreedToRules) {
      errors.agreedToRules = 'Confirm agreement with the CTF 1.0 fair-play rules.';
    }
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError('Please review the highlighted fields before submitting.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim(),
        telegram: telegram.trim(),
        affiliation: affiliation.trim(),
        city: city.trim(),
        experienceLevel,
        tracks: selectedTracks,
        notes: notes.trim(),
        agreedToRules,
        website,
      };

      const res = await fetch('/api/ctf/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === 'object') {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(
          typeof data.error === 'string'
            ? data.error
            : 'Unable to complete registration. Please try again.'
        );
        return;
      }

      setConfirmation({
        refId: data.refId,
        submittedAt: data.submittedAt || new Date().toISOString(),
        fullName: data.fullName || fullName.trim(),
        telegram: data.telegram || telegram.trim(),
        tracks: Array.isArray(data.tracks) ? data.tracks : selectedTracks,
      });
    } catch {
      setFormError(
        'Network error while sending registration. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setConfirmation(null);
    setFullName('');
    setEmail('');
    setTelegram('');
    setAffiliation('');
    setCity('');
    setSelectedTracks(['Web', 'Cryptography']);
    setNotes('');
    setAgreedToRules(false);
    setFieldErrors({});
    setFormError(null);
  };

  const handleCopyRef = async () => {
    if (!confirmation?.refId) return;
    try {
      await navigator.clipboard.writeText(confirmation.refId);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const inputBaseClass =
    'w-full px-3.5 py-2.5 min-h-[44px] rounded-md bg-[#080A09] border text-sm text-[#F4F6F5] placeholder:text-[#5F6A64] transition-colors focus:outline-none focus:border-[#00E676]';

  return (
    <section
      id="ctf-register"
      aria-labelledby="ctf-register-heading"
      className="py-16 lg:py-24 bg-[#080A09] border-b border-white/[0.07] scroll-mt-20 overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 5 columns: Competition Registration Brief */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs text-[#00E676] mb-3">
              CyberStan CTF 1.0 · Registration
            </p>
            <h2
              id="ctf-register-heading"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6F5] leading-[1.1]"
            >
              <MaskedReveal>Reserve Your Slot.</MaskedReveal>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#9BA5A0] leading-relaxed max-w-[44ch]">
              Register as an individual competitor. Submissions are delivered
              directly to the CyberStan organizing team for portal provisioning
              ahead of kickoff.
            </p>

            <ScrollRule className="my-7" />

            <div className="space-y-5">
              {ctfEventConfig.briefPoints.map((point) => (
                <div key={point.label}>
                  <h3 className="font-display text-sm font-semibold text-[#F4F6F5]">
                    {point.label}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#9BA5A0] leading-relaxed">
                    {point.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-[#9BA5A0]">
              <a
                href={siteConfig.links.telegramChannel}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#D6DFDA] hover:text-[#00E676] transition-colors"
              >
                <Send className="w-3.5 h-3.5 text-[#00E676]" />
                <span>@cyberstan_uz</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
              <span aria-hidden="true" className="text-white/20">·</span>
              <span>{ctfEventConfig.venue}</span>
              <span aria-hidden="true" className="text-white/20">/</span>
              <span className="text-[#00E676]">
                Deadline: {ctfEventConfig.registrationDeadlineLabel}
              </span>
            </div>
          </div>

          {/* Right 7 columns: Registration Form or Confirmation Pass */}
          <div className="lg:col-span-7">
            <div className="rounded-xl bg-[#101412] border border-white/[0.09] p-6 sm:p-8">
              {confirmation ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2 className="w-6 h-6 text-[#00E676] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-mono text-xs text-[#00E676]">
                        Registration Received
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-[#F4F6F5]">
                        You&apos;re in for CyberStan CTF 1.0
                      </h3>
                      <p className="mt-2 text-sm text-[#9BA5A0] leading-relaxed">
                        Your participant details have been forwarded to the
                        organizers. Save your reference ID for check-in at{' '}
                        <span className="text-[#F4F6F5]">
                          {ctfEventConfig.venue}
                        </span>{' '}
                        on {ctfEventConfig.dateLabel} ({ctfEventConfig.duration})
                        and join our Telegram channel for pre-event updates.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#080A09] border border-white/[0.08] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.07]">
                      <div>
                        <span className="block font-mono text-[11px] text-[#7E8983]">
                          Registration Reference ID
                        </span>
                        <span className="font-mono text-lg font-semibold text-[#00E676] tabular-nums">
                          {confirmation.refId}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyRef}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium text-[#F4F6F5] bg-[#131815] border border-white/[0.12] rounded-md hover:border-[#00E676]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedRef ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#00E676]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy ID</span>
                          </>
                        )}
                      </button>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <dt className="font-mono text-[#7E8983]">Participant</dt>
                        <dd className="mt-0.5 text-[#F4F6F5] font-medium">
                          {confirmation.fullName}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[#7E8983]">Telegram</dt>
                        <dd className="mt-0.5 font-mono text-[#F4F6F5]">
                          {confirmation.telegram}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[#7E8983]">Format</dt>
                        <dd className="mt-0.5 text-[#F4F6F5]">
                          Individual Competitor
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[#7E8983]">Tracks</dt>
                        <dd className="mt-0.5 text-[#C6CFCB]">
                          {confirmation.tracks.join(' · ')}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <MagneticButton
                      href={siteConfig.links.telegramChannel}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>Join @cyberstan_uz</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </MagneticButton>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-4 py-2.5 min-h-[44px] text-xs font-medium text-[#C6CFCB] bg-[#080A09] border border-white/[0.1] rounded-md hover:border-white/[0.25] hover:text-[#F4F6F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Register Another Participant
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Registration Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#F4F6F5]">
                        Individual Participant Registration
                      </h3>
                      <p className="mt-0.5 text-xs text-[#8D9892]">
                        Complete all required fields marked with *
                      </p>
                    </div>

                    <span className="px-3 py-1.5 rounded-md bg-[#080A09] border border-white/[0.08] font-mono text-[11px] text-[#00E676]">
                      Individual · Solo
                    </span>
                  </div>

                  {/* Form-Level Alert Banner */}
                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-500/10 border border-red-400/30 text-xs text-red-200"
                    >
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Honeypot field hidden from human users */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="ctf-website">Website</label>
                    <input
                      id="ctf-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {/* Participant Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="ctf-full-name"
                        className="block text-xs font-medium text-[#C6CFCB] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="ctf-full-name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Azizbek Karimov"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={`${inputBaseClass} ${
                          fieldErrors.fullName
                            ? 'border-red-400/60'
                            : 'border-white/[0.1]'
                        }`}
                      />
                      {fieldErrors.fullName && (
                        <p className="mt-1 text-xs text-red-300">
                          {fieldErrors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="ctf-telegram"
                        className="block text-xs font-medium text-[#C6CFCB] mb-1.5"
                      >
                        Telegram Username *
                      </label>
                      <input
                        id="ctf-telegram"
                        type="text"
                        required
                        placeholder="@username"
                        value={telegram}
                        onChange={(e) => setTelegram(e.target.value)}
                        className={`${inputBaseClass} font-mono ${
                          fieldErrors.telegram
                            ? 'border-red-400/60'
                            : 'border-white/[0.1]'
                        }`}
                      />
                      {fieldErrors.telegram && (
                        <p className="mt-1 text-xs text-red-300">
                          {fieldErrors.telegram}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="ctf-email"
                        className="block text-xs font-medium text-[#C6CFCB] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="ctf-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="participant@university.uz"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`${inputBaseClass} ${
                          fieldErrors.email
                            ? 'border-red-400/60'
                            : 'border-white/[0.1]'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-red-300">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="ctf-city"
                        className="block text-xs font-medium text-[#C6CFCB] mb-1.5"
                      >
                        City / Region *
                      </label>
                      <input
                        id="ctf-city"
                        type="text"
                        required
                        placeholder="Tashkent"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className={`${inputBaseClass} ${
                          fieldErrors.city
                            ? 'border-red-400/60'
                            : 'border-white/[0.1]'
                        }`}
                      />
                      {fieldErrors.city && (
                        <p className="mt-1 text-xs text-red-300">
                          {fieldErrors.city}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ctf-affiliation"
                      className="block text-xs font-medium text-[#C6CFCB] mb-1.5"
                    >
                      University, School, or Organization *
                    </label>
                    <input
                      id="ctf-affiliation"
                      type="text"
                      required
                      placeholder="New Uzbekistan University / TUIT / Independent"
                      value={affiliation}
                      onChange={(e) => setAffiliation(e.target.value)}
                      className={`${inputBaseClass} ${
                        fieldErrors.affiliation
                          ? 'border-red-400/60'
                          : 'border-white/[0.1]'
                      }`}
                    />
                    {fieldErrors.affiliation && (
                      <p className="mt-1 text-xs text-red-300">
                        {fieldErrors.affiliation}
                      </p>
                    )}
                  </div>

                  {/* Experience Level & Tracks */}
                  <div className="pt-5 border-t border-white/[0.08] space-y-4">
                    <div>
                      <span className="block text-xs font-medium text-[#C6CFCB] mb-2">
                        CTF Experience Level *
                      </span>
                      <div
                        role="group"
                        aria-label="Experience level"
                        className="grid grid-cols-3 gap-2"
                      >
                        {EXPERIENCE_LEVELS.map((level) => {
                          const active = experienceLevel === level;
                          return (
                            <button
                              key={level}
                              type="button"
                              onClick={() => setExperienceLevel(level)}
                              className={`px-3 py-2 min-h-[40px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                                active
                                  ? 'bg-[#181E1B] text-[#00E676] border-[#00E676]/60'
                                  : 'bg-[#080A09] text-[#9BA5A0] border-white/[0.08] hover:text-[#F4F6F5] hover:border-white/[0.2]'
                              }`}
                            >
                              {level}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#C6CFCB] mb-2">
                        Preferred Challenge Tracks *
                      </span>
                      <div
                        role="group"
                        aria-label="Preferred challenge tracks"
                        className="flex flex-wrap gap-2"
                      >
                        {CTF_TRACKS.map((track) => {
                          const active = selectedTracks.includes(track);
                          return (
                            <button
                              key={track}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleTrack(track)}
                              className={`px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                active
                                  ? 'bg-[#00E676] text-[#080A09] border-[#00E676] font-semibold'
                                  : 'bg-[#080A09] text-[#9BA5A0] border-white/[0.08] hover:text-[#F4F6F5] hover:border-white/[0.2]'
                              }`}
                            >
                              {track}
                            </button>
                          );
                        })}
                      </div>
                      {fieldErrors.tracks && (
                        <p className="mt-1.5 text-xs text-red-300">
                          {fieldErrors.tracks}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="ctf-notes"
                        className="block text-xs font-medium text-[#C6CFCB] mb-1.5"
                      >
                        Notes or Questions (optional)
                      </label>
                      <textarea
                        id="ctf-notes"
                        rows={2}
                        maxLength={300}
                        placeholder="Share any questions for organizers or special check-in notes."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#080A09] border border-white/[0.1] text-sm text-[#F4F6F5] placeholder:text-[#5F6A64] focus:outline-none focus:border-[#00E676] transition-colors resize-none"
                      />
                    </div>
                  </div>

                  {/* Fair-Play Agreement & Submit */}
                  <div className="pt-4 border-t border-white/[0.08] space-y-4">
                    <div>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreedToRules}
                          onChange={(e) => setAgreedToRules(e.target.checked)}
                          className="mt-1 w-4 h-4 rounded accent-[#00E676] cursor-pointer"
                        />
                        <span className="text-xs text-[#9BA5A0] leading-relaxed">
                          I agree to compete fairly under the CyberStan CTF 1.0
                          rules — individual play only, no flag sharing between
                          participants, no attacks on scoring infrastructure, and
                          respectful conduct.
                        </span>
                      </label>
                      {fieldErrors.agreedToRules && (
                        <p className="mt-1.5 text-xs text-red-300">
                          {fieldErrors.agreedToRules}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <p className="font-mono text-[11px] text-[#7E8983]">
                        Closes {ctfEventConfig.registrationDeadlineLabel} · {ctfEventConfig.venue}
                      </p>

                      <button
                        type="submit"
                        disabled={
                          submitting ||
                          Date.now() >
                            new Date(ctfEventConfig.registrationDeadlineIso).getTime()
                        }
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {Date.now() >
                        new Date(ctfEventConfig.registrationDeadlineIso).getTime() ? (
                          <span>Registration Closed</span>
                        ) : submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <span>Submit Registration</span>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
