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
