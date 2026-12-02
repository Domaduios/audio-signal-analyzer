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
