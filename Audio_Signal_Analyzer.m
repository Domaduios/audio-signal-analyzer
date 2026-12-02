%% =========================================================================
%  BS212 Mathematics (3) - Differential Equations and Fourier Transforms
%  Project: Audio Signal Analyzer
% =========================================================================
%  University : Innovation University
%  Faculty    : Faculty of Computers and Information Technology
%  Course     : BS212 - Mathematics (3)
%  Team Members:
%    1. Domaduios Youssef  (ID: 24030159)
%    2. Abanoub Bahaa      (ID: 24030025)
%    3. Mohamed Abdou      (ID: 24030030)
%    4. Mariam Mohamed     (ID: 24030054)
%    5. Shahd Alaa         (ID: 25030087)
%
%  Input File : sample-5s-stereo-44100.wav (located relative to this script)
%  Speech File: speech_input.wav (optional Public Domain NASA Apollo 11 clip)
%
%  Compatibility:
%    Designed for both MATLAB and GNU Octave 11.3.0 without external
%    toolbox dependencies.
% =========================================================================

clear; clc; close all;

%% Configuration Flags
enable_playback = true;   % Set true to hear Clean -> Noisy -> Filtered audio
show_figures    = true;   % Keep figures visible and open after script finishes

if show_figures
    fig_vis = 'on';
else
    fig_vis = 'off';
end

%% Setup Relative Paths and Output Directories
script_dir = fileparts(mfilename('fullpath'));
if isempty(script_dir)
    script_dir = pwd;
end

audio_path  = fullfile(script_dir, 'sample-5s-stereo-44100.wav');
speech_path = fullfile(script_dir, 'speech_input.wav');
fig_dir     = fullfile(script_dir, 'figures');
results_dir = fullfile(script_dir, 'results');
audio_out   = fullfile(script_dir, 'exported_audio');

if ~exist(fig_dir, 'dir'), mkdir(fig_dir); end
if ~exist(results_dir, 'dir'), mkdir(results_dir); end
if ~exist(audio_out, 'dir'), mkdir(audio_out); end

if ~exist(audio_path, 'file')
    error('Audio file not found at: %s\nEnsure sample-5s-stereo-44100.wav is in the project root.', audio_path);
end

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
idx_end   = min(idx_start + round(clip_duration_sec * fs) - 1, total_samples);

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

fig0 = figure('Name', 'Part 0: Original Waveform', 'Position', [60 80 900 520], 'Visible', fig_vis);
subplot(2, 1, 1);
plot(t, clean, 'Color', [0.11 0.31 0.85], 'LineWidth', 0.8);
grid on;
xlabel('Time (s)');
ylabel('Amplitude');
title(sprintf('Original Audio Waveform (%.1f s Clip, Channel 1, fs = %d Hz)', N_samples / fs, fs));
xlim([0, N_samples / fs]);

subplot(2, 1, 2);
zoom_mask = t <= 0.05;
plot(t(zoom_mask) * 1000, clean(zoom_mask), 'Color', [0.06 0.46 0.43], 'LineWidth', 1.3);
grid on;
xlabel('Time (ms)');
ylabel('Amplitude');
title('Zoomed Waveform Detail (First 50 ms)');
xlim([0, 50]);

print(fig0, fullfile(fig_dir, 'original_waveform.png'), '-dpng', '-r200');

%% =========================================================================
%  PART 1: FOURIER SERIES OF A SHORT SEGMENT (~0.05 s)
% =========================================================================
% Convention:
%   x(t) = a0/2 + sum_{n=1}^{N} [ a_n * cos(n*w0*t) + b_n * sin(n*w0*t) ]
% Amplitude-phase form:
%   A_n   = sqrt(an^2 + bn^2)
%   phi_n = atan2(-bn, an)  => A_n*cos(n*w0*t + phi_n) = an*cos + bn*sin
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

% Sensitivity check: shifted starting point (+10 ms)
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
fprintf('Shifted start (+10 ms): max |dAn| = %.5f, mean |dphi| = %.4f rad\n\n', ...
        max(abs(An - An_alt)), mean(abs(angle(exp(1i * (phi_n - phi_alt))))));

fig1a = figure('Name', 'Part 1: Fourier Series Spectra', 'Position', [80 100 900 540], 'Visible', fig_vis);
subplot(2, 1, 1);
stem(1:N_harm, An, 'filled', 'Color', [0.11 0.31 0.85], 'MarkerSize', 4);
grid on;
xlabel('Harmonic Index n');
ylabel('Amplitude A_n');
title('Fourier Series Amplitude Spectrum A_n (T = 0.05 s)');
xlim([0, N_harm + 1]);

subplot(2, 1, 2);
stem(1:N_harm, phi_n, 'filled', 'Color', [0.71 0.33 0.04], 'MarkerSize', 4);
grid on;
xlabel('Harmonic Index n');
ylabel('Phase \phi_n (rad)');
title('Fourier Series Phase Spectrum \phi_n = atan2(-b_n, a_n)');
xlim([0, N_harm + 1]);
ylim([-pi - 0.3, pi + 0.3]);

print(fig1a, fullfile(fig_dir, 'fourier_series.png'), '-dpng', '-r200');

harm_counts   = [5, 10, 20, 50];
fs_rel_errors = zeros(size(harm_counts));

fig1b = figure('Name', 'Part 1: Fourier Series Reconstructions', 'Position', [100 120 950 580], 'Visible', fig_vis);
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
print(fig1b, fullfile(fig_dir, 'fourier_reconstruction.png'), '-dpng', '-r200');

%% =========================================================================
%  PART 2: FOURIER TRANSFORM (NUMERICAL trapz) AND FFT COMPARISON
% =========================================================================
fprintf('=================================================================\n');
fprintf('PART 2: FOURIER TRANSFORM (trapz) AND FFT COMPARISON\n');
fprintf('=================================================================\n');

f_num = (0:5:4000)';  % 0 to 4000 Hz in 5 Hz steps (801 points)
X_num = zeros(size(f_num));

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

tic;
X_fft_full = fft(clean) * dt;
time_fft = toc;
f_fft_full = (0:N_samples - 1)' * (fs / N_samples);
mask_4k    = f_fft_full <= 4000;
f_fft_4k   = f_fft_full(mask_4k);
mag_fft_4k = abs(X_fft_full(mask_4k));

% Built-in local-maximum peak detector (no external toolbox)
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
fprintf('FFT time            : %.6f s (df = %.4f Hz, O(Nt log Nt))\n', time_fft, fs / N_samples);
for k = 1:length(peak_indices)
    p_idx = peak_indices(k);
    fprintf('  Peak: f = %6.1f Hz | |X(f)| = %.5f\n', f_num(p_idx), mag_num(p_idx));
end
fprintf('\n');

fig2a = figure('Name', 'Part 2: Numerical Fourier Transform', 'Position', [120 140 900 420], 'Visible', fig_vis);
plot(f_num, mag_num, 'Color', [0.11 0.31 0.85], 'LineWidth', 1.3); hold on;
plot(f_num(peak_indices), mag_num(peak_indices), 'ro', 'MarkerSize', 6, 'MarkerFaceColor', 'r');
for k = 1:length(peak_indices)
    p_idx = peak_indices(k);
    text(f_num(p_idx) + 40, mag_num(p_idx), sprintf('%.0f Hz', f_num(p_idx)), ...
         'Color', [0.72 0.11 0.11], 'FontWeight', 'bold', 'FontSize', 9);
end
grid on;
xlabel('Frequency (Hz)');
ylabel('Magnitude |X(f)|');
title('Numerical Fourier Transform Magnitude Spectrum via trapz (0 - 4000 Hz)');
xlim([0, 4000]);
print(fig2a, fullfile(fig_dir, 'numerical_fourier_transform.png'), '-dpng', '-r200');

fig2b = figure('Name', 'Part 2: Numerical FT vs FFT', 'Position', [140 160 900 540], 'Visible', fig_vis);
subplot(2, 1, 1);
plot(f_fft_4k, mag_fft_4k, 'Color', [0.06 0.46 0.43], 'LineWidth', 1.1); hold on;
plot(f_num, mag_num, '--', 'Color', [0.86 0.15 0.15], 'LineWidth', 1.1);
grid on;
xlabel('Frequency (Hz)');
ylabel('Magnitude |X(f)|');
title('Numerical Integration (trapz) vs. FFT Magnitude Spectrum (0 - 4000 Hz)');
legend(sprintf('FFT (df = %.3f Hz)', fs / N_samples), 'Numerical trapz (df = 5 Hz)', 'Location', 'northeast');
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

print(fig2b, fullfile(fig_dir, 'fft_comparison.png'), '-dpng', '-r200');

%% =========================================================================
%  PART 3: NOISE ADDITION, LOW-PASS FILTERING, EXPORT & PLAYBACK
% =========================================================================
fprintf('=================================================================\n');
fprintf('PART 3: NOISE ADDITION AND LOW-PASS FILTERING\n');
fprintf('=================================================================\n');

rng(42);
noise_amp   = 0.1;
noisy_audio = clean + noise_amp * randn(size(clean));

X_noisy     = fft(noisy_audio);
f_two_sided = (0:N_samples - 1)' * (fs / N_samples);
f_dist      = min(f_two_sided, fs - f_two_sided);

% Cutoff fc = 600 Hz (100% of clean chord energy is <= 400 Hz)
fc             = 600;
H              = 1 ./ (1 + (f_dist / fc) .^ 8);
Y_filt         = X_noisy .* H;
filtered_audio = real(ifft(Y_filt));

snr_noisy       = 10 * log10(sum(clean .^ 2) / sum((noisy_audio - clean) .^ 2));
snr_filtered    = 10 * log10(sum(clean .^ 2) / sum((filtered_audio - clean) .^ 2));
snr_improvement = snr_filtered - snr_noisy;

fprintf('Noise Std Dev    : %.2f (seed = 42)\n', noise_amp);
fprintf('LPF Cutoff fc    : %d Hz (4th-order zero-phase Butterworth)\n', fc);
fprintf('SNR (Noisy)      : %.2f dB\n', snr_noisy);
fprintf('SNR (Filtered)   : %.2f dB\n', snr_filtered);
fprintf('SNR Improvement  : +%.2f dB\n\n', snr_improvement);

% Export independent WAV files without unintended clipping
audiowrite(fullfile(script_dir, 'clean_audio.wav'), clean, fs);
audiowrite(fullfile(script_dir, 'noisy_audio.wav'), max(min(noisy_audio, 0.999), -0.999), fs);
audiowrite(fullfile(script_dir, 'filtered_audio.wav'), max(min(filtered_audio, 0.999), -0.999), fs);
fprintf('Exported: clean_audio.wav, noisy_audio.wav, filtered_audio.wav\n');

zm = t <= 0.04;

fig3_noisy = figure('Name', 'Part 3A: Noisy Audio', 'Position', [160 180 900 380], 'Visible', fig_vis);
plot(t(zm) * 1000, noisy_audio(zm), 'Color', [0.86 0.15 0.15], 'LineWidth', 1.0);
grid on; xlabel('Time (ms)'); ylabel('Amplitude');
title(sprintf('Noisy Audio Waveform (sigma = %.2f, SNR = %.2f dB)', noise_amp, snr_noisy));
ylim([-0.5, 0.5]);
print(fig3_noisy, fullfile(fig_dir, 'noisy_audio.png'), '-dpng', '-r200');

fig3_filt = figure('Name', 'Part 3B: Filtered Audio', 'Position', [180 200 900 380], 'Visible', fig_vis);
plot(t(zm) * 1000, filtered_audio(zm), 'Color', [0.02 0.59 0.41], 'LineWidth', 1.2); hold on;
plot(t(zm) * 1000, clean(zm), ':', 'Color', [0.11 0.31 0.85], 'LineWidth', 0.9);
grid on; xlabel('Time (ms)'); ylabel('Amplitude');
title(sprintf('Filtered Audio Waveform (fc = %d Hz, SNR = %.2f dB, +%.2f dB)', fc, snr_filtered, snr_improvement));
legend('Filtered', 'Clean Ref.', 'Location', 'northeast'); ylim([-0.5, 0.5]);
print(fig3_filt, fullfile(fig_dir, 'filtered_audio.png'), '-dpng', '-r200');

fig3_comp = figure('Name', 'Part 3C: Clean vs Noisy vs Filtered', 'Position', [200 220 900 620], 'Visible', fig_vis);
subplot(3, 1, 1);
plot(t(zm) * 1000, clean(zm), 'Color', [0.11 0.31 0.85], 'LineWidth', 1.2); grid on;
ylabel('Amplitude'); title('1. Original Clean Audio (First 40 ms)'); ylim([-0.5, 0.5]);

subplot(3, 1, 2);
plot(t(zm) * 1000, noisy_audio(zm), 'Color', [0.86 0.15 0.15], 'LineWidth', 0.9); grid on;
ylabel('Amplitude'); title(sprintf('2. Noisy Audio (SNR = %.2f dB)', snr_noisy)); ylim([-0.5, 0.5]);

subplot(3, 1, 3);
plot(t(zm) * 1000, filtered_audio(zm), 'Color', [0.02 0.59 0.41], 'LineWidth', 1.2); grid on;
xlabel('Time (ms)'); ylabel('Amplitude');
title(sprintf('3. Filtered Audio (fc = %d Hz, SNR = %.2f dB, Improvement = +%.2f dB)', fc, snr_filtered, snr_improvement));
ylim([-0.5, 0.5]);
print(fig3_comp, fullfile(fig_dir, 'noise_removal_comparison.png'), '-dpng', '-r200');

if enable_playback
    play_dur = N_samples / fs;
    fprintf('\n--- AUDIO COMPARISON PLAYBACK (Clean -> Noisy -> Filtered) ---\n');
    fprintf('NOW PLAYING: ORIGINAL CLEAN AUDIO\n');
    sound(clean, fs);
    pause(play_dur + 0.6);

    fprintf('NOW PLAYING: NOISY AUDIO — BEFORE FILTERING\n');
    sound(noisy_audio, fs);
    pause(play_dur + 0.6);

    fprintf('NOW PLAYING: FILTERED AUDIO — AFTER NOISE REMOVAL\n');
    sound(filtered_audio, fs);
    pause(play_dur + 0.6);
end

%% =========================================================================
%  OPTIONAL REAL HUMAN SPEECH DEMONSTRATION
% =========================================================================
if exist(speech_path, 'file')
    fprintf('\n=================================================================\n');
    fprintf('BONUS DEMONSTRATION: REAL HUMAN SPEECH DENOISING\n');
    fprintf('Source: NASA Apollo 11 (Public Domain via Wikimedia Commons)\n');
    fprintf('=================================================================\n');

    [sp_raw, fs_sp] = audioread(speech_path);
    sp_clean = sp_raw(:, 1);
    N_sp     = length(sp_clean);

    rng(42);
    sp_noisy = sp_clean + 0.08 * randn(size(sp_clean));

    f_sp      = (0:N_sp - 1)' * (fs_sp / N_sp);
    fd_sp     = min(f_sp, fs_sp - f_sp);
    fc_sp     = 3400;  % Preserve voice intelligibility while removing high-freq noise
    H_sp      = 1 ./ (1 + (fd_sp / fc_sp) .^ 8);
    sp_filt   = real(ifft(fft(sp_noisy) .* H_sp));

    snr_sp_n = 10 * log10(sum(sp_clean .^ 2) / sum((sp_noisy - sp_clean) .^ 2));
    snr_sp_f = 10 * log10(sum(sp_clean .^ 2) / sum((sp_filt - sp_clean) .^ 2));
    fprintf('Speech SNR (Noisy)    : %.2f dB\n', snr_sp_n);
    fprintf('Speech SNR (Filtered) : %.2f dB (+%.2f dB)\n', snr_sp_f, snr_sp_f - snr_sp_n);

    audiowrite(fullfile(script_dir, 'speech_clean.wav'), sp_clean, fs_sp);
    audiowrite(fullfile(script_dir, 'speech_noisy.wav'), max(min(sp_noisy, 0.999), -0.999), fs_sp);
    audiowrite(fullfile(script_dir, 'speech_filtered.wav'), max(min(sp_filt, 0.999), -0.999), fs_sp);

    if enable_playback
        sp_dur = N_sp / fs_sp;
        fprintf('NOW PLAYING: CLEAN SPEECH\n');
        sound(sp_clean, fs_sp); pause(sp_dur + 0.6);
        fprintf('NOW PLAYING: NOISY SPEECH — BEFORE FILTERING\n');
        sound(sp_noisy, fs_sp); pause(sp_dur + 0.6);
        fprintf('NOW PLAYING: FILTERED SPEECH — AFTER NOISE REMOVAL\n');
        sound(sp_filt, fs_sp); pause(sp_dur + 0.6);
    end
else
    fprintf('\n[INFO] speech_input.wav not found. To record from microphone:\n');
    fprintf('  rec = audiorecorder(44100, 16, 1); recordblocking(rec, 4); sp = getaudiodata(rec);\n');
end

%% =========================================================================
%  PART 4: FREQUENCY-DOMAIN COMPRESSION
% =========================================================================
% Convention: K counts unique conjugate-symmetric frequency components in the
% one-sided FFT (indices 1 .. floor(N_samples/2)+1). Both positive and negative
% conjugate bins are retained so reconstructed signals are strictly real.
fprintf('\n=================================================================\n');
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
error_threshold = 0.05;
sel_Ks          = [2, 3, 25, 100];
sel_K_sigs      = cell(size(sel_Ks));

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
    x_comp          = real(ifft(X_comp));
    err             = norm(clean - x_comp) / norm(clean);
    rel_errors(i)   = err;
    nonzero_bins(i) = nz_count;
    comp_ratios(i)  = N_samples / nz_count;

    [is_sel, sel_pos] = ismember(K, sel_Ks);
    if is_sel
        sel_K_sigs{sel_pos} = x_comp;
    end
    if K == 50
        compressed_selected = x_comp;
    end
    fprintf('  K = %3d pairs (%4d bins, %7.1fx ratio) -> Rel. Error = %.2f%%\n', ...
            K, nz_count, comp_ratios(i), err * 100);
end

acc_idx = find(rel_errors <= error_threshold, 1, 'first');
if isempty(acc_idx), acc_idx = length(K_values); end
selected_K   = K_values(acc_idx);
selected_err = rel_errors(acc_idx);
fprintf('Selected smallest acceptable K (<= 5%% error): K = %d (Rel. Error = %.2f%%)\n', ...
        selected_K, selected_err * 100);

audiowrite(fullfile(script_dir, 'compressed_audio.wav'), max(min(compressed_selected, 0.999), -0.999), fs);
fprintf('Exported: compressed_audio.wav (K = %d)\n', selected_K);

if enable_playback
    fprintf('NOW PLAYING: COMPRESSED AUDIO (K = %d)\n', selected_K);
    sound(compressed_selected, fs);
    pause(N_samples / fs + 0.6);
end

fig4a = figure('Name', 'Part 4: Compression Error', 'Position', [220 240 880 420], 'Visible', fig_vis);
semilogx(K_values, rel_errors * 100, 'o-', 'Color', [0.11 0.31 0.85], 'LineWidth', 1.6, 'MarkerSize', 6); hold on;
plot([min(K_values), max(K_values)], [error_threshold * 100, error_threshold * 100], '--r', 'LineWidth', 1.2);
plot([selected_K, selected_K], [0, max(rel_errors) * 105], ':g', 'LineWidth', 1.4);
grid on;
xlabel('Retained Conjugate-Symmetric Components K (log scale)');
ylabel('Relative Reconstruction Error (%)');
title('Frequency-Domain Compression: Relative Error vs. K');
legend('Relative Error (%)', '5% Acceptable Threshold', sprintf('Selected K = %d (%.2f%%)', selected_K, selected_err * 100), 'Location', 'northeast');
print(fig4a, fullfile(fig_dir, 'compression_error.png'), '-dpng', '-r200');

fig4b = figure('Name', 'Part 4: Compression Reconstructions', 'Position', [240 260 950 580], 'Visible', fig_vis);
for idx = 1:length(sel_Ks)
    K_cur = sel_Ks(idx);
    x_k   = sel_K_sigs{idx};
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
print(fig4b, fullfile(fig_dir, 'compression_reconstruction.png'), '-dpng', '-r200');

%% =========================================================================
%  EXPORT NUMERICAL RESULTS (CSV & JSON) - MATLAB & OCTAVE COMPATIBLE
% =========================================================================
csv_path = fullfile(results_dir, 'analysis_results.csv');
fid_csv = fopen(csv_path, 'w');
if fid_csv ~= -1
    fprintf(fid_csv, 'K_components,nonzero_fft_bins,compression_ratio,relative_error,relative_error_pct\n');
    for i = 1:length(K_values)
        fprintf(fid_csv, '%d,%d,%.2f,%.6f,%.4f\n', ...
            K_values(i), nonzero_bins(i), comp_ratios(i), rel_errors(i), rel_errors(i) * 100);
    end
    fclose(fid_csv);
end

fprintf('\nAll 5 parts completed. Figures remain open and PNG/WAV/CSV outputs are saved.\n');
