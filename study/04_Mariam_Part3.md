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
