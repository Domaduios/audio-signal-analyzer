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
