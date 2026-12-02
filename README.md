# BS212 Audio Signal Analyzer

An end-to-end MATLAB digital signal processing project and interactive web companion for **BS212 — Mathematics (3): Differential Equations and Fourier Transforms** at **Innovation University**.

## Student & Course Information

| Field | Details |
| :--- | :--- |
| **University** | Innovation University |
| **Faculty** | Faculty of Computers and Information Technology |
| **Course** | BS212 — Mathematics (3) |
| **Project Title** | Audio Signal Analyzer |
| **Student Name** | Domaduios Youssef Farag |
| **Student ID** | 24030159 |
| **Main Language** | MATLAB (no external toolbox dependencies) |

## Project Objectives

1. Load and visualize a real 44.1 kHz stereo WAV recording (`sample-5s-stereo-44100.wav`) in the time domain after mono channel extraction.
2. Approximate a 0.05 s segment using numerical **Fourier Series** ($N = 50$) via Euler's formulas and `trapz`, and analyze amplitude/phase spectra and reconstruction convergence.
3. Compute the continuous **Fourier Transform** from 0 to 4,000 Hz in 5 Hz steps via numerical integration (`trapz`) without FFT, and compare accuracy, resolution, and computational complexity against MATLAB's `fft`.
4. Add reproducible white Gaussian noise ($\sigma = 0.1$) and design a frequency-domain zero-phase low-pass filter ($f_c = 600\text{ Hz}$) to measure **SNR improvement**.
5. Perform **frequency-domain compression** by retaining only the $K$ largest conjugate-symmetric FFT components and finding the smallest $K$ meeting a $\le 5\%$ relative error criterion.

## Technologies

- **Core Implementation:** MATLAB (`audioread`, `trapz`, `fft`, `ifft`, `atan2`, `stem`, `randn`)
- **Independent Numerical Verification:** Python 3.12 (`numpy`, `scipy`, `matplotlib`, `pypdf`)
- **Web Companion:** React 18, TypeScript, Vite, Tailwind CSS, Recharts

## Mathematical Methods & Project Parts

- **Part 0 — Audio Loading & Visualization:** Extracts Channel 1 of `sample-5s-stereo-44100.wav` ($f_s = 44{,}100\text{ Hz}$) and slices a 3.0 s clip (132,300 samples, peak 0.2999, RMS 0.1225). The signal is a sustained C-major triad chord (C4 = 261.6 Hz, E4 = 329.6 Hz, G4 = 392.0 Hz).
- **Part 1 — Fourier Series ($T = 0.05\text{ s}, f_0 = 20\text{ Hz}$):** Uses $x(t) = a_0/2 + \sum_{n=1}^{N}[a_n\cos(n\omega_0 t) + b_n\sin(n\omega_0 t)]$ with $A_n = \sqrt{a_n^2 + b_n^2}$ and $\varphi_n = \operatorname{atan2}(-b_n, a_n)$. Error drops from 99.99% ($N=5$) and 99.95% ($N=10$) to 10.60% ($N=20$) and 1.56% ($N=50$).
- **Part 2 — Numerical FT (`trapz`) vs. FFT:** Direct `trapz` on a 5 Hz grid ($O(N_f N_t)$) vs. `fft(clean)*dt` on a 0.333 Hz grid ($O(N_t \log N_t)$). Demonstrates the picket-fence effect where a 5 Hz grid steps past the narrow 0.333 Hz-wide 392.0 Hz peak.
- **Part 3 — White Noise & Low-Pass Filtering:** Adds $\sigma = 0.1$ Gaussian noise (`rng(42)`), yielding $\text{SNR}_{\text{noisy}} = 1.73\text{ dB}$. Applying a zero-phase 4th-order Butterworth LPF at $f_c = 600\text{ Hz}$ yields $\text{SNR}_{\text{filtered}} = 17.69\text{ dB}$ (**+15.96 dB** improvement).
- **Part 4 — Frequency-Domain Compression:** Retains top $K$ conjugate-symmetric one-sided FFT bins. $K = 50$ (100 non-zero bins, **1,323×** compression ratio) achieves **3.56%** relative error ($\le 5\%$ threshold).

## Repository Structure

```text
audio-signal-analyzer/
├── Audio_Signal_Analyzer.m          # Complete MATLAB script (Parts 0–4)
├── Audio_Signal_Analyzer_Report.pdf # 4-page academic PDF report
├── sample-5s-stereo-44100.wav       # Input 44.1 kHz stereo WAV recording
├── figures/                         # 9 generated analysis figures (PNG)
├── results/                         # Exported numerical results (JSON & CSV)
└── web/                             # React + TypeScript + Vite dashboard
```

## MATLAB Execution Instructions

1. Clone the repository:
   ```bash
   git clone https://github.com/Domaduios/audio-signal-analyzer.git
   cd audio-signal-analyzer
   ```
2. Open MATLAB in the repository root (where `Audio_Signal_Analyzer.m` and `sample-5s-stereo-44100.wav` reside).
3. Run:
   ```matlab
   Audio_Signal_Analyzer
   ```
   All figures will be saved to `figures/` and numerical outputs to `results/`.

## Academic Deliverables & Links

- **MATLAB Script:** [`Audio_Signal_Analyzer.m`](./Audio_Signal_Analyzer.m)
- **Academic Report (4 Pages):** [`Audio_Signal_Analyzer_Report.pdf`](./Audio_Signal_Analyzer_Report.pdf)
- **GitHub Repository:** [https://github.com/Domaduios/audio-signal-analyzer](https://github.com/Domaduios/audio-signal-analyzer)
- **Live Web Companion (Vercel):** [https://audio-signal-analyzer.vercel.app](https://audio-signal-analyzer.vercel.app)
