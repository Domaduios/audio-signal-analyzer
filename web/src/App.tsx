import { useState } from 'react'
import {
  Activity,
  AudioWaveform,
  BookOpen,
  ExternalLink,
  FileText,
  Filter,
  GitBranch,
  Layers,
  Minimize2,
  Sliders,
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
  { id: 'overview', label: 'Overview', icon: Layers },
  { id: 'audio', label: 'Part 0 · Audio', icon: AudioWaveform },
  { id: 'fourier-series', label: 'Part 1 · Fourier Series', icon: Activity },
  { id: 'fourier-transform', label: 'Part 2 · FT vs FFT', icon: Sliders },
  { id: 'filtering', label: 'Part 3 · Filtering', icon: Filter },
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
            <a
              href={REPORT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 hover:border-cyan-500/60 text-slate-200 transition-colors"
            >
              <FileText className="h-3.5 w-3.5 text-cyan-400" />
              4-Page PDF Report
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-cyan-300 transition-colors"
            >
              <GitBranch className="h-3.5 w-3.5" />
              GitHub Repo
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
        {/* Verification Transparency Banner */}
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Data Provenance:</strong> Static dashboard displaying exported numerical
            results from <code className="font-mono text-amber-100">sample-5s-stereo-44100.wav</code>{' '}
            via independent Python/SciPy verification matching{' '}
            <code className="font-mono text-amber-100">Audio_Signal_Analyzer.m</code>. Vercel
            serves this React companion; it does not execute MATLAB.
          </span>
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
                  An end-to-end MATLAB digital signal processing pipeline analyzing a 44.1 kHz
                  stereo WAV recording (C-major triad chord: C4 = 261.6 Hz, E4 = 329.6 Hz, G4 =
                  392.0 Hz) across time-domain visualization, numerical Fourier Series, continuous
                  trapezoidal Fourier Transform vs. FFT, frequency-domain noise filtering, and
                  sparse spectral compression.
                </p>
                <div className="pt-2 flex flex-wrap gap-3 text-xs">
                  <div className="px-3 py-1.5 rounded-md bg-slate-950 border border-slate-800">
                    <span className="text-slate-400">Student:</span>{' '}
                    <span className="text-white font-semibold">{rawData.metadata.studentName}</span>
                  </div>
                  <div className="px-3 py-1.5 rounded-md bg-slate-950 border border-slate-800">
                    <span className="text-slate-400">Student ID:</span>{' '}
                    <span className="text-white font-mono font-semibold">
                      {rawData.metadata.studentId}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 grid grid-cols-2 gap-3">
                <MetricCard label="Sampling Rate" value={`${rawData.audio.samplingFrequencyHz.toLocaleString()} Hz`} />
                <MetricCard label="Analysis Clip" value={`${rawData.audio.clipDurationSec.toFixed(1)} s (${rawData.audio.clipSamples.toLocaleString()} pts)`} />
                <MetricCard label="LPF SNR Gain" value={`+${rawData.filtering.snrImprovementDb} dB`} accent="emerald" />
                <MetricCard label="Selected K" value={`K = ${rawData.compression.selectedK} (${rawData.compression.selectedRelErrorPct}% err)`} accent="cyan" />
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
                  { step: 'Part 3', title: 'LPF Denoising', desc: 'randn (σ=0.1), fc = 600 Hz zero-phase Butterworth' },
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
                    <Line
                      type="monotone"
                      dataKey="amp"
                      name="Amplitude"
                      stroke="#22d3ee"
                      strokeWidth={1.8}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Amplitude Spectrum Overview (0 – 2,000 Hz)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rawData.fourierTransform.fftSpectrumOverview}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="freqHz" stroke="#94a3b8" fontSize={11} unit=" Hz" />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="magFft"
                      name="|X(f)|"
                      stroke="#38bdf8"
                      strokeWidth={1.6}
                      dot={false}
                    />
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
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="original"
                      name="Original Segment"
                      stroke="#94a3b8"
                      strokeWidth={1.6}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey={harmKey}
                      name={`Reconstructed (N=${harmCount})`}
                      stroke="#f43f5e"
                      strokeWidth={1.8}
                      strokeDasharray="4 3"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-white">
                  Amplitude Spectrum A<sub>n</sub> (n = 1 .. 50)
                </h3>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rawData.fourierSeries.coefficients}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="n" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="An" name="Amplitude An" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-white">
                  Phase Spectrum &phi;<sub>n</sub> = atan2(&minus;b<sub>n</sub>, a<sub>n</sub>)
                </h3>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rawData.fourierSeries.coefficients}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="n" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} domain={[-3.2, 3.2]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          fontSize: '12px',
                        }}
                      />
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
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="magFft"
                      name="FFT (0.333 Hz grid)"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="magTrapz"
                      name="Numerical trapz (5 Hz grid)"
                      stroke="#f43f5e"
                      strokeWidth={1.8}
                      strokeDasharray="4 3"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        )}

        {/* SECTION: PART 3 FILTERING */}
        {activeSection === 'filtering' && (
          <section className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard label="Noise Std Dev" value={`σ = ${rawData.filtering.noiseSigma}`} />
              <MetricCard label="Cutoff Frequency" value={`${rawData.filtering.cutoffFreqHz} Hz`} />
              <MetricCard label="Noisy SNR" value={`${rawData.filtering.snrNoisyDb} dB`} />
              <MetricCard label="Filtered SNR" value={`${rawData.filtering.snrFilteredDb} dB (+${rawData.filtering.snrImprovementDb} dB)`} accent="emerald" />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <h2 className="text-base font-semibold text-white">
                Time-Domain Denoising Comparison (First 40 ms)
              </h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rawData.filtering.waveformsZoom40ms}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="tMs" stroke="#94a3b8" fontSize={11} unit=" ms" />
                    <YAxis stroke="#94a3b8" fontSize={11} domain={[-0.45, 0.45]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="noisy" name="Noisy" stroke="#f87171" strokeWidth={1} dot={false} />
                    <Line type="monotone" dataKey="clean" name="Clean" stroke="#60a5fa" strokeWidth={1.6} dot={false} />
                    <Line type="monotone" dataKey="filtered" name="Filtered (fc=600 Hz)" stroke="#10b981" strokeWidth={2} strokeDasharray="4 2" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Frequency-Domain Spectrum Comparison (0 – 2,000 Hz)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rawData.filtering.spectrumComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="freqHz" stroke="#94a3b8" fontSize={11} unit=" Hz" />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="noisy" name="Noisy" stroke="#fca5a5" strokeWidth={1} dot={false} />
                    <Line type="monotone" dataKey="clean" name="Clean" stroke="#3b82f6" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="filtered" name="Filtered" stroke="#10b981" strokeWidth={1.8} dot={false} />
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <h2 className="text-base font-semibold text-white">
                  Relative Reconstruction Error vs. K
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={rawData.compression.curve}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="K" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          fontSize: '12px',
                        }}
                      />
                      <ReferenceLine y={5} stroke="#ef4444" strokeDasharray="4 4" label={{ value: '5% Limit', fill: '#ef4444', fontSize: 11 }} />
                      <Line
                        type="monotone"
                        dataKey="relativeErrorPct"
                        name="Relative Error (%)"
                        stroke="#22d3ee"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Waveform Reconstruction (K = {compK})
                    </h2>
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
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          fontSize: '12px',
                        }}
                      />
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
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <h2 className="text-base font-semibold text-white">Academic Deliverables & Links</h2>
              <p className="text-xs text-slate-400">
                All official assignment deliverables and source code are hosted in the public GitHub repository.
              </p>
              <div className="space-y-2 pt-1 text-sm">
                <a
                  href={MATLAB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-colors"
                >
                  <span className="font-mono text-xs text-cyan-300">Audio_Signal_Analyzer.m</span>
                  <ExternalLink className="h-4 w-4 text-slate-400" />
                </a>
                <a
                  href={REPORT_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-colors"
                >
                  <span className="font-mono text-xs text-cyan-300">Audio_Signal_Analyzer_Report.pdf (4 Pages)</span>
                  <ExternalLink className="h-4 w-4 text-slate-400" />
                </a>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-colors"
                >
                  <span className="font-mono text-xs text-cyan-300">github.com/Domaduios/audio-signal-analyzer</span>
                  <ExternalLink className="h-4 w-4 text-slate-400" />
                </a>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <h2 className="text-base font-semibold text-white">MATLAB Execution Instructions</h2>
              <ol className="list-decimal list-inside text-xs text-slate-300 space-y-2 leading-relaxed">
                <li>Clone the repository and open MATLAB in the project root directory.</li>
                <li>Ensure <code className="font-mono text-cyan-300">sample-5s-stereo-44100.wav</code> is in the same folder as <code className="font-mono text-cyan-300">Audio_Signal_Analyzer.m</code>.</li>
                <li>Run <code className="font-mono text-cyan-300">Audio_Signal_Analyzer</code> from top to bottom (no external toolboxes required).</li>
                <li>All 9 figures are saved to <code className="font-mono text-cyan-300">figures/</code> and numerical tables to <code className="font-mono text-cyan-300">results/</code>.</li>
              </ol>
            </div>
          </section>
        )}
      </main>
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
