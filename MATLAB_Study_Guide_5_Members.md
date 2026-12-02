# BS212 Audio Signal Analyzer — Complete 5-Member MATLAB Study Guide

**University:** Innovation University — Faculty of Computers and Information Technology  
**Course:** BS212 Mathematics (3) — Differential Equations and Fourier Transforms  
**Source Script:** \Audio_Signal_Analyzer.m\ (540 lines)

## Team Assignment Division

| # | Team Member | Student ID | Assigned Section | Lines in \Audio_Signal_Analyzer.m\ | Individual File |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 1 | **Domaduios Youssef** |  30159\ | Setup & Part 0: Load and Visualize Audio | 1–115 | [01_Domaduios_Part0.md](./study/01_Domaduios_Part0.md) |
| 2 | **Abanoub Bahaa** |  30025\ | Part 1: Fourier Series of a Short Segment | 116–210 | [02_Abanoub_Part1.md](./study/02_Abanoub_Part1.md) |
| 3 | **Mohamed Abdou** |  30030\ | Part 2: Fourier Transform (\	rapz\) & FFT | 212–298 | [03_Mohamed_Part2.md](./study/03_Mohamed_Part2.md) |
| 4 | **Mariam Mohamed** |  30054\ | Part 3: Noise Addition, LPF & Playback | 300–384 | [04_Mariam_Part3.md](./study/04_Mariam_Part3.md) |
| 5 | **Shahd Alaa** | ¨30087\ | Part 4: Compression & Bonus Speech Demo | 386–540 | [05_Shahd_Part4.md](./study/05_Shahd_Part4.md) |

---

# Study Guide — Member 1: Domaduios Youssef (`24030159`)
## Assigned Section: Setup & Part 0 — Load and Visualize Audio

---

### 1. Assigned Responsibility

- **Team Member:** Domaduios Youssef (Student ID: `24030159`)
- **Section:** Script Configuration, Portable Path Setup, and **Part 0: Load and Visualize Audio**
- **Exact Location in `Audio_Signal_Analyzer.m`:** Lines **1–115**
  - Lines `1–53`: Header, configuration flags (`enable_playback`, `show_figures`), relative path setup, and directory creation.
  - Lines `55–115`: Part 0 audio loading, mono conversion, 3.0 s clip slicing, time vector construction, amplitude statistics, and waveform plotting.
- **Important Functions Used:** `mfilename`, `fileparts`, `fullfile`, `exist`, `mkdir`, `audioread`, `size`, `round`, `min`, `length`, `max`, `abs`, `sqrt`, `mean`, `figure`, `subplot`, `plot`, `grid`, `xlabel`, `ylabel`, `title`, `xlim`, `print`.
- **Shared Dependencies:** Part 0 produces `clean`, `fs`, `dt`, `t`, and `N_samples`, which are used by every later part (Parts 1–4).

---

### 2. Code Walkthrough (Execution Order)

1. **Workspace Reset & Flags (Lines 23–33):**
   - `clear; clc; close all;` clears old variables, clears the Command Window, and closes any leftover figure windows so the script starts cleanly.
   - `enable_playback = true;` and `show_figures = true;` let the user toggle audio playback and visible figure windows from one place.
   - `fig_vis = 'on'` (when `show_figures` is `true`) ensures all figures stay open on screen after the script finishes.

2. **Portable Relative Paths (Lines 35–53):**
   - `script_dir = fileparts(mfilename('fullpath'));` automatically finds the folder where `Audio_Signal_Analyzer.m` is saved. If run in sections where `mfilename` is empty, it falls back to `pwd` (current working directory).
   - `fullfile(...)` builds OS-independent file paths (`audio_path`, `speech_path`, `fig_dir`, `results_dir`).
   - `if ~exist(fig_dir, 'dir'), mkdir(fig_dir); end` creates missing output folders automatically.
   - `if ~exist(audio_path, 'file'), error(...); end` stops immediately with a clear message if `sample-5s-stereo-44100.wav` is missing.

3. **Loading the WAV File (Lines 62–64):**
   - `[audio_raw, fs] = audioread(audio_path);` reads the WAV file into a matrix `audio_raw` normalized to `[-1, 1]` and returns the sampling frequency `fs = 44100` Hz.
   - `[total_samples, num_channels] = size(audio_raw);` gets `220500` rows (samples) and `2` columns (stereo channels).
   - `total_duration = total_samples / fs;` gives `5.00` seconds.

4. **Stereo-to-Mono Conversion (Lines 67–71):**
   - `if num_channels > 1, mono_full = audio_raw(:, 1); else, mono_full = audio_raw; end`
   - Selects **Channel 1** (left channel) so the signal becomes a 1D column vector (`220500 x 1`). Why not average both channels? In this assignment, selecting one channel preserves the exact original samples without phase cancellation if the two channels differ.

5. **Selecting the 3.0-Second Analysis Clip & Time Vector (Lines 74–82):**
   - `clip_start_sec = 0.5; clip_duration_sec = 3.0;` picks a steady 3.0 s window (between the required 1–5 s).
   - `idx_start = round(0.5 * 44100) + 1 = 22051` (MATLAB uses 1-based indexing!).
   - `idx_end = min(idx_start + round(3.0 * 44100) - 1, total_samples) = 154350`, giving `N_samples = 132300` samples.
   - `dt = 1 / fs;` is the sampling period ($\approx 22.68\ \mu\text{s}$).
   - `t = (0:N_samples - 1)' * dt;` builds a column vector starting at `0` s and ending at `(132299)/44100 = 2.999977` s.

6. **Amplitude Statistics & Plotting (Lines 84–114):**
   - `peak_amp = max(abs(clean));` finds the largest absolute sample (`0.2999`).
   - `rms_amp = sqrt(mean(clean .^ 2));` computes the Root-Mean-Square amplitude (`0.1225`).
   - `fig0 = figure(...)` creates a 2-row figure:
     - Top (`subplot(2,1,1)`): full 3.0 s waveform against `t` in seconds.
     - Bottom (`subplot(2,1,2)`): zoomed first 50 ms (`zoom_mask = t <= 0.05`) plotted in milliseconds (`t(zoom_mask) * 1000`) so the periodic beating of the chord is visible.
   - `print(fig0, fullfile(fig_dir, 'original_waveform.png'), '-dpng', '-r200');` saves a 200 DPI PNG without closing `fig0`.

---

### 3. Mathematical Explanation

- **Sampling & Time Vector:**
  $$t_k = k \cdot \Delta t = \frac{k}{f_s}, \quad k = 0, 1, \dots, N_{\text{samples}} - 1$$
  where $f_s = 44{,}100\text{ Hz}$ is the sampling rate, $\Delta t = 1/f_s$ is the sample interval, and $N_{\text{samples}} = 132{,}300$.
- **Duration:**
  $$T_{\text{clip}} = \frac{N_{\text{samples}}}{f_s} = \frac{132{,}300}{44{,}100} = 3.00\text{ s}$$
- **Peak Amplitude & RMS Amplitude:**
  $$x_{\text{peak}} = \max_{k} |x[k]|, \qquad x_{\text{RMS}} = \sqrt{\frac{1}{N_{\text{samples}}} \sum_{k=0}^{N_{\text{samples}}-1} x[k]^2}$$
  RMS measures the effective signal power/loudness: $P_{\text{avg}} = x_{\text{RMS}}^2$.

---

### 4. Expected Output

- **Command Window Output:**
  - `Sampling Freq: 44100 Hz`
  - `Original Channels: 2 (using Channel 1)`
  - `Original Samples: 220500 (5.00 s)`
  - `Analysis Clip: 0.50 s to 3.50 s (132300 samples, 3.00 s)`
  - `Peak Amplitude: ~0.2999`, `RMS Amplitude: ~0.1225`
- **Generated Plot:** `figures/original_waveform.png` (and visible window `Part 0: Original Waveform`) showing a steady amplitude envelope around $\pm 0.30$ in the 3.0 s view and smooth multi-tone oscillations in the 50 ms zoom.

---

### 5. Discussion Questions & Answers (10 Questions)

1. **What does `audioread` return?**
   It returns `[audio_raw, fs]`: the audio sample matrix normalized to `[-1, 1]` and the sampling frequency `fs` in Hz.
2. **Why is `audio_raw` a 2-column matrix, and how do we convert it to mono?**
   Because the WAV file is stereo (2 channels: Left and Right). We select Column 1 using `audio_raw(:, 1)` to obtain a single-channel vector.
3. **Why did we add `+ 1` in `idx_start = round(clip_start_sec * fs) + 1`?**
   MATLAB and Octave use 1-based array indexing, so time $t = 0$ corresponds to index `1`, not `0`.
4. **Why do we use `t = (0:N_samples - 1)' * dt` instead of `1:N_samples`?**
   To start time at exactly $t = 0\text{ s}$ and make `t` a column vector matching `clean`, avoiding dimension mismatch errors.
5. **What is the difference between Peak Amplitude and RMS Amplitude?**
   Peak amplitude (`0.2999`) is the single highest instantaneous sample; RMS (`0.1225`) is the square root of average squared amplitude, representing continuous signal energy.
6. **Why did we include a 50 ms zoomed subplot in Figure 0?**
   At 44,100 Hz, plotting 132,300 points over 3.0 s compresses individual cycles into a solid blue band. Zooming into 50 ms reveals the actual waveform shape.
7. **Why do we use `fileparts(mfilename('fullpath'))` instead of a hardcoded path like `C:\Users\...`?**
   Hardcoded paths break on the professor's computer. Relative paths make the script portable across any machine and OS.
8. **Why do we use `min(..., total_samples)` when computing `idx_end`?**
   As a safety guard against out-of-bounds indexing if a shorter audio file is ever tested.
9. **What is the Nyquist frequency of our recording?**
   $f_{\text{Nyq}} = f_s / 2 = 44{,}100 / 2 = 22{,}050\text{ Hz}$, the maximum frequency representable without aliasing.
10. **Why do we use `print(fig0, ..., '-dpng', '-r200')` instead of `saveas`?**
    `print` with `-dpng -r200` works reliably in both MATLAB and GNU Octave and guarantees crisp 200 DPI resolution while keeping the figure window open.

---

### 6. Practical Understanding (Exercises & Common Mistakes)

- **Exercise 1:** Change `clip_duration_sec` to `2.0`. How many samples will `clean` have?
  *Answer:* $2.0 \times 44{,}100 = 88{,}200$ samples.
- **Exercise 2:** What happens if you forget `'` in `(0:N_samples - 1)'`?
  *Answer:* `t` becomes a row vector (`1 x 132300`) while `clean` is a column vector (`132300 x 1`), which causes dimension mismatch or huge unintended outer-product matrices in elementwise operations.
- **Exercise 3:** Calculate the theoretical RMS of a pure sine wave of peak $0.30$: $0.30 / \sqrt{2} = 0.2121$. Why is our chord RMS (`0.1225`) lower? Because three equal-amplitude sine waves summing to peak $\approx 0.30$ have individual amplitudes $\approx 0.10$, so $\text{RMS} = \sqrt{3 \cdot (0.10^2 / 2)} \approx 0.1225$!
- **Common Mistakes:**
  1. Forgetting `close all` or closing figures before inspecting them.
  2. Plotting against sample index `1:132300` instead of time in seconds `t`.
  3. Accidentally overwriting the original `sample-5s-stereo-44100.wav` file.

---

### 7. Short Revision Sheet

- **Key Concepts:** Sampling rate (`44,100 Hz`), 1-based indexing, stereo-to-mono (`(:, 1)`), time vector (`(0:N-1)'/fs`), Peak vs. RMS, portable relative paths.
- **Functions to Memorize:** `audioread`, `size`, `round`, `max`, `abs`, `sqrt`, `mean`, `subplot`, `plot`, `print`.
- **30-Second Oral Pitch:**
  > *"In Part 0, I load the 44.1 kHz stereo WAV file using `audioread` with portable relative paths. I extract Channel 1 to convert it to mono, slice a 3.0-second analysis clip of 132,300 samples, and construct the time vector `t = (0:N-1)'/fs`. I verify the signal's peak amplitude (0.2999) and RMS amplitude (0.1225), and plot both the full 3-second envelope and a 50-millisecond zoomed view so we can see the waveform cycles clearly."*

---

# Study Guide — Member 2: Abanoub Bahaa (`24030025`)
## Assigned Section: Part 1 — Fourier Series of a Short Segment

---

### 1. Assigned Responsibility

- **Team Member:** Abanoub Bahaa (Student ID: `24030025`)
- **Section:** **Part 1: Fourier Series of a Short Segment (~0.05 s)**
- **Exact Location in `Audio_Signal_Analyzer.m`:** Lines **116–210**
- **Important Functions Used:** `round`, `trapz`, `cos`, `sin`, `hypot`, `atan2`, `max`, `angle`, `exp`, `stem`, `ones`, `norm`, `subplot`, `plot`, `print`.
- **Dependencies:** Uses `clean`, `fs`, and `dt` from Part 0.

---

### 2. Code Walkthrough (Execution Order)

1. **Segment Extraction & Fundamental Parameters (Lines 128–134):**
   - `T_seg = 0.05;` sets the segment duration to 50 ms, treated as one period $T$.
   - `N_seg = round(T_seg * fs);` gives `2205` samples.
   - `seg_offset = round(0.5 * fs) + 1;` starts 0.5 s into `clean` (index `22051`).
   - `x_seg = clean(seg_offset : seg_offset + N_seg - 1);` extracts the 2,205-sample segment.
   - `t_seg = (0:N_seg - 1)' * dt;` builds the local time vector from `0` to `~0.05` s.
   - `w0 = 2 * pi / T_seg;` computes $\omega_0 = 2\pi / 0.05 = 125.6637\text{ rad/s}$ (corresponding to $f_0 = 1/T = 20\text{ Hz}$).
   - `N_harm = 50;` sets the maximum harmonic index to 50 (up to $50 \times 20 = 1000\text{ Hz}$).

2. **Numerical Euler Coefficients via `trapz` (Lines 136–143):**
   - `a0 = (2 / T_seg) * trapz(t_seg, x_seg);` computes the DC term using trapezoidal integration.
   - Inside `for n = 1:N_harm`, `an(n)` and `bn(n)` numerically integrate $x(t)\cos(n\omega_0 t)$ and $x(t)\sin(n\omega_0 t)$ over `t_seg`.

3. **Amplitude & Phase Conversion (Lines 145–151):**
   - `An = hypot(an, bn);` computes $\sqrt{a_n^2 + b_n^2}$ without overflow/underflow.
   - `phi_n = atan2(-bn, an);` computes the 4-quadrant phase angle in $[-\pi, \pi]$ matching $A_n\cos(n\omega_0 t + \varphi_n)$.
   - `[max_An, max_n] = max(An);` finds the strongest harmonic (`n = 13`, i.e. `260 Hz`, `A_13 = 0.0989`).

4. **Starting-Point Sensitivity Check (Lines 153–165):**
   - Extracts a second 0.05 s segment shifted by `+10 ms` (`seg_offset_alt = round(0.51 * fs) + 1`), recomputes `an_alt, bn_alt, An_alt, phi_alt`, and prints `max|dAn|` and `mean|dphi|`.

5. **Plotting Spectra & Reconstructions (Lines 167–210):**
   - `fig1a` (`figures/fourier_series.png`): uses `stem(1:N_harm, An, 'filled')` for discrete amplitude lines and `stem` for phase $\varphi_n$.
   - `fig1b` (`figures/fourier_reconstruction.png`): loops over `harm_counts = [5, 10, 20, 50]`, builds `x_rec` from `a0/2` plus the truncated sum, computes `norm(x_seg - x_rec) / norm(x_seg)`, and plots each against `x_seg`.

---

### 3. Mathematical Explanation

- **Trigonometric Fourier Series Convention:**
  $$x(t) \approx \frac{a_0}{2} + \sum_{n=1}^{N} \left[ a_n \cos(n\omega_0 t) + b_n \sin(n\omega_0 t) \right], \qquad \omega_0 = \frac{2\pi}{T}$$
- **Euler Coefficient Formulas:**
  $$a_0 = \frac{2}{T}\int_0^T x(t)\,dt, \quad a_n = \frac{2}{T}\int_0^T x(t)\cos(n\omega_0 t)\,dt, \quad b_n = \frac{2}{T}\int_0^T x(t)\sin(n\omega_0 t)\,dt$$
  Because $x(t)$ is a discrete sampled audio array (no closed-form equation), symbolic integration is impossible; `trapz(t_seg, ...)` approximates each integral numerically.
- **Amplitude-Phase Conversion:**
  Using $\cos(\alpha + \varphi) = \cos\alpha\cos\varphi - \sin\alpha\sin\varphi$:
  $$A_n \cos(n\omega_0 t + \varphi_n) = (A_n\cos\varphi_n)\cos(n\omega_0 t) + (-A_n\sin\varphi_n)\sin(n\omega_0 t)$$
  Matching coefficients gives $a_n = A_n\cos\varphi_n$ and $b_n = -A_n\sin\varphi_n$, so:
  $$A_n = \sqrt{a_n^2 + b_n^2}, \qquad \varphi_n = \operatorname{atan2}(-b_n, a_n)$$

---

### 4. Expected Output

- **Numerical Values:**
  - $f_0 = 20.00\text{ Hz}$, $\omega_0 = 125.6637\text{ rad/s}$, $a_0 = -0.000863$.
  - Dominant harmonic at $n = 13$ ($260.0\text{ Hz}$, $A_{13} = 0.0989$).
  - Shifted start (+10 ms): `max|dAn| = 0.0327`, `mean|dphi| = 1.202 rad`.
  - Reconstruction relative errors:
    - $N = 5$ (up to 100 Hz): **99.99%**
    - $N = 10$ (up to 200 Hz): **99.95%**
    - $N = 20$ (up to 400 Hz): **10.60%**
    - $N = 50$ (up to 1000 Hz): **1.56%**
- **Plots:** `figures/fourier_series.png` (amplitude & phase stem plots) and `figures/fourier_reconstruction.png` (2×2 grid showing convergence as $N$ increases).

---

### 5. Discussion Questions & Answers (10 Questions)

1. **Why is the 0.05 s segment called a "periodic approximation"?**
   Because the audio is a C-major chord (261.6, 329.6, 392.0 Hz). In 0.05 s, those frequencies complete 13.08, 16.48, and 19.60 cycles—none are exact integers, so 0.05 s is not a true physical period.
2. **Why does the reconstruction error drop dramatically between $N=10$ (99.95%) and $N=20$ (10.60%)?**
   With $f_0 = 20\text{ Hz}$, $N = 10$ only reaches $200\text{ Hz}$, missing all three chord notes (261.6–392.0 Hz). $N = 20$ reaches $400\text{ Hz}$ and captures all three fundamentals.
3. **Why do we use `atan2(-bn, an)` instead of `atan(-bn / an)`?**
   `atan` only returns angles in $(-\pi/2, \pi/2)$ and fails when $a_n = 0$. `atan2` uses the signs of both arguments to cover all 4 quadrants $(-\pi, \pi]$ safely.
4. **Why is there a minus sign in `atan2(-bn, an)`?**
   Because $A_n\cos(n\omega_0 t + \varphi_n) = A_n\cos\varphi_n\cos(n\omega_0 t) - A_n\sin\varphi_n\sin(n\omega_0 t)$, so $\sin\varphi_n = -b_n / A_n$.
5. **What happens to $a_n$, $b_n$, $A_n$, and $\varphi_n$ if we shift the 0.05 s cut point?**
   Shifting the start time rotates the phases $\varphi_n$ (mean $|\Delta\varphi| = 1.202\text{ rad}$), and because the segment is not an integer number of periods, boundary discontinuities change spectral leakage, slightly altering $A_n$ (`max|dAn| = 0.0327`).
6. **Why do we use `stem` instead of `plot` for the Fourier Series spectrum?**
   Fourier Series coefficients exist only at discrete integer harmonics $n = 1, 2, \dots, N$, not continuously between them; `stem` accurately represents discrete spectral lines.
7. **What does $a_0 / 2$ represent physically?**
   The DC offset (average value of the segment over $[0, T]$). Here $a_0 \approx -0.000863 \approx 0$, meaning the audio is centered around zero.
8. **Why is the factor $2/T$ in the Euler formulas?**
   Because $\int_0^T \cos^2(n\omega_0 t)\,dt = T/2$ and $\int_0^T \sin^2(n\omega_0 t)\,dt = T/2$, so multiplying by $2/T$ normalizes the orthogonal projection.
9. **Why use `trapz` instead of `sum(x)*dt`?**
   Trapezoidal integration weights the endpoints by $1/2$, giving $O(\Delta t^2)$ accuracy instead of $O(\Delta t)$ rectangular rule accuracy.
10. **Could we reduce the error below 1.56% by increasing $N$ further?**
    Yes, up to the Nyquist limit, though boundary discontinuity from the non-integer period causes slow Gibbs-like convergence in the high-frequency tail.

---

### 6. Practical Understanding (Exercises & Common Mistakes)

- **Exercise 1:** If $T = 0.05\text{ s}$, what frequency does harmonic $n = 16$ correspond to?
  *Answer:* $f_{16} = 16 / 0.05 = 320\text{ Hz}$ (right next to E4 = 329.6 Hz).
- **Exercise 2:** Compute $A_n$ and $\varphi_n$ if $a_n = 0$ and $b_n = 0.2$.
  *Answer:* $A_n = 0.2$, $\varphi_n = \operatorname{atan2}(-0.2, 0) = -\pi/2$, so $0.2\cos(n\omega_0 t - \pi/2) = 0.2\sin(n\omega_0 t)$.
- **Exercise 3:** Explain why `N = 5` (up to 100 Hz) still has 99.99% error on this clip.
  *Answer:* Almost 100% of the signal's energy is between 261 Hz and 392 Hz, above 100 Hz.
- **Common Mistakes:**
  1. Using `a0` instead of `a0/2` in reconstruction (doubles the DC offset).
  2. Using `atan2(bn, an)` when plotting `cos(n*w0*t + phi_n)` (flips the sign of phase).
  3. Dividing by `N_seg` instead of integrating with `t_seg` and multiplying by `2/T_seg`.

---

### 7. Short Revision Sheet

- **Key Concepts:** Periodic approximation ($T = 0.05\text{ s}$, $f_0 = 20\text{ Hz}$), Euler integration via `trapz`, $a_0/2$ convention, `atan2(-bn, an)`, spectral leakage from non-integer periods.
- **Functions to Memorize:** `trapz`, `cos`, `sin`, `hypot`, `atan2`, `stem`, `norm`.
- **30-Second Oral Pitch:**
  > *"In Part 1, I extract a 0.05-second segment ($f_0 = 20\text{ Hz}$) and treat it as one period of a periodic approximation. I compute $a_0$, $a_n$, and $b_n$ numerically up to $N = 50$ using `trapz`, convert them to amplitude $A_n$ and phase $\varphi_n = \operatorname{atan2}(-b_n, a_n)$, and plot them with `stem`. Reconstructing with 5, 10, 20, and 50 harmonics shows the error dropping from 99.99% to 10.60% at $N=20$ (once we pass 261–392 Hz) and 1.56% at $N=50$."*

---

# Study Guide — Member 3: Mohamed Abdou (`24030030`)
## Assigned Section: Part 2 — Fourier Transform (`trapz`) and FFT Comparison

---

### 1. Assigned Responsibility

- **Team Member:** Mohamed Abdou (Student ID: `24030030`)
- **Section:** **Part 2: Fourier Transform (Numerical `trapz`) and FFT Comparison**
- **Exact Location in `Audio_Signal_Analyzer.m`:** Lines **212–298**
- **Important Functions Used:** `tic`, `toc`, `exp`, `trapz`, `abs`, `fft`, `find`, `sort`, `plot`, `text`, `subplot`, `legend`, `print`.
- **Dependencies:** Uses `clean`, `t`, `dt`, `fs`, and `N_samples` from Part 0. Produces `f_fft_4k`, `mag_fft_4k`, `mask_4k`, and spectral knowledge used to choose `fc = 600 Hz` in Part 3.

---

### 2. Code Walkthrough (Execution Order)

1. **Frequency Grid for Numerical FT (Lines 219–220):**
   - `f_num = (0:5:4000)';` creates 801 frequency points from 0 to 4000 Hz in 5 Hz steps.
   - `X_num = zeros(size(f_num));` preallocates memory for speed.

2. **Direct Numerical Integration via `trapz` (Lines 222–231):**
   - `tic; ... time_trapz = toc;` measures exact runtime.
   - `block_size = 25;` processes 25 frequencies at a time so the complex matrix `E` (`25 x 132300`) uses ~53 MB instead of 1.7 GB.
   - `E = exp(-1i * 2 * pi * (f_blk * t'));` computes $e^{-j2\pi f t}$ for each frequency row and time column.
   - `X_num(b:b_end) = trapz(t, E .* clean.', 2);` integrates along dimension 2 (time) using trapezoidal quadrature—**zero FFT used**.
   - `mag_num = abs(X_num);` takes the magnitude $|X(f)|$.

3. **Separate FFT Calculation (Lines 233–239):**
   - `X_fft_full = fft(clean) * dt;` computes the Fast Fourier Transform and scales by `dt = 1/fs` so its units ($\text{Amplitude}\cdot\text{s}$) match the continuous integral $\int x(t) e^{-j2\pi ft} dt$.
   - `f_fft_full = (0:N_samples - 1)' * (fs / N_samples);` builds the FFT frequency axis with spacing $\Delta f = 44100 / 132300 = 0.3333\text{ Hz}$.
   - `mask_4k = f_fft_full <= 4000;` filters to 0–4000 Hz for fair comparison.

4. **Toolbox-Free Peak Detection (Lines 241–257):**
   - Instead of `findpeaks` (which requires Signal Processing Toolbox), a simple loop checks `mag_num(i) > mag_num(i-1) && mag_num(i) >= mag_num(i+1)` above 5% of max, then sorts descending to mark the top peaks.

5. **Plotting (Lines 260–298):**
   - `fig2a` (`figures/numerical_fourier_transform.png`): plots $|X_{\text{num}}(f)|$ with red markers on detected peaks.
   - `fig2b` (`figures/fft_comparison.png`): top subplot compares full 0–4000 Hz; bottom subplot zooms into **200–450 Hz** so both the 0.333 Hz FFT peaks and 5 Hz `trapz` samples are clearly visible.

---

### 3. Mathematical Explanation

- **Continuous Fourier Transform (approximated over $[0, T_{\text{clip}}]$):**
  $$X(f) = \int_0^{T_{\text{clip}}} x(t) e^{-j 2\pi f t}\,dt$$
  Evaluated on $f_m = 5m\text{ Hz}$ ($m = 0,\dots,800$) using `trapz`.
- **Discrete Fourier Transform (FFT) & Normalization:**
  $$X_{\text{DFT}}[k] = \sum_{n=0}^{N-1} x[n] e^{-j 2\pi k n / N} \implies X_{\text{approx}}(f_k) = X_{\text{DFT}}[k] \cdot \Delta t$$
  Multiplying `fft(clean)` by $\Delta t = 1/f_s$ turns the discrete sum into a Riemann-sum approximation of the continuous integral!
- **Frequency Resolution & Computational Cost:**
  - Numerical `trapz`: $\Delta f = 5\text{ Hz}$ (user-chosen), complexity $O(N_f \cdot N_t) = 801 \times 132{,}300 \approx 1.06 \times 10^8$ operations.
  - FFT: $\Delta f = f_s / N_{\text{samples}} = 1 / T_{\text{clip}} = 0.3333\text{ Hz}$, complexity $O(N_t \log_2 N_t) \approx 2.25 \times 10^6$ operations (orders of magnitude faster!).

---

### 4. Expected Output

- **Runtime:** `trapz` takes several seconds; `fft` takes milliseconds.
- **Picket-Fence Effect Observation:** Because the 3.0 s clip has a narrow $0.333\text{ Hz}$ main lobe, the `fft` clearly shows all three chord peaks (`261.6 Hz`, `329.6 Hz`, `392.0 Hz`), while the coarse `5 Hz` `trapz` grid hits near `330.0 Hz` (`|X| = 0.01463`) and `260.0 Hz` (`|X| = 0.00341`) but steps right over `392.0 Hz` (between 390 and 395 Hz).
- **Plots:** `figures/numerical_fourier_transform.png` and `figures/fft_comparison.png`.

---

### 5. Discussion Questions & Answers (10 Questions)

1. **Why do we multiply `fft(clean)` by `dt`?**
   Without `dt`, `fft` sums samples without multiplying by $\Delta t$, making `|fft|` $f_s = 44{,}100$ times larger than the continuous integral `trapz`. Multiplying by `dt` unifies the vertical axis.
2. **Why did `trapz` miss the 392.0 Hz peak while `fft` caught it?**
   The 3.0 s rectangular window has a sinc main-lobe width of $1/3.0 = 0.333\text{ Hz}$. A 5 Hz step (`390, 395 Hz`) is wider than the peak and steps right past `392.0 Hz`—known as the **picket-fence effect**.
3. **Why is `trapz` so much slower than `fft`?**
   Direct integration evaluates $N_f \times N_t$ complex exponentials ($O(N_f N_t)$), whereas FFT uses divide-and-conquer symmetry ($O(N_t \log N_t)$).
4. **Why did we process `f_num` in blocks of 25 frequencies?**
   Creating an `801 x 132300` complex double matrix at once requires ~1.7 GB of RAM; `block_size = 25` keeps memory around 53 MB while still vectorizing `trapz`.
5. **What determines the FFT frequency resolution $\Delta f$?**
   $\Delta f = f_s / N_{\text{samples}} = 1 / T_{\text{clip}}$. Longer recording duration gives finer frequency resolution.
6. **Why do we only plot up to 4000 Hz when Nyquist is 22,050 Hz?**
   The assignment specifies 0–4000 Hz, and all musical energy in this chord lies below 500 Hz.
7. **Why did we write a custom peak-finder loop instead of `findpeaks`?**
   `findpeaks` requires the Signal Processing Toolbox; our built-in loop works in base MATLAB and GNU Octave with zero toolbox dependencies.
8. **Are the `trapz` and `fft` curves identical at shared frequencies?**
   Nearly identical—slight differences come from trapezoidal endpoint weighting vs. FFT's rectangular sum.
9. **What are the dominant frequencies found in the audio?**
   C4 (`261.6 Hz`), E4 (`329.6 Hz`), and G4 (`392.0 Hz`) — a C-major triad chord.
10. **How does Part 2 help Part 3?**
    Part 2 proves 100% of the clean signal's energy is below 500 Hz, which directly justifies choosing `fc = 600 Hz` for the low-pass filter in Part 3.

---

### 6. Practical Understanding (Exercises & Common Mistakes)

- **Exercise 1:** If you cut a 1.0 s clip instead of 3.0 s, what is the new FFT resolution $\Delta f$?
  *Answer:* $\Delta f = 1 / 1.0 = 1.0\text{ Hz}$.
- **Exercise 2:** Why does `f_fft_full` go up to `fs`, not `fs/2`?
  *Answer:* `fft` returns a two-sided spectrum (`0` to `fs`, where `fs/2` to `fs` represents negative frequencies); `mask_4k` selects only `0` to `4000 Hz`.
- **Exercise 3:** How many points are in `f_num = (0:5:4000)'`?
  *Answer:* $(4000 - 0)/5 + 1 = 801$ points.
- **Common Mistakes:**
  1. Forgetting `* dt` on `fft(clean)` (makes FFT 44,100× taller than `trapz`).
  2. Using `.'` vs `'` (conjugate transpose!) on complex arrays—always use `.'` when transposing `clean`!
  3. Calling `fft` inside Part 2.1 when `trapz` is required.

---

### 7. Short Revision Sheet

- **Key Concepts:** Continuous FT via `trapz` ($O(N_f N_t)$), FFT scaling (`* dt`), frequency resolution ($\Delta f = 1/T_{\text{clip}}$), picket-fence effect, C-major triad (`261.6, 329.6, 392.0 Hz`).
- **Functions to Memorize:** `trapz`, `exp`, `fft`, `abs`, `tic`, `toc`, `find`, `sort`.
- **30-Second Oral Pitch:**
  > *"In Part 2, I compute the Fourier Transform from 0 to 4000 Hz in 5 Hz steps directly using `trapz` without FFT, and compare it against `fft(clean)*dt`. Scaling by `dt` puts both spectra in the same units. FFT is orders of magnitude faster ($O(N\log N)$ vs $O(N_f N)$) and has 0.333 Hz resolution, revealing all three C-major chord peaks (261.6, 329.6, 392.0 Hz), whereas the 5 Hz `trapz` grid steps past the narrow 392 Hz peak due to the picket-fence effect."*

---

# Study Guide — Member 4: Mariam Mohamed (`24030054`)
## Assigned Section: Part 3 — Noise Addition, Low-Pass Filtering & Audio Playback

---

### 1. Assigned Responsibility

- **Team Member:** Mariam Mohamed (Student ID: `24030054`)
- **Section:** **Part 3: Noise Addition, Low-Pass Filtering, SNR, WAV Export & Playback**
- **Exact Location in `Audio_Signal_Analyzer.m`:** Lines **300–384**
- **Important Functions Used:** `rng`, `randn`, `size`, `fft`, `min`, `ifft`, `real`, `sum`, `log10`, `audiowrite`, `max`, `sound`, `pause`, `subplot`, `plot`, `print`.
- **Dependencies:** Uses `clean`, `fs`, `t`, and `N_samples` from Part 0, and `fc = 600 Hz` justified by the Part 2 spectrum.

---

### 2. Code Walkthrough (Execution Order)

1. **Adding Reproducible White Gaussian Noise (Lines 307–309):**
   - `rng(42);` fixes the random number generator seed so the exact same noise is produced on every run.
   - `noise_amp = 0.1;` sets noise standard deviation $\sigma = 0.1$.
   - `noisy_audio = clean + noise_amp * randn(size(clean));` adds zero-mean Gaussian noise across all frequencies (0 to 22,050 Hz).

2. **Frequency-Domain Zero-Phase Butterworth LPF (Lines 311–319):**
   - `X_noisy = fft(noisy_audio);` transforms the noisy signal to the frequency domain.
   - `f_two_sided = (0:N_samples - 1)' * (fs / N_samples);`
   - `f_dist = min(f_two_sided, fs - f_two_sided);` computes symmetric frequency distance from DC (`0` Hz) for both positive (`0..fs/2`) and negative (`fs/2..fs`) frequencies.
   - `fc = 600;` Hz (chosen from Part 2 because 100% of clean chord energy is $\le 400\text{ Hz}$).
   - `H = 1 ./ (1 + (f_dist / fc) .^ 8);` builds a **4th-order zero-phase Butterworth** magnitude response ($2 \times 4 = 8$ in the exponent). Because `H` is real and even-symmetric (`H(k) == H(N-k)`), it introduces **zero phase distortion** and preserves conjugate symmetry!
   - `Y_filt = X_noisy .* H;` attenuates high-frequency noise above 600 Hz.
   - `filtered_audio = real(ifft(Y_filt));` converts back to time domain (`real` strips `~1e-16` floating-point imaginary rounding error).

3. **SNR Calculation (Lines 321–323):**
   - `snr_noisy = 10 * log10(sum(clean .^ 2) / sum((noisy_audio - clean) .^ 2));`
   - `snr_filtered = 10 * log10(sum(clean .^ 2) / sum((filtered_audio - clean) .^ 2));`
   - `snr_improvement = snr_filtered - snr_noisy;`

4. **WAV Export, Plots & Sequential Playback (Lines 331–384):**
   - Exports `clean_audio.wav`, `noisy_audio.wav`, and `filtered_audio.wav` (using `max(min(..., 0.999), -0.999)` as a safety clamp against clipping without normalizing away relative loudness).
   - Saves `figures/noisy_audio.png`, `figures/filtered_audio.png`, and `figures/noise_removal_comparison.png`.
   - When `enable_playback == true`, prints clear banners and plays **Clean → Noisy → Filtered** sequentially, using `pause(play_dur + 0.6)` so clips never overlap.

---

### 3. Mathematical Explanation

- **White Gaussian Noise Model:**
  $$x_{\text{noisy}}(t) = x_{\text{clean}}(t) + \sigma \, n(t), \qquad n(t) \sim \mathcal{N}(0, 1), \quad \sigma = 0.1$$
  "White" means its power spectral density is flat across all frequencies from $0$ to $f_s/2 = 22{,}050\text{ Hz}$.
- **Zero-Phase 4th-Order Butterworth Filter:**
  $$H(f) = \frac{1}{1 + \left(\frac{f_{\text{dist}}}{f_c}\right)^{2p}}, \qquad p = 4 \implies 2p = 8, \quad f_c = 600\text{ Hz}$$
  *Note on `filtfilt`:* In time-domain filtering, `filtfilt` achieves zero-phase filtering by running an IIR filter forward and backward (which squares the magnitude response and cancels phase delay, requiring Signal Processing Toolbox). Here, multiplying `fft(noisy_audio)` by the real, even-symmetric `H(f)` achieves the exact same **zero-phase** behavior using only base MATLAB/Octave `fft`/`ifft`!
- **Signal-to-Noise Ratio (SNR in dB):**
  $$\text{SNR}_{\text{dB}} = 10 \log_{10} \left( \frac{\sum x_{\text{clean}}[n]^2}{\sum \left(x_{\text{test}}[n] - x_{\text{clean}}[n]\right)^2} \right)$$
  Every $+3\text{ dB}$ doubles the signal-to-noise power ratio; $+10\text{ dB}$ is $10\times$ power improvement.

---

### 4. Expected Output

- **Actual Octave Results:**
  - `SNR (Noisy) = 1.76 dB`
  - `SNR (Filtered) = 17.94 dB`
  - `SNR Improvement = +16.18 dB` (~41× noise power reduction!)
- **Exported Files:** `clean_audio.wav`, `noisy_audio.wav`, `filtered_audio.wav` (44,100 Hz, 3.00 s).
- **Plots:** `figures/noisy_audio.png`, `figures/filtered_audio.png`, `figures/noise_removal_comparison.png`.

---

### 5. Discussion Questions & Answers (10 Questions)

1. **Why do we use `rng(42)` before `randn`?**
   To make the random noise reproducible so the exact same noisy signal and SNR are obtained every time the script runs.
2. **Why is `fc = 600 Hz` an appropriate cutoff?**
   Part 2 showed 100% of the clean chord's energy is below 500 Hz (261.6–392.0 Hz). Setting `fc = 600 Hz` preserves all musical notes while rejecting ~97.3% of the 22,050 Hz noise bandwidth.
3. **Why use a Butterworth filter instead of an ideal brick-wall filter (`H = f_dist <= fc`)?**
   A sharp brick-wall discontinuity in frequency causes **Gibbs ringing** in the time domain; the smooth 4th-order Butterworth rolloff avoids ringing.
4. **Why is `f_dist = min(f_two_sided, fs - f_two_sided)` necessary?**
   MATLAB's `fft` stores negative frequencies in the upper half (`fs/2` to `fs`). Using `f_dist` ensures `H(k) == H(N-k)` so `ifft` stays real-valued.
5. **What is zero-phase filtering, and how does it compare to `filtfilt`?**
   Zero-phase filtering introduces zero time delay or phase distortion. `filtfilt` does this in the time domain (forward-backward); multiplying by a real even `H(f)` does it in the frequency domain without toolboxes.
6. **Why can't the filter achieve infinite SNR (100% noise removal)?**
   Because white noise also exists inside the passband (`0–600 Hz`), and linear frequency filtering cannot separate in-band noise from the signal.
7. **Why do we use `pause(play_dur + 0.6)` after `sound(...)`?**
   `sound()` is non-blocking (returns immediately). Without `pause`, all three clips would play simultaneously and overlap!
8. **Why don't we normalize each WAV file separately before `audiowrite`?**
   Normalizing `clean` and `noisy` separately would artificially change their relative loudness; clamping only at `±0.999` preserves true relative amplitude.
9. **What does a `+16.18 dB` SNR improvement mean physically?**
   $10^{16.18/10} \approx 41.5\times$ reduction in noise power relative to the signal.
10. **What happens if `fc` is set too low (e.g., `200 Hz`)?**
    It would filter out the chord notes themselves (261.6–392.0 Hz), destroying the music.

---

### 6. Practical Understanding (Exercises & Common Mistakes)

- **Exercise 1:** Estimate the theoretical noise reduction of a 600 Hz LPF on 22,050 Hz white noise: $10\log_{10}(22050 / 600) = 15.65\text{ dB}$ — remarkably close to our measured `+16.18 dB`!
- **Exercise 2:** Change `noise_amp` from `0.1` to `0.2`. How much does `snr_noisy` drop?
  *Answer:* Doubling noise amplitude quadruples noise power, dropping SNR by $10\log_{10}(4) \approx 6.02\text{ dB}$.
- **Exercise 3:** Why do we call `real(ifft(Y_filt))`?
  *Answer:* Floating-point arithmetic leaves tiny `1e-16i` imaginary parts that would cause `audiowrite` or `plot` to warn/error without `real(...)`.
- **Common Mistakes:**
  1. Applying `H` only to `0..fs/2` and zeroing `fs/2..fs` (halves energy and produces complex output).
  2. Calling `sound` back-to-back without `pause` (overlapping audio).
  3. Computing SNR with `20*log10` on power instead of `10*log10` on power.

---

### 7. Short Revision Sheet

- **Key Concepts:** White Gaussian noise (`randn`, `rng(42)`), symmetric two-sided FFT grid (`f_dist`), zero-phase 4th-order Butterworth (`fc = 600 Hz`), SNR in dB (`1.76 dB → 17.94 dB`, `+16.18 dB`).
- **Functions to Memorize:** `rng`, `randn`, `fft`, `ifft`, `real`, `log10`, `audiowrite`, `sound`, `pause`.
- **30-Second Oral Pitch:**
  > *"In Part 3, I add reproducible white Gaussian noise ($\sigma = 0.1$) to the clean signal, dropping SNR to 1.76 dB. Based on Part 2's spectrum, I design a zero-phase 4th-order Butterworth low-pass filter at $f_c = 600\text{ Hz}$ symmetrically across positive and negative FFT frequencies, then reconstruct with `real(ifft)`. This boosts SNR to 17.94 dB (+16.18 dB gain). Finally, I export `clean_audio.wav`, `noisy_audio.wav`, and `filtered_audio.wav`, and play them sequentially with `pause` so the listener clearly hears the noise removal."*

---

# Study Guide — Member 5: Shahd Alaa (`25030087`)
## Assigned Section: Part 4 — Frequency-Domain Compression & Bonus Speech Demo

---

### 1. Assigned Responsibility

- **Team Member:** Shahd Alaa (Student ID: `25030087`)
- **Section:** **Bonus Real Human Speech Denoising** and **Part 4: Frequency-Domain Compression**
- **Exact Location in `Audio_Signal_Analyzer.m`:** Lines **386–540**
  - Lines `386–429`: Bonus human speech denoising (`speech_input.wav` → `speech_clean.wav`, `speech_noisy.wav`, `speech_filtered.wav`).
  - Lines `431–524`: Part 4 FFT compression across 10 `K` values, `compressed_audio.wav`, playback, and error/reconstruction plots.
  - Lines `526–540`: CSV results export (`results/analysis_results.csv`).
- **Important Functions Used:** `audioread`, `fft`, `ifft`, `real`, `floor`, `abs`, `sort`, `zeros`, `mod`, `nnz`, `norm`, `ismember`, `find`, `audiowrite`, `sound`, `semilogx`, `fopen`, `fprintf`, `fclose`.
- **Dependencies:** Uses `clean`, `fs`, `t`, `zm`, `N_samples` from Part 0/3.

---

### 2. Code Walkthrough (Execution Order)

1. **Bonus Real Human Speech Denoising (Lines 389–429):**
   - Loads `speech_input.wav` (4.50 s Public Domain NASA Apollo 11 clip, `fs_sp = 44100 Hz`).
   - Adds white Gaussian noise (`sigma = 0.08`, `rng(42)`).
   - Applies a zero-phase 4th-order Butterworth LPF with **`fc_sp = 3400 Hz`** (higher than the chord's 600 Hz because human speech needs frequencies up to ~3.4 kHz for consonant intelligibility).
   - Computes speech SNR before (`8.68 dB`) and after (`16.91 dB`, `+8.23 dB` gain), exports `speech_clean.wav`, `speech_noisy.wav`, `speech_filtered.wav`, and plays them sequentially if `enable_playback` is `true`.

2. **Part 4 — One-Sided Sorting & Conjugate Symmetry (Lines 441–444):**
   - `X_clean = fft(clean);`
   - `n_unique = floor(N_samples / 2) + 1;` (`66151` unique frequencies from DC to Nyquist).
   - `mag_one_sided = abs(X_clean(1:n_unique));`
   - `[~, sort_idx] = sort(mag_one_sided, 'descend');` ranks frequency components from largest magnitude to smallest.

3. **Testing 10 Values of `K` (Lines 446–481):**
   - `K_values = [1, 2, 3, 5, 10, 25, 50, 100, 250, 500];` (10 values, exceeding the minimum 8).
   - For each `K`, `keep_u = sort_idx(1:K);` selects the `K` strongest one-sided bins.
   - For each `k` in `keep_u`, it copies `X_clean(k)` AND its conjugate partner `X_clean(N_samples - k + 2)` (skipping DC `k=1` and Nyquist `k=n_unique` which have no distinct partner).
   - `nz_count = nnz(X_comp);` counts total non-zero two-sided bins (`2*K`).
   - `x_comp = real(ifft(X_comp));` reconstructs the compressed time-domain signal.
   - `err = norm(clean - x_comp) / norm(clean);` computes relative $L_2$ error.
   - `comp_ratios(i) = N_samples / nz_count;` computes the compression ratio.

4. **Threshold Selection, Export & Plots (Lines 483–538):**
   - `acc_idx = find(rel_errors <= 0.05, 1, 'first');` finds the smallest `K` with $\le 5\%$ error (`K = 50`, `3.56%` error, `100` bins, `1323:1` ratio).
   - Exports `compressed_audio.wav`, plays it if enabled, plots `figures/compression_error.png` (`semilogx`) and `figures/compression_reconstruction.png` (`K = 2, 3, 25, 100`), and writes `results/analysis_results.csv`.

---

### 3. Mathematical Explanation

- **Sparse Frequency-Domain Compression:**
  Keep the $K$ largest one-sided DFT coefficients $\{k_1, \dots, k_K\}$ and their conjugate partners $N - k_j + 2$ (so $X_{\text{comp}}[N - k] = X_{\text{comp}}^*[k]$), setting all other bins to zero:
  $$x_{\text{comp}}[n] = \operatorname{Re}\left(\frac{1}{N} \sum_{k \in \mathcal{S}_K} X_{\text{clean}}[k] e^{j 2\pi k n / N}\right)$$
- **Relative Reconstruction Error:**
  $$E_{\text{rel}} = \frac{\| x_{\text{clean}} - x_{\text{comp}} \|_2}{\| x_{\text{clean}} \|_2} = \frac{\sqrt{\sum (x_{\text{clean}}[n] - x_{\text{comp}}[n])^2}}{\sqrt{\sum x_{\text{clean}}[n]^2}}$$
- **Compression Ratio:**
  $$\text{CR} = \frac{N_{\text{samples}}}{\text{nnz}(X_{\text{comp}})} = \frac{132{,}300}{2K}$$
- **Why Speech Needs `fc = 3400 Hz` vs. Music Chord `fc = 600 Hz`:**
  The academic chord has energy only at 261.6, 329.6, and 392.0 Hz. Human speech contains vowel formants and fricative consonants (`s`, `f`, `t`) spanning 300–3,400+ Hz; cutting at 600 Hz would make speech muffled and unintelligible.

---

### 4. Expected Output

- **Compression Table (`results/analysis_results.csv`):**
  - `K = 1` (2 bins, 66,150×): `81.64%` | `K = 2` (4 bins): `58.82%` | `K = 3` (6 bins): `16.16%`
  - `K = 10` (20 bins): `8.36%` | `K = 25` (50 bins): `5.09%`
  - **`K = 50` (100 bins, 1,323.00×): `3.56%`** ← **Selected (`<= 5%`)**
  - `K = 100`: `2.50%` | `K = 250`: `1.56%` | `K = 500`: `1.07%`
- **Speech Demo:** `SNR_noisy = 8.68 dB`, `SNR_filtered = 16.91 dB` (`+8.23 dB`).
- **Exported Files:** `compressed_audio.wav`, `speech_clean.wav`, `speech_noisy.wav`, `speech_filtered.wav`, `results/analysis_results.csv`, `figures/compression_error.png`, `figures/compression_reconstruction.png`.

---

### 5. Discussion Questions & Answers (10 Questions)

1. **What does `K` represent in our script?**
   `K` represents the number of **unique conjugate-symmetric frequency pairs** retained from the one-sided FFT. Thus `K = 50` keeps `100` non-zero bins in the full two-sided FFT.
2. **Why must we retain the conjugate partner `N_samples - k + 2`?**
   For `ifft(X_comp)` to produce a real-valued audio signal, the spectrum must satisfy conjugate symmetry $X[N-k] = X^*[k]$.
3. **Why is `K = 3` already 16.16% error, while `K = 50` is needed for 3.56%?**
   `K = 3` captures the three peak bins of C4, E4, and G4, but because the frequencies don't fall on exact integer multiples of $\Delta f$, energy leaks into neighboring bins. `K = 50` captures those spectral skirts.
4. **How is the 1,323:1 compression ratio calculated?**
   $132{,}300 \text{ total samples} / 100 \text{ retained non-zero bins} = 1{,}323.0$.
5. **Why is `K = 50` chosen over `K = 25`?**
   `K = 25` has `5.09%` error (just above our `5.00%` threshold), whereas `K = 50` achieves `3.56%` error (`SNR > 28 dB`), sounding virtually indistinguishable from the original.
6. **What is the trade-off as `K` decreases?**
   Higher compression ratio, but higher reconstruction error and audible distortion/beating artifacts.
7. **Why did we use `semilogx` for the error-vs-`K` plot?**
   Because `K` spans nearly three orders of magnitude (`1` to `500`); a log x-axis spaces small `K` values clearly.
8. **Why is `fc_sp = 3400 Hz` used for speech instead of `600 Hz`?**
   Human speech requires 300–3,400 Hz (telephone voice band) for clear consonants and intelligibility, whereas the C-major chord is purely below 400 Hz.
9. **Why is the speech SNR gain (`+8.23 dB`) smaller than the chord SNR gain (`+16.18 dB`)?**
   A 3,400 Hz passband admits $3400 / 600 \approx 5.7\times$ more in-band white noise than a 600 Hz passband.
10. **Why did we replace `writetable` with `fopen`/`fprintf` for CSV export?**
    `table` and `writetable` do not exist in base GNU Octave 11.3.0; `fprintf` works identically in both MATLAB and Octave.

---

### 6. Practical Understanding (Exercises & Common Mistakes)

- **Exercise 1:** If `K = 100`, how many non-zero two-sided FFT bins are kept (assuming DC and Nyquist are not selected)?
  *Answer:* $2 \times 100 = 200$ bins, giving compression ratio $132{,}300 / 200 = 661.5\times$.
- **Exercise 2:** Compute the SNR in dB corresponding to a 3.56% (`0.035555`) relative error:
  *Answer:* $\text{SNR} = -20\log_{10}(0.035555) = 28.98\text{ dB}$!
- **Exercise 3:** Why did we check `k > 1 && (mod(N_samples, 2) ~= 0 || k ~= n_unique)` before copying `N_samples - k + 2`?
  *Answer:* DC (`k = 1`) and Nyquist (`k = n_unique` for even `N`) are self-conjugate and have no partner at `N + 1` (which would be out of bounds!).
- **Common Mistakes:**
  1. Sorting the two-sided FFT directly and keeping an odd number of bins without conjugate pairs (produces complex `ifft`).
  2. Forgetting `k > 1` guard (index `N_samples - 1 + 2 = N_samples + 1` crashes!).
  3. Confusing `K` pairs with `2*K` bins when reporting compression ratio.

---

### 7. Short Revision Sheet

- **Key Concepts:** Sparse FFT compression, sorting one-sided magnitudes, conjugate-symmetric pairing (`N - k + 2`), relative $L_2$ error, 5% threshold (`K = 50`, `3.56%`, `1323:1`), speech bandwidth (`3400 Hz`, `+8.23 dB`).
- **Functions to Memorize:** `fft`, `abs`, `sort`, `nnz`, `ifft`, `real`, `norm`, `find`, `semilogx`, `audiowrite`.
- **30-Second Oral Pitch:**
  > *"In Part 4, I compress the clean signal by sorting the one-sided FFT magnitudes and keeping only the top $K$ components along with their conjugate partners so `ifft` stays real-valued. Testing 10 values of $K$, the smallest meeting our 5% relative error criterion is $K = 50$ pairs (100 bins out of 132,300, a 1,323:1 ratio) with 3.56% error. I also apply our Part 3 denoising pipeline to a Public Domain NASA speech clip using a 3,400 Hz voice-band cutoff, improving speech SNR by +8.23 dB."*
