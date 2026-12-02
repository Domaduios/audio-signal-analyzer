import { useRef, useState } from 'react'
import {
  Activity,
  AudioWaveform,
  BookOpen,
  ExternalLink,
  FileText,
  Filter,
  GitBranch,
  Layers,
  Mic,
  Minimize2,
  Pause,
  Play,
  Sliders,
  Users,
  Volume2,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import rawData from './data/analysis_results.json'

type SectionId =
  | 'overview'
  | 'audio'
  | 'fourier-series'
  | 'fourier-transform'
  | 'filtering'
  | 'compression'
  | 'docs'

const GITHUB_URL = 'https://github.com/Domaduios/audio-signal-analyzer'
const REPORT_URL = `${GITHUB_URL}/blob/main/Audio_Signal_Analyzer_Report.pdf`
const MATLAB_URL = `${GITHUB_URL}/blob/main/Audio_Signal_Analyzer.m`

const NAV_ITEMS: { id: SectionId; label: string; icon: typeof Activity }[] = [
  { id: 'overview', label: 'Overview & Team', icon: Layers },
  { id: 'audio', label: 'Part 0 · Audio', icon: AudioWaveform },
  { id: 'fourier-series', label: 'Part 1 · Fourier Series', icon: Activity },
  { id: 'fourier-transform', label: 'Part 2 · FT vs FFT', icon: Sliders },
  { id: 'filtering', label: 'Part 3 · Noise Removal Lab', icon: Filter },
  { id: 'compression', label: 'Part 4 · Compression', icon: Minimize2 },
  { id: 'docs', label: 'Documentation', icon: BookOpen },
]

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('overview')
  const [waveView, setWaveView] = useState<'overview' | 'zoom'>('zoom')
  const [harmCount, setHarmCount] = useState<5 | 10 | 20 | 50>(50)
  const [compK, setCompK] = useState<2 | 3 | 25 | 100>(25)

  const harmKey = (`n${harmCount}`) as 'n5' | 'n10' | 'n20' | 'n50'
  const compKey = (`k${compK}`) as 'k2' | 'k3' | 'k25' | 'k100'
  const currentFsErr =
    rawData.fourierSeries.reconstructionErrors.find((e) => e.harmonics === harmCount)
      ?.relativeErrorPct ?? 0
  const currentCompRow = rawData.compression.curve.find((c) => c.K === compK)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <AudioWaveform className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white">
                BS212 Audio Signal Analyzer
              </h1>
              <p className="text-xs text-slate-400">
                {rawData.metadata.university} · {rawData.metadata.faculty}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setActiveSection('filtering')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-emerald-300 transition-colors"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Listen: Noise Removal Lab
            </button>
            <a
              href={REPORT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 hover:border-cyan-500/60 text-slate-200 transition-colors"
            >
              <FileText className="h-3.5 w-3.5 text-cyan-400" />
              4-Page PDF
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-cyan-300 transition-colors"
            >
              <GitBranch className="h-3.5 w-3.5" />
              GitHub
            </a>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto pb-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            )
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <strong>Interactive Demonstration Notice:</strong> This Vercel web companion plays the
          exported WAV audio files and displays exported numerical results verified via Python/SciPy
          matching <code className="font-mono text-amber-100">Audio_Signal_Analyzer.m</code>. It
          does not execute MATLAB in the browser.
        </div>

        {/* SECTION: OVERVIEW */}
        {activeSection === 'overview' && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                  {rawData.metadata.courseCode} · {rawData.metadata.courseName}
                </div>
                <h2 className="text-xl font-bold text-white">
                  {rawData.metadata.projectTitle}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  A five-member university team project implementing a complete MATLAB/Octave
                  digital signal processing pipeline on a 44.1 kHz stereo WAV recording (C-major
                  triad chord: 261.6, 329.6, 392.0 Hz) plus a real human speech denoising
                  demonstration.
                </p>
                <div className="pt-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2">
                    <Users className="h-3.5 w-3.5 text-cyan-400" />
                    Project Team (5 Members)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                    {rawData.metadata.teamMembers.map((m) => (
                      <div
                        key={m.id}
                        className="px-3 py-2 rounded-md bg-slate-950 border border-slate-800 flex items-center justify-between"
                      >
                        <span className="text-white font-medium">{m.name}</span>
                        <span className="text-cyan-400 font-mono">{m.id}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 grid grid-cols-2 gap-3 content-start">
                <MetricCard label="Sampling Rate" value={`${rawData.audio.samplingFrequencyHz.toLocaleString()} Hz`} />
                <MetricCard label="Analysis Clip" value={`${rawData.audio.clipDurationSec.toFixed(1)} s (${rawData.audio.clipSamples.toLocaleString()} pts)`} />
                <MetricCard label="Chord SNR Gain" value={`+${rawData.filtering.snrImprovementDb} dB`} accent="emerald" />
                <MetricCard label="Speech SNR Gain" value={`+${rawData.speech.snrImprovementDb} dB`} accent="emerald" />
                <MetricCard label="Selected K" value={`K = ${rawData.compression.selectedK} (${rawData.compression.selectedRelErrorPct}%)`} accent="cyan" />
                <MetricCard label="Comp. Ratio" value="1,323.0x" accent="cyan" />
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h3 className="text-sm font-semibold text-white mb-4">
                5-Stage Mathematical Analysis Workflow
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {[
                  { step: 'Part 0', title: 'Load & Clip', desc: 'audioread, mono Channel 1, 3.0 s clip (132,300 samples)' },
                  { step: 'Part 1', title: 'Fourier Series', desc: 'T = 0.05 s, N = 50 Euler coefficients via trapz' },
                  { step: 'Part 2', title: 'FT vs. FFT', desc: 'trapz (0–4000 Hz, 5 Hz step) vs. scaled FFT (0.333 Hz)' },
                  { step: 'Part 3', title: 'Noise Removal', desc: 'randn (σ=0.1), fc = 600 Hz LPF, Clean → Noisy → Filtered WAVs' },
                  { step: 'Part 4', title: 'Compression', desc: 'Top-K conjugate-symmetric FFT bins, K = 50 (1,323×)' },
                ].map((w) => (
                  <div
                    key={w.step}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-1"
                  >
                    <div className="text-xs font-mono text-cyan-400">{w.step}</div>
                    <div className="text-sm font-semibold text-white">{w.title}</div>
                    <div className="text-xs text-slate-400 leading-relaxed">{w.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION: PART 0 AUDIO */}
        {activeSection === 'audio' && (
          <section className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard label="Sampling Frequency" value={`${rawData.audio.samplingFrequencyHz.toLocaleString()} Hz`} />
              <MetricCard label="Clip Duration" value={`${rawData.audio.clipDurationSec.toFixed(2)} s`} />
              <MetricCard label="Clip Samples" value={rawData.audio.clipSamples.toLocaleString()} />
              <MetricCard label="Peak / RMS" value={`${rawData.audio.peakAmplitude.toFixed(4)} / ${rawData.audio.rmsAmplitude.toFixed(4)}`} />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white">Original Audio Waveform</h2>
                  <p className="text-xs text-slate-400">
                    {rawData.audio.filename} · Channel 1 mono extraction
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setWaveView('zoom')}
                    className={`px-3 py-1 rounded text-xs font-medium ${
                      waveView === 'zoom'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    50 ms Zoom
                  </button>
                  <button
                    onClick={() => setWaveView('overview')}
                    className={`px-3 py-1 rounded text-xs font-medium ${
                      waveView === 'overview'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    Full 3.0 s Clip
                  </button>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={
                      waveView === 'zoom'
                        ? rawData.audio.waveformZoom50ms
                        : rawData.audio.waveformOverview
                    }
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey={waveView === 'zoom' ? 'tMs' : 't'}
                      stroke="#94a3b8"
                      fontSize={11}
                      tickFormatter={(v) => (waveView === 'zoom' ? `${v} ms` : `${v} s`)}
                    />
                    <YAxis stroke="#94a3b8" fontSize={11} domain={[-0.35, 0.35]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        fontSize: '12px',
                      }}
                    />
                    <Line type="monotone" dataKey="amp" name="Amplitude" stroke="#22d3ee" strokeWidth={1.8} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        )}

        {/* SECTION: PART 1 FOURIER SERIES */}
        {activeSection === 'fourier-series' && (
          <section className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard label="Period T" value={`${rawData.fourierSeries.segmentDurationSec} s (${rawData.fourierSeries.segmentSamples} pts)`} />
              <MetricCard label="Fundamental f0" value={`${rawData.fourierSeries.fundamentalFreqHz} Hz`} />
              <MetricCard label="DC Term a0" value={rawData.fourierSeries.a0.toFixed(6)} />
              <MetricCard label={`N = ${harmCount} Rel. Error`} value={`${currentFsErr}%`} accent="cyan" />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Fourier Series Reconstruction (T = 0.05 s)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Select harmonic count N to compare numerical Euler synthesis against the original segment.
                  </p>
                </div>
                <div className="flex gap-2">
                  {([5, 10, 20, 50] as const).map((n) => (
                    <button
                      key={n}
                      onClick={() => setHarmCount(n)}
                      className={`px-3 py-1.5 rounded text-xs font-mono font-medium ${
                        harmCount === n
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      N = {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rawData.fourierSeries.reconstructions}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="tMs" stroke="#94a3b8" fontSize={11} unit=" ms" />
                    <YAxis stroke="#94a3b8" fontSize={11} domain={[-0.35, 0.35]} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
                    <Legend />
                    <Line type="monotone" dataKey="original" name="Original Segment" stroke="#94a3b8" strokeWidth={1.6} dot={false} />
                    <Line type="monotone" dataKey={harmKey} name={`Reconstructed (N=${harmCount})`} stroke="#f43f5e" strokeWidth={1.8} strokeDasharray="4 3" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-white">Amplitude Spectrum A<sub>n</sub> (n = 1 .. 50)</h3>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rawData.fourierSeries.coefficients}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="n" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
                      <Bar dataKey="An" name="Amplitude An" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-white">Phase Spectrum &phi;<sub>n</sub> = atan2(&minus;b<sub>n</sub>, a<sub>n</sub>)</h3>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rawData.fourierSeries.coefficients}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="n" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} domain={[-3.2, 3.2]} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
                      <Bar dataKey="phi" name="Phase (rad)" fill="#f59e0b" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SECTION: PART 2 FOURIER TRANSFORM */}
        {activeSection === 'fourier-transform' && (
          <section className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard label="trapz Step" value={`${rawData.fourierTransform.trapzStepHz} Hz`} />
              <MetricCard label="FFT Resolution" value={`${rawData.fourierTransform.fftResolutionHz} Hz`} />
              <MetricCard label="trapz Runtime" value={`${rawData.fourierTransform.trapzTimeSec.toFixed(2)} s`} />
              <MetricCard label="FFT Runtime" value={`${(rawData.fourierTransform.fftTimeSec * 1000).toFixed(2)} ms`} accent="emerald" />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <h2 className="text-base font-semibold text-white">
                Numerical Integration (trapz) vs. FFT (Zoomed 200 – 500 Hz)
              </h2>
              <p className="text-xs text-slate-400">
                Because the 3.0 s clip has a 0.333 Hz main-lobe width, the 5 Hz numerical grid
                samples near 330 Hz and 260 Hz but steps past the sharp 392.0 Hz peak (picket-fence effect).
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rawData.fourierTransform.comparisonSpectrum200to500Hz}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="freqHz" stroke="#94a3b8" fontSize={11} unit=" Hz" />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
                    <Legend />
                    <Line type="monotone" dataKey="magFft" name="FFT (0.333 Hz grid)" stroke="#10b981" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="magTrapz" name="Numerical trapz (5 Hz grid)" stroke="#f43f5e" strokeWidth={1.8} strokeDasharray="4 3" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        )}

        {/* SECTION: PART 3 NOISE REMOVAL LAB */}
        {activeSection === 'filtering' && (
          <section className="space-y-6">
            {/* Academic Audio Player Lab */}
            <div className="rounded-xl border border-cyan-500/30 bg-slate-900/80 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-cyan-400" />
                    Audio Noise Removal Lab — Academic Signal (Part 3)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Listen in order: 1. Original Clean Audio &rarr; 2. Noisy Audio (&sigma; = 0.1) &rarr; 3. Filtered Audio (f<sub>c</sub> = 600 Hz).
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  +{rawData.filtering.snrImprovementDb} dB SNR Gain
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <AudioPlayerCard
                  title="1. Original Clean Audio"
                  subtitle="C-major triad reference"
                  src="/audio/clean_audio.wav"
                  duration="3.00 s"
                  snrLabel="Reference (Clean)"
                  accent="blue"
                />
                <AudioPlayerCard
                  title="2. Noisy Audio (Before Filtering)"
                  subtitle="White Gaussian noise (σ = 0.10)"
                  src="/audio/noisy_audio.wav"
                  duration="3.00 s"
                  snrLabel={`SNR: ${rawData.filtering.snrNoisyDb} dB`}
                  accent="red"
                />
                <AudioPlayerCard
                  title="3. Filtered Audio (After Removal)"
                  subtitle="4th-Order Zero-Phase LPF (fc = 600 Hz)"
                  src="/audio/filtered_audio.wav"
                  duration="3.00 s"
                  snrLabel={`SNR: ${rawData.filtering.snrFilteredDb} dB (+${rawData.filtering.snrImprovementDb} dB)`}
                  accent="emerald"
                />
              </div>
            </div>

            {/* Real Human Speech Bonus Lab */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <Mic className="h-4 w-4 text-amber-400" />
                    Real Human Speech Denoising Demonstration
                  </h3>
                  <p className="text-xs text-slate-400">
                    Source: {rawData.speech.source} · License: {rawData.speech.license} · Cutoff f<sub>c</sub> = {rawData.speech.cutoffFreqHz} Hz
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  +{rawData.speech.snrImprovementDb} dB Speech SNR Gain
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <AudioPlayerCard
                  title="1. Clean Speech"
                  subtitle="Original spoken-voice recording"
                  src="/audio/speech_clean.wav"
                  duration={`${rawData.speech.durationSec} s`}
                  snrLabel="Reference (Clean)"
                  accent="blue"
                />
                <AudioPlayerCard
                  title="2. Noisy Speech"
                  subtitle={`White Gaussian noise (σ = ${rawData.speech.noiseSigma})`}
                  src="/audio/speech_noisy.wav"
                  duration={`${rawData.speech.durationSec} s`}
                  snrLabel={`SNR: ${rawData.speech.snrNoisyDb} dB`}
                  accent="red"
                />
                <AudioPlayerCard
                  title="3. Filtered Speech"
                  subtitle={`Voice-band LPF (fc = ${rawData.speech.cutoffFreqHz} Hz)`}
                  src="/audio/speech_filtered.wav"
                  duration={`${rawData.speech.durationSec} s`}
                  snrLabel={`SNR: ${rawData.speech.snrFilteredDb} dB (+${rawData.speech.snrImprovementDb} dB)`}
                  accent="emerald"
                />
              </div>
            </div>

            {/* Time-Domain Waveform Comparison */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Time-Domain Denoising Comparison (First 40 ms)
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rawData.filtering.waveformsZoom40ms}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="tMs" stroke="#94a3b8" fontSize={11} unit=" ms" />
                    <YAxis stroke="#94a3b8" fontSize={11} domain={[-0.45, 0.45]} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
                    <Legend />
                    <Line type="monotone" dataKey="noisy" name="Noisy" stroke="#f87171" strokeWidth={1} dot={false} />
                    <Line type="monotone" dataKey="clean" name="Clean" stroke="#60a5fa" strokeWidth={1.6} dot={false} />
                    <Line type="monotone" dataKey="filtered" name="Filtered (fc=600 Hz)" stroke="#10b981" strokeWidth={2} strokeDasharray="4 2" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        )}

        {/* SECTION: PART 4 COMPRESSION */}
        {activeSection === 'compression' && (
          <section className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard label="Acceptable Criterion" value={`<= ${rawData.compression.acceptableThresholdPct}% Error`} />
              <MetricCard label="Selected K" value={`K = ${rawData.compression.selectedK} pairs`} accent="cyan" />
              <MetricCard label="Selected Error" value={`${rawData.compression.selectedRelErrorPct}%`} accent="emerald" />
              <MetricCard label="Compression Ratio" value="1,323.0x" />
            </div>

            <AudioPlayerCard
              title={`Compressed Audio Playback (K = ${rawData.compression.selectedK} Conjugate-Symmetric Components)`}
              subtitle={`100 non-zero FFT bins out of 132,300 · ${rawData.compression.selectedRelErrorPct}% relative error`}
              src="/audio/compressed_audio.wav"
              duration="3.00 s"
              snrLabel="1,323× Compression"
              accent="blue"
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <h2 className="text-base font-semibold text-white">Relative Reconstruction Error vs. K</h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={rawData.compression.curve}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="K" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
                      <ReferenceLine y={5} stroke="#ef4444" strokeDasharray="4 4" label={{ value: '5% Limit', fill: '#ef4444', fontSize: 11 }} />
                      <Line type="monotone" dataKey="relativeErrorPct" name="Relative Error (%)" stroke="#22d3ee" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-white">Waveform Reconstruction (K = {compK})</h2>
                    <p className="text-xs text-slate-400">
                      Error: {currentCompRow?.relativeErrorPct}% · Ratio: {currentCompRow?.compressionRatio}×
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {([2, 3, 25, 100] as const).map((k) => (
                      <button
                        key={k}
                        onClick={() => setCompK(k)}
                        className={`px-2.5 py-1 rounded text-xs font-mono ${
                          compK === k
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'bg-slate-950 text-slate-400 border border-slate-800'
                        }`}
                      >
                        K={k}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={rawData.compression.waveformsZoom40ms}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="tMs" stroke="#94a3b8" fontSize={11} unit=" ms" />
                      <YAxis stroke="#94a3b8" fontSize={11} domain={[-0.35, 0.35]} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
                      <Line type="monotone" dataKey="original" name="Original" stroke="#64748b" strokeWidth={1.5} dot={false} />
                      <Line type="monotone" dataKey={compKey} name={`K = ${compK}`} stroke="#38bdf8" strokeWidth={1.8} strokeDasharray="4 2" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SECTION: DOCUMENTATION */}
        {activeSection === 'docs' && (
          <section className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <h2 className="text-base font-semibold text-white">Academic Deliverables & Links</h2>
                <div className="space-y-2 pt-1 text-sm">
                  <a href={MATLAB_URL} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-colors">
                    <span className="font-mono text-xs text-cyan-300">Audio_Signal_Analyzer.m</span>
                    <ExternalLink className="h-4 w-4 text-slate-400" />
                  </a>
                  <a href={REPORT_URL} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-colors">
                    <span className="font-mono text-xs text-cyan-300">Audio_Signal_Analyzer_Report.pdf (4 Pages)</span>
                    <ExternalLink className="h-4 w-4 text-slate-400" />
                  </a>
                  <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-colors">
                    <span className="font-mono text-xs text-cyan-300">github.com/Domaduios/audio-signal-analyzer</span>
                    <ExternalLink className="h-4 w-4 text-slate-400" />
                  </a>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <h2 className="text-base font-semibold text-white">MATLAB / Octave Execution</h2>
                <ol className="list-decimal list-inside text-xs text-slate-300 space-y-2 leading-relaxed">
                  <li>Open MATLAB (or GNU Octave 11.3.0 GUI) in the repository root.</li>
                  <li>Run <code className="font-mono text-cyan-300">Audio_Signal_Analyzer</code> from top to bottom.</li>
                  <li>All figures stay open (<code className="font-mono text-cyan-300">show_figures = true</code>) and save to <code className="font-mono text-cyan-300">figures/</code>.</li>
                  <li>Audio plays sequentially (<code className="font-mono text-cyan-300">Clean &rarr; Noisy &rarr; Filtered</code>) and exports to WAV files.</li>
                </ol>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">Generated Figures Gallery</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { file: 'original_waveform.png', title: 'Part 0: Original Waveform' },
                  { file: 'fourier_series.png', title: 'Part 1: Fourier Series Spectra' },
                  { file: 'fourier_reconstruction.png', title: 'Part 1: Harmonic Reconstructions' },
                  { file: 'numerical_fourier_transform.png', title: 'Part 2: Numerical FT (trapz)' },
                  { file: 'fft_comparison.png', title: 'Part 2: trapz vs. FFT' },
                  { file: 'noise_removal_comparison.png', title: 'Part 3: Noise Removal Comparison' },
                  { file: 'compression_error.png', title: 'Part 4: Compression Error vs. K' },
                  { file: 'compression_reconstruction.png', title: 'Part 4: Compressed Waveforms' },
                ].map((fig) => (
                  <div key={fig.file} className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 space-y-2">
                    <img src={`/figures/${fig.file}`} alt={fig.title} className="w-full rounded border border-slate-800" loading="lazy" />
                    <div className="text-xs text-slate-300 font-medium">{fig.title}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

function AudioPlayerCard({
  title,
  subtitle,
  src,
  duration,
  snrLabel,
  accent,
}: {
  title: string
  subtitle: string
  src: string
  duration: string
  snrLabel: string
  accent: 'blue' | 'red' | 'emerald'
}) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)

  const borderStyle =
    accent === 'red'
      ? 'border-rose-500/30'
      : accent === 'emerald'
      ? 'border-emerald-500/40'
      : 'border-blue-500/30'

  const badgeStyle =
    accent === 'red'
      ? 'bg-rose-500/15 text-rose-300'
      : accent === 'emerald'
      ? 'bg-emerald-500/15 text-emerald-300'
      : 'bg-blue-500/15 text-blue-300'

  const togglePlay = () => {
    const el = audioRef.current
    if (!el) return
    if (playing) {
      el.pause()
      setPlaying(false)
    } else {
      el.play()
      setPlaying(true)
    }
  }

  return (
    <div className={`rounded-lg border ${borderStyle} bg-slate-950/90 p-4 space-y-3`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-white">{title}</div>
          <div className="text-xs text-slate-400">{subtitle}</div>
        </div>
        <span className={`px-2 py-0.5 rounded text-[11px] font-mono ${badgeStyle}`}>
          {snrLabel}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={togglePlay}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-colors"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <span className="text-xs font-mono text-slate-400">{duration}</span>
      </div>

      <audio
        ref={audioRef}
        src={src}
        controls
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        className="w-full h-8"
      />
    </div>
  )
}

function MetricCard({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent?: 'cyan' | 'emerald'
}) {
  const color =
    accent === 'emerald'
      ? 'text-emerald-400'
      : accent === 'cyan'
      ? 'text-cyan-300'
      : 'text-white'
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
      <div className="text-[11px] uppercase tracking-wider text-slate-400">{label}</div>
      <div className={`text-sm sm:text-base font-semibold font-mono mt-1 ${color}`}>{value}</div>
    </div>
  )
}
