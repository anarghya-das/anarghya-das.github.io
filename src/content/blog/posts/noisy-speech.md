---
title: Can brain signals help a computer hear through noise?
summary: What a microphone misses in a noisy room, and how we tested a second signal.
topic: Speech decoding
paper: jbhi-2025
date: 2026-12-12
draft: false
engineering: |-
  ## Two recordings, one decision

  A microphone and an EEG headset sample the same utterance at different rates. If we combine the wrong moments, even a clean recording can be misleading. We first matched short windows of audio to the corresponding EEG windows.

  We gave each signal its own encoder. One learned from the shape of the audio spectrum. The other learned patterns across EEG channels. We joined their outputs and trained a classifier to choose a speech label. This approach is called late fusion.

  To see how well the system handled interference, we added noise to the audio while leaving the EEG unchanged. A useful next test would reverse the problem. How much does the system rely on EEG when a headset shifts?
research: |-
  ## What held up under noise?

  NeuroSpeech used 13 mel-frequency cepstral coefficients for audio. We compared three EEG encoders. The time-distributed convolutional network learned spatial patterns from sequences of cross-covariance matrices built from EEG spectral features.

  We evaluated classification on two public datasets. At a signal-to-noise ratio of 0.5, F1 fell from 0.986 to 0.92 on the Spanish commands and vowels task. On the English phonemes and words task, it fell from 0.837 to 0.70.

  The tasks have different label sets and recording protocols. Compare clean and noisy scores within each task. These F1 scores measure performance on a fixed vocabulary. They do not tell us the word error rate for open-ended dictation.
---
## A second clue

Imagine asking a voice assistant to turn on a light just as a kettle starts whistling. The microphone picks up both sounds. A person nearby can look at your lips for another clue. What else could a computer use?

We tried a signal called EEG. Small sensors on the scalp pick up tiny changes in electrical activity as someone speaks. We gave a computer both recordings and asked it to choose which sound or word the speaker had said.

The extra clue helped when we added noise to the audio. The computer had a fixed set of possible answers. Understanding a whole conversation is a much harder problem.
