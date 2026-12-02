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
