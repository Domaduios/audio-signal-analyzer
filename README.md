# BS212 Audio Signal Analyzer

An end-to-end MATLAB / GNU Octave digital signal processing project and interactive web companion for **BS212 — Mathematics (3): Differential Equations and Fourier Transforms** at **Innovation University**.

## Team Members

| # | Team Member | Student ID |
| :---: | :--- | :--- |
| 1 | **Domaduios Youssef** | `24030159` |
| 2 | **Abanoub Bahaa** | `24030025` |
| 3 | **Mohamed Abdou** | `24030030` |
| 4 | **Mariam Mohamed** | `24030054` |
| 5 | **Shahd Alaa** | `25030087` |

- **University:** Innovation University
- **Faculty:** Faculty of Computers and Information Technology
- **Course:** BS212 — Mathematics (3)

## Project Overview & Objectives

1. **Part 0 — Audio Loading & Visualization:** Load `sample-5s-stereo-44100.wav` via `audioread`, extract mono Channel 1, slice a 3.0 s clip (132,300 samples at 44,100 Hz), and plot the waveform.
2. **Part 1 — Fourier Series:** Approximate a 0.05 s segment ($T = 0.05\text{ s}, \omega_0 = 2\pi/T$) using numerical Euler coefficients ($N = 50$) via `trapz`, convert to amplitude-phase form via `atan2`, plot with `stem`, and compare reconstructions for $N \in \{5, 10, 20, 50\}$.
3. **Part 2 — Numerical Fourier Transform vs. FFT:** Compute $X(f)$ for $f = 0\dots 4000\text{ Hz}$ in 5 Hz steps using `trapz` (without FFT), mark spectral peaks, and compare against scaled `fft` ($\Delta f = 0.333\text{ Hz}$).
4. **Part 3 — Noise Addition, Removal & Audio Playback:** Add white Gaussian noise ($\sigma = 0.1$, `rng(42)`), apply a zero-phase 4th-order Butterworth low-pass filter ($f_c = 600\text{ Hz}$), measure SNR improvement (**1.76 dB → 17.94 dB, +16.18 dB**), play **Clean → Noisy → Filtered** sequentially, and export `clean_audio.wav`, `noisy_audio.wav`, `filtered_audio.wav`.
5. **Bonus — Real Human Speech Demonstration:** Apply noise addition ($\sigma = 0.08$) and voice-band LPF ($f_c = 3400\text{ Hz}$) to a Public Domain NASA Apollo 11 clip (`speech_input.wav`), improving SNR from **8.68 dB → 16.91 dB (+8.23 dB)** and exporting `speech_clean.wav`, `speech_noisy.wav`, `speech_filtered.wav`.
6. **Part 4 — Frequency-Domain Compression:** Retain the $K$ largest conjugate-symmetric one-sided FFT components. **$K = 50$** (100 non-zero bins, **1,323×** compression ratio) achieves **3.56%** relative error ($\le 5\%$ threshold) and exports `compressed_audio.wav`.

## Speech Sample Source & License

- **File:** `speech_input.wav` (4.50 s, 44,100 Hz mono PCM)
- **Source:** NASA Apollo 11 (*"One small step for man"*) via Wikimedia Commons (`File:Frase_de_Neil_Armstrong.ogg`)
- **License:** Public Domain (`PD-USGov-NASA`)

## MATLAB & GNU Octave Execution

- **MATLAB:** Open MATLAB in the repository root and run:
  ```matlab
  Audio_Signal_Analyzer
  ```
- **GNU Octave 11.3.0 (Windows GUI):** Launch Octave GUI (not headless `octave-cli`) so interactive figures remain visible and PNG exports succeed:
  ```powershell
  & "C:\Users\TUF F16\AppData\Local\Programs\GNU Octave\Octave-11.3.0\mingw64\bin\octave-gui.exe" --eval "cd('D:/Projects/audio-signal-analyzer'); run('Audio_Signal_Analyzer.m')"
  ```
- Set `enable_playback = true;` to hear **Clean → Noisy → Filtered** sequentially, and `show_figures = true;` to keep all figure windows open after completion.

## Limitations & Validation Notes

- MATLAB was not installed in the automated build environment; all numerical outputs, figures, and WAV files were independently verified using Python (`numpy` / `scipy` / `matplotlib`) matching `Audio_Signal_Analyzer.m`.
- The Vercel web companion is an interactive static demonstration interface that plays exported WAV files and visualizes exported results; it does not execute MATLAB in the browser.

## Deliverables & Links

- **MATLAB Script:** [`Audio_Signal_Analyzer.m`](./Audio_Signal_Analyzer.m)
- **Academic Report (4 Pages):** [`Audio_Signal_Analyzer_Report.pdf`](./Audio_Signal_Analyzer_Report.pdf)
- **GitHub Repository:** [https://github.com/Domaduios/audio-signal-analyzer](https://github.com/Domaduios/audio-signal-analyzer)
- **Live Web Companion (Vercel):** [https://audio-signal-analyzer.vercel.app](https://audio-signal-analyzer.vercel.app)
