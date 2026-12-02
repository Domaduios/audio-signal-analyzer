%% =========================================================================
%  BS212 Mathematics (3) - Differential Equations and Fourier Transforms
%  Project: Audio Signal Analyzer
% =========================================================================
%  University : Innovation University
%  Faculty    : Faculty of Computers and Information Technology
%  Course     : BS212 - Mathematics (3)
%  Student    : Domaduios Youssef Farag (ID: 24030159)
%  Input File : sample-5s-stereo-44100.wav (located relative to this script)
%
%  Description:
%    Self-contained MATLAB script executing all five parts of the BS212
%    Audio Signal Analyzer project from top to bottom without external
%    toolbox dependencies:
%      Part 0: Audio loading, mono conversion, clipping, and visualization
%      Part 1: Numerical Fourier Series (Euler formulas via trapz)
%      Part 2: Numerical Fourier Transform (trapz) vs. FFT comparison
%      Part 3: White Gaussian noise addition and frequency-domain LPF
%      Part 4: Frequency-domain compression via top-K spectral retention
% =========================================================================

clear; clc; close all;

%% Setup Relative Paths and Output Directories
script_dir = fileparts(mfilename('fullpath'));
if isempty(script_dir)
    script_dir = pwd;
end

audio_path  = fullfile(script_dir, 'sample-5s-stereo-44100.wav');
fig_dir     = fullfile(script_dir, 'figures');
results_dir = fullfile(script_dir, 'results');

if ~exist(fig_dir, 'dir'), mkdir(fig_dir); end
if ~exist(results_dir, 'dir'), mkdir(results_dir); end

if ~isfile(audio_path)
    error('Audio file not found at: %s\nEnsure sample-5s-stereo-44100.wav is in the project root.', audio_path);
end

% Optional audio playback flag (set true to hear noisy/filtered/compressed audio)
enable_playback = false;

%% =========================================================================
%  PART 0: LOAD AND VISUALIZE AUDIO
% =========================================================================
fprintf('=================================================================\n');
fprintf('PART 0: LOAD AND VISUALIZE AUDIO\n');
fprintf('=================================================================\n');

[audio_raw, fs] = audioread(audio_path);
[total_samples, num_channels] = size(audio_raw);
total_duration = total_samples / fs;

% Convert stereo to mono by selecting Channel 1 (preserving original file)
if num_channels > 1
    mono_full = audio_raw(:, 1);
else
    mono_full = audio_raw;
end

% Select a 3.0-second analysis clip (between 1 and 5 seconds as required)
clip_start_sec    = 0.5;
clip_duration_sec = 3.0;
idx_start = round(clip_start_sec * fs) + 1;
idx_end   = idx_start + round(clip_duration_sec * fs) - 1;
idx_end   = min(idx_end, total_samples);

clean     = mono_full(idx_start:idx_end);
N_samples = length(clean);
dt        = 1 / fs;
t         = (0:N_samples - 1)' * dt;

peak_amp = max(abs(clean));
rms_amp  = sqrt(mean(clean .^ 2));

fprintf('File             : %s\n', audio_path);
fprintf('Sampling Freq    : %d Hz\n', fs);
fprintf('Original Channels: %d (using Channel 1)\n', num_channels);
fprintf('Original Samples : %d (%.2f s)\n', total_samples, total_duration);
fprintf('Analysis Clip    : %.2f s to %.2f s (%d samples, %.2f s)\n', ...
        clip_start_sec, clip_start_sec + N_samples / fs, N_samples, N_samples / fs);
fprintf('Peak Amplitude   : %.6f\n', peak_amp);
fprintf('RMS Amplitude    : %.6f\n\n', rms_amp);

fig0 = figure('Name', 'Part 0: Original Waveform', 'Position', [100 100 900 520], 'Visible', 'off');
subplot(2, 1, 1);
plot(t, clean, 'Color', [0.11 0.31 0.85], 'LineWidth', 0.8);
grid on;
xlabel('Time (s)');
ylabel('Amplitude');
title(sprintf('Original Audio Waveform (%.1f s Analysis Clip, Channel 1, f_s = %d Hz)', N_samples / fs, fs));
xlim([0, N_samples / fs]);

subplot(2, 1, 2);
zoom_mask = t <= 0.05;
plot(t(zoom_mask) * 1000, clean(zoom_mask), 'Color', [0.06 0.46 0.43], 'LineWidth', 1.3);
grid on;
xlabel('Time (ms)');
ylabel('Amplitude');
title('Zoomed Waveform Detail (First 50 ms)');
xlim([0, 50]);

saveas(fig0, fullfile(fig_dir, 'original_waveform.png'));
close(fig0);

%% =========================================================================
%  PART 1: FOURIER SERIES OF A SHORT SEGMENT (~0.05 s)
% =========================================================================
% Convention used throughout Part 1:
%   x(t) = a0/2 + sum_{n=1}^{N} [ a_n * cos(n*w0*t) + b_n * sin(n*w0*t) ]
% Euler formulas:
%   a0 = (2/T) * integral_0^T x(t) dt
%   an = (2/T) * integral_0^T x(t) * cos(n*w0*t) dt
%   bn = (2/T) * integral_0^T x(t) * sin(n*w0*t) dt
% Amplitude-phase conversion:
%   A_n   = sqrt(an^2 + bn^2)
%   phi_n = atan2(-bn, an)  so that A_n*cos(n*w0*t + phi_n) = an*cos + bn*sin
%
% Note: An arbitrary 0.05 s segment of a multi-note chord is treated as one
% period T of a periodic extension (periodic approximation), not a true
% physical period of all constituent frequencies (261.6, 329.6, 392.0 Hz).
fprintf('=================================================================\n');
fprintf('PART 1: FOURIER SERIES (T = 0.05 s, N = 50)\n');
fprintf('=================================================================\n');

T_seg      = 0.05;
N_seg      = round(T_seg * fs);
seg_offset = round(0.5 * fs) + 1;
x_seg      = clean(seg_offset : seg_offset + N_seg - 1);
t_seg      = (0:N_seg - 1)' * dt;
w0         = 2 * pi / T_seg;
N_harm     = 50;

a0 = (2 / T_seg) * trapz(t_seg, x_seg);
an = zeros(N_harm, 1);
bn = zeros(N_harm, 1);

for n = 1:N_harm
    an(n) = (2 / T_seg) * trapz(t_seg, x_seg .* cos(n * w0 * t_seg));
    bn(n) = (2 / T_seg) * trapz(t_seg, x_seg .* sin(n * w0 * t_seg));
end

An    = hypot(an, bn);
phi_n = atan2(-bn, an);

[max_An, max_n] = max(An);
fprintf('Fundamental f0   : %.2f Hz (w0 = %.4f rad/s)\n', 1 / T_seg, w0);
fprintf('DC coefficient a0: %.6f\n', a0);
fprintf('Dominant harmonic: n = %d (%.1f Hz), A_%d = %.5f\n', max_n, max_n / T_seg, max_n, max_An);

% Test sensitivity to shifted starting point (+10 ms)
seg_offset_alt = round(0.51 * fs) + 1;
x_seg_alt      = clean(seg_offset_alt : seg_offset_alt + N_seg - 1);
an_alt = zeros(N_harm, 1);
bn_alt = zeros(N_harm, 1);
for n = 1:N_harm
    an_alt(n) = (2 / T_seg) * trapz(t_seg, x_seg_alt .* cos(n * w0 * t_seg));
    bn_alt(n) = (2 / T_seg) * trapz(t_seg, x_seg_alt .* sin(n * w0 * t_seg));
end
An_alt = hypot(an_alt, bn_alt);
phi_alt = atan2(-bn_alt, an_alt);
fprintf('Shifted start (+10 ms): max |dAn| = %.5f, mean |dphi| = %.4f rad\n', ...
        max(abs(An - An_alt)), mean(abs(angle(exp(1i * (phi_n - phi_alt))))));
fprintf('Explanation: Shifting the cut point alters phases phi_n directly; because\n');
fprintf('0.05 s does not contain an integer number of periods of all chord notes,\n');
fprintf('boundary discontinuities cause spectral leakage that varies with cut phase.\n\n');

% Plot Fourier Series Amplitude & Phase Spectra
fig1a = figure('Name', 'Part 1: Fourier Series Spectra', 'Position', [100 100 900 540], 'Visible', 'off');
subplot(2, 1, 1);
stem(1:N_harm, An, 'Filled', 'Color', [0.11 0.31 0.85], 'MarkerSize', 4);
grid on;
xlabel('Harmonic Index n');
ylabel('Amplitude A_n');
title('Fourier Series Amplitude Spectrum A_n = sqrt(a_n^2 + b_n^2) (T = 0.05 s)');
xlim([0, N_harm + 1]);

subplot(2, 1, 2);
stem(1:N_harm, phi_n, 'Filled', 'Color', [0.71 0.33 0.04], 'MarkerSize', 4);
grid on;
xlabel('Harmonic Index n');
ylabel('Phase \phi_n (rad)');
title('Fourier Series Phase Spectrum \phi_n = atan2(-b_n, a_n)');
xlim([0, N_harm + 1]);
ylim([-pi - 0.3, pi + 0.3]);

saveas(fig1a, fullfile(fig_dir, 'fourier_amplitude_spectrum.png'));
close(fig1a);

% Reconstruct signal with 5, 10, 20, and 50 harmonics
harm_counts = [5, 10, 20, 50];
fs_rel_errors = zeros(size(harm_counts));

fig1b = figure('Name', 'Part 1: Fourier Series Reconstructions', 'Position', [100 100 950 580], 'Visible', 'off');
for idx = 1:length(harm_counts)
    H = harm_counts(idx);
    x_rec = (a0 / 2) * ones(size(t_seg));
    for n = 1:H
        x_rec = x_rec + an(n) * cos(n * w0 * t_seg) + bn(n) * sin(n * w0 * t_seg);
    end
    fs_rel_errors(idx) = norm(x_seg - x_rec) / norm(x_seg);
    fprintf('  Harmonics N = %2d -> Relative Error = %.2f%%\n', H, fs_rel_errors(idx) * 100);

    subplot(2, 2, idx);
    plot(t_seg * 1000, x_seg, 'Color', [0.4 0.45 0.55], 'LineWidth', 1.1); hold on;
    plot(t_seg * 1000, x_rec, '--', 'Color', [0.86 0.15 0.15], 'LineWidth', 1.1);
    grid on;
    xlabel('Time (ms)');
    ylabel('Amplitude');
    title(sprintf('N = %d Harmonics (Rel. Error = %.2f%%)', H, fs_rel_errors(idx) * 100));
    legend('Original', sprintf('N = %d', H), 'Location', 'northeast');
end
fprintf('\n');
saveas(fig1b, fullfile(fig_dir, 'fourier_series_reconstruction.png'));
close(fig1b);

%% =========================================================================
%  PART 2: FOURIER TRANSFORM (NUMERICAL trapz) AND FFT COMPARISON
% =========================================================================
fprintf('=================================================================\n');
fprintf('PART 2: FOURIER TRANSFORM (trapz) AND FFT COMPARISON\n');
fprintf('=================================================================\n');

f_num = (0:5:4000)';  % 0 to 4000 Hz in 5 Hz steps (801 points)
X_num = zeros(size(f_num));

% Block-wise numerical integration with trapz (NO FFT used)
tic;
block_size = 25;
for b = 1:block_size:length(f_num)
    b_end = min(b + block_size - 1, length(f_num));
    f_blk = f_num(b:b_end);
    E     = exp(-1i * 2 * pi * (f_blk * t'));
    X_num(b:b_end) = trapz(t, E .* clean.', 2);
end
time_trapz = toc;
mag_num = abs(X_num);

% Separate FFT calculation with consistent continuous-time scaling (dt)
tic;
X_fft_full = fft(clean) * dt;
time_fft = toc;
f_fft_full = (0:N_samples - 1)' * (fs / N_samples);
mask_4k    = f_fft_full <= 4000;
f_fft_4k   = f_fft_full(mask_4k);
mag_fft_4k = abs(X_fft_full(mask_4k));

% Simple built-in local-maximum peak detector (avoids Signal Processing Toolbox)
is_peak = false(size(mag_num));
for i = 2:length(mag_num) - 1
    if mag_num(i) > mag_num(i - 1) && mag_num(i) >= mag_num(i + 1) && mag_num(i) > 0.05 * max(mag_num)
        is_peak(i) = true;
    end
end
peak_indices = find(is_peak);
[~, sort_ord] = sort(mag_num(peak_indices), 'descend');
peak_indices = peak_indices(sort_ord(1:min(5, length(sort_ord))));

fprintf('Numerical trapz time: %.4f s (df = 5.000 Hz, O(Nf * Nt))\n', time_trapz);
fprintf('MATLAB FFT time     : %.6f s (df = %.4f Hz, O(Nt log Nt))\n', time_fft, fs / N_samples);
fprintf('Detected Spectral Peaks:\n');
for k = 1:length(peak_indices)
    p_idx = peak_indices(k);
    fprintf('  f = %6.1f Hz | |X(f)| = %.5f\n', f_num(p_idx), mag_num(p_idx));
end
fprintf('\n');

fig2a = figure('Name', 'Part 2: Numerical Fourier Transform', 'Position', [100 100 900 420], 'Visible', 'off');
plot(f_num, mag_num, 'Color', [0.11 0.31 0.85], 'LineWidth', 1.3); hold on;
plot(f_num(peak_indices), mag_num(peak_indices), 'ro', 'MarkerSize', 6, 'MarkerFaceColor', 'r');
for k = 1:length(peak_indices)
    p_idx = peak_indices(k);
    text(f_num(p_idx) + 40, mag_num(p_idx), sprintf('%.0f Hz', f_num(p_idx)), ...
         'Color', [0.72 0.11 0.11], 'FontWeight', 'bold', 'FontSize', 9);
end
grid on;
xlabel('Frequency (Hz)');
ylabel('Magnitude |X(f)| (Amplitude \cdot s)');
title('Numerical Fourier Transform Magnitude Spectrum via trapz (0 - 4000 Hz)');
xlim([0, 4000]);
saveas(fig2a, fullfile(fig_dir, 'numerical_fourier_transform.png'));
close(fig2a);

fig2b = figure('Name', 'Part 2: Numerical vs FFT', 'Position', [100 100 900 540], 'Visible', 'off');
subplot(2, 1, 1);
plot(f_fft_4k, mag_fft_4k, 'Color', [0.06 0.46 0.43], 'LineWidth', 1.1); hold on;
plot(f_num, mag_num, '--', 'Color', [0.86 0.15 0.15], 'LineWidth', 1.1);
grid on;
xlabel('Frequency (Hz)');
ylabel('Magnitude |X(f)|');
title('Numerical Integration (trapz) vs. FFT Magnitude Spectrum (0 - 4000 Hz)');
legend(sprintf('FFT (\\Deltaf = %.3f Hz)', fs / N_samples), 'Numerical trapz (\Deltaf = 5 Hz)', 'Location', 'northeast');
xlim([0, 4000]);

subplot(2, 1, 2);
z_fft = (f_fft_4k >= 200) & (f_fft_4k <= 450);
z_num = (f_num >= 200) & (f_num <= 450);
plot(f_fft_4k(z_fft), mag_fft_4k(z_fft), 'Color', [0.06 0.46 0.43], 'LineWidth', 1.4); hold on;
plot(f_num(z_num), mag_num(z_num), 'o--', 'Color', [0.86 0.15 0.15], 'MarkerSize', 4, 'LineWidth', 1.0);
grid on;
xlabel('Frequency (Hz)');
ylabel('Magnitude |X(f)|');
title('Zoomed Comparison Around Chord Fundamentals (200 - 450 Hz)');
legend('FFT (0.333 Hz grid)', 'Numerical trapz (5 Hz grid)', 'Location', 'northeast');
xlim([200, 450]);

saveas(fig2b, fullfile(fig_dir, 'numerical_vs_fft.png'));
close(fig2b);

%% =========================================================================
%  PART 3: WHITE NOISE AND LOW-PASS FILTERING
% =========================================================================
fprintf('=================================================================\n');
fprintf('PART 3: WHITE NOISE AND LOW-PASS FILTERING\n');
fprintf('=================================================================\n');

rng(42, 'twister');
noise_amp = 0.1;
noisy     = clean + noise_amp * randn(size(clean));

X_noisy     = fft(noisy);
f_two_sided = (0:N_samples - 1)' * (fs / N_samples);
f_dist      = min(f_two_sided, fs - f_two_sided);  % Symmetric distance from DC

% Cutoff fc = 600 Hz chosen from Part 2 (100% of clean chord energy is <= 400 Hz)
fc = 600;
% Zero-phase 4th-order Butterworth magnitude response (even symmetric -> real ifft)
H        = 1 ./ (1 + (f_dist / fc) .^ 8);
Y_filt   = X_noisy .* H;
filtered = real(ifft(Y_filt, 'symmetric'));

snr_noisy       = 10 * log10(sum(clean .^ 2) / sum((noisy - clean) .^ 2));
snr_filtered    = 10 * log10(sum(clean .^ 2) / sum((filtered - clean) .^ 2));
snr_improvement = snr_filtered - snr_noisy;

fprintf('Noise Std Dev    : %.2f (seed = 42)\n', noise_amp);
fprintf('LPF Cutoff fc    : %d Hz (4th-order zero-phase Butterworth)\n', fc);
fprintf('SNR (Noisy)      : %.2f dB\n', snr_noisy);
fprintf('SNR (Filtered)   : %.2f dB\n', snr_filtered);
fprintf('SNR Improvement  : +%.2f dB\n\n', snr_improvement);

fig3a = figure('Name', 'Part 3: Noisy vs Filtered Waveforms', 'Position', [100 100 900 620], 'Visible', 'off');
zm = t <= 0.04;
subplot(3, 1, 1);
plot(t(zm) * 1000, clean(zm), 'Color', [0.11 0.31 0.85], 'LineWidth', 1.2); grid on;
ylabel('Amplitude'); title('Clean Audio Signal (First 40 ms)'); ylim([-0.45, 0.45]);

subplot(3, 1, 2);
plot(t(zm) * 1000, noisy(zm), 'Color', [0.86 0.15 0.15], 'LineWidth', 0.9); grid on;
ylabel('Amplitude'); title(sprintf('Noisy Signal (\\sigma = %.2f, SNR = %.2f dB)', noise_amp, snr_noisy)); ylim([-0.45, 0.45]);

subplot(3, 1, 3);
plot(t(zm) * 1000, filtered(zm), 'Color', [0.02 0.59 0.41], 'LineWidth', 1.2); hold on;
plot(t(zm) * 1000, clean(zm), ':', 'Color', [0.11 0.31 0.85], 'LineWidth', 0.9); grid on;
xlabel('Time (ms)'); ylabel('Amplitude');
title(sprintf('Low-Pass Filtered Signal (f_c = %d Hz, SNR = %.2f dB, \\DeltaSNR = +%.2f dB)', fc, snr_filtered, snr_improvement));
legend('Filtered', 'Clean Ref.', 'Location', 'northeast'); ylim([-0.45, 0.45]);

saveas(fig3a, fullfile(fig_dir, 'noisy_filtered_comparison.png'));
close(fig3a);

fig3b = figure('Name', 'Part 3: Filtering Spectrum', 'Position', [100 100 900 440], 'Visible', 'off');
yyaxis left;
plot(f_fft_4k, abs(X_noisy(mask_4k)) * dt, 'Color', [0.98 0.65 0.65], 'LineWidth', 0.8); hold on;
plot(f_fft_4k, mag_fft_4k, 'Color', [0.11 0.31 0.85], 'LineWidth', 1.1);
plot(f_fft_4k, abs(Y_filt(mask_4k)) * dt, '--', 'Color', [0.02 0.59 0.41], 'LineWidth', 1.1);
ylabel('Magnitude |X(f)| (Amplitude \cdot s)');

yyaxis right;
plot(f_fft_4k, H(mask_4k), '-.', 'Color', [0.1 0.1 0.1], 'LineWidth', 1.3);
ylabel('Filter Gain |H(f)|');
ylim([-0.05, 1.15]);

grid on;
xlabel('Frequency (Hz)');
title(sprintf('Frequency-Domain Low-Pass Filtering (f_c = %d Hz)', fc));
xlim([0, 4000]);
legend('Noisy Spectrum', 'Clean Spectrum', 'Filtered Spectrum', 'Filter H(f)', 'Location', 'northeast');
saveas(fig3b, fullfile(fig_dir, 'filtering_spectrum.png'));
close(fig3b);

if enable_playback
    fprintf('Playing noisy audio...\n');
    sound(noisy, fs);
    pause(N_samples / fs + 0.5);
    fprintf('Playing filtered audio...\n');
    sound(filtered, fs);
    pause(N_samples / fs + 0.5);
end

%% =========================================================================
%  PART 4: FREQUENCY-DOMAIN COMPRESSION
% =========================================================================
% Convention: K counts unique conjugate-symmetric frequency components in the
% one-sided FFT (indices 1 .. floor(N_samples/2)+1). For each selected bin k,
% both X(k) and its conjugate partner X(N_samples - k + 2) are retained so
% that the reconstructed signal via ifft is strictly real-valued.
fprintf('=================================================================\n');
fprintf('PART 4: FREQUENCY-DOMAIN COMPRESSION\n');
fprintf('=================================================================\n');

X_clean         = fft(clean);
n_unique        = floor(N_samples / 2) + 1;
mag_one_sided   = abs(X_clean(1:n_unique));
[~, sort_idx]   = sort(mag_one_sided, 'descend');

K_values        = [1, 2, 3, 5, 10, 25, 50, 100, 250, 500];
rel_errors      = zeros(size(K_values));
nonzero_bins    = zeros(size(K_values));
comp_ratios     = zeros(size(K_values));
error_threshold = 0.05;  % 5% relative L2 error criterion
selected_K_sigs = containers.Map('KeyType', 'double', 'ValueType', 'any');

for i = 1:length(K_values)
    K = K_values(i);
    keep_u = sort_idx(1:K);
    X_comp = zeros(size(X_clean));
    for j = 1:length(keep_u)
        k = keep_u(j);
        X_comp(k) = X_clean(k);
        if k > 1 && (mod(N_samples, 2) ~= 0 || k ~= n_unique)
            X_comp(N_samples - k + 2) = X_clean(N_samples - k + 2);
        end
    end
    nz_count        = nnz(X_comp);
    x_comp          = real(ifft(X_comp, 'symmetric'));
    err             = norm(clean - x_comp) / norm(clean);
    rel_errors(i)   = err;
    nonzero_bins(i) = nz_count;
    comp_ratios(i)  = N_samples / nz_count;

    if ismember(K, [2, 3, 25, 100])
        selected_K_sigs(K) = x_comp;
    end
    fprintf('  K = %3d components (%4d FFT bins, %7.1fx ratio) -> Rel. Error = %.2f%%\n', ...
            K, nz_count, comp_ratios(i), err * 100);
end

acc_idx = find(rel_errors <= error_threshold, 1, 'first');
if isempty(acc_idx), acc_idx = length(K_values); end
selected_K   = K_values(acc_idx);
selected_err = rel_errors(acc_idx);
fprintf('Selected smallest acceptable K (<= 5%% error): K = %d (Rel. Error = %.2f%%)\n\n', ...
        selected_K, selected_err * 100);

fig4a = figure('Name', 'Part 4: Compression Error', 'Position', [100 100 880 420], 'Visible', 'off');
semilogx(K_values, rel_errors * 100, 'o-', 'Color', [0.11 0.31 0.85], 'LineWidth', 1.6, 'MarkerSize', 6); hold on;
yline(error_threshold * 100, '--r', 'LineWidth', 1.2);
xline(selected_K, ':g', 'LineWidth', 1.4);
grid on;
xlabel('Retained Conjugate-Symmetric Components K (log scale)');
ylabel('Relative Reconstruction Error (%)');
title('Frequency-Domain Compression: Relative Error vs. K');
legend('Relative Error (%)', '5% Acceptable Threshold', sprintf('Selected K = %d (%.2f%%)', selected_K, selected_err * 100), 'Location', 'northeast');
saveas(fig4a, fullfile(fig_dir, 'compression_error.png'));
close(fig4a);

fig4b = figure('Name', 'Part 4: Compression Reconstructions', 'Position', [100 100 950 580], 'Visible', 'off');
sel_Ks = [2, 3, 25, 100];
for idx = 1:length(sel_Ks)
    K_cur = sel_Ks(idx);
    x_k   = selected_K_sigs(K_cur);
    e_k   = rel_errors(K_values == K_cur);
    subplot(2, 2, idx);
    plot(t(zm) * 1000, clean(zm), 'Color', [0.4 0.45 0.55], 'LineWidth', 1.1); hold on;
    plot(t(zm) * 1000, x_k(zm), '--', 'Color', [0.15 0.39 0.92], 'LineWidth', 1.1);
    grid on;
    xlabel('Time (ms)');
    ylabel('Amplitude');
    title(sprintf('K = %d Components (Rel. Error = %.2f%%)', K_cur, e_k * 100));
    legend('Original', sprintf('K = %d', K_cur), 'Location', 'northeast');
end
saveas(fig4b, fullfile(fig_dir, 'compression_reconstruction.png'));
close(fig4b);

%% =========================================================================
%  EXPORT NUMERICAL RESULTS (CSV & JSON)
% =========================================================================
csv_table = table(K_values', nonzero_bins', round(comp_ratios', 2), round(rel_errors', 6), round(rel_errors' * 100, 4), ...
    'VariableNames', {'K_components', 'nonzero_fft_bins', 'compression_ratio', 'relative_error', 'relative_error_pct'});
writetable(csv_table, fullfile(results_dir, 'analysis_results.csv'));

summary_struct = struct();
summary_struct.metadata = struct('studentName', 'Domaduios Youssef Farag', 'studentId', '24030159', ...
    'university', 'Innovation University', 'courseCode', 'BS212', 'projectTitle', 'Audio Signal Analyzer');
summary_struct.audio = struct('samplingFrequencyHz', fs, 'channels', num_channels, ...
    'clipDurationSec', N_samples / fs, 'clipSamples', N_samples, 'peakAmplitude', peak_amp, 'rmsAmplitude', rms_amp);
summary_struct.filtering = struct('cutoffFreqHz', fc, 'snrNoisyDb', snr_noisy, ...
    'snrFilteredDb', snr_filtered, 'snrImprovementDb', snr_improvement);
summary_struct.compression = struct('selectedK', selected_K, 'selectedRelErrorPct', selected_err * 100);

fid = fopen(fullfile(results_dir, 'analysis_results_matlab.json'), 'w');
if fid ~= -1
    fwrite(fid, jsonencode(summary_struct), 'char');
    fclose(fid);
end

fprintf('All 5 parts completed and outputs saved to figures/ and results/.\n');
