---
title: What can we record from behind the ear?
summary: A listening experiment with 34 adults, and the difference between recording a signal and explaining it.
topic: Wearable EEG
paper: scirep-2026
date: 2026-12-12
draft: false
engineering: |-
  ## Give the signal a clock

  The first challenge was physical. We needed room for both electrodes and headphones. We used flexible arrays that curve around the ears. That let us play the same listening tasks while recording from both sides.

  Then we lined up recordings by the moment a sound began. A response that consistently follows the sound is easier to interpret than a difference already present before it.

  We saw a group difference near the start of the speech-in-noise trials. It weakened when we reduced the influence of individual trials. That sensitivity tells us what to check before trying to build a classifier.
research: |-
  ## Why the baseline matters

  We compared 21 adults with hyperacusis and 13 controls using cEEGrid recordings. The protocol included loudness judgments, speech in noise, aversive sounds, and a visual fixation task.

  Onset power during speech in noise was higher in the hyperacusis group across the planned sensitivity analyses. The difference also extended into the prestimulus interval and shrank when we down-weighted individual epochs. The timing leaves its origin unresolved.

  None of the 29 exploratory hypotheses survived study-wide correction. The recordings support the feasibility of ear-EEG in these tasks. A confirmatory study would need to separate a response to sound from activity that precedes it.
---
## A small patch under the headphones

Imagine trying to follow a voice in a crowded café. We can ask you how hard that feels. Can we also record how your brain responds while you listen?

We placed small sensors around each ear. They fit under headphones and picked up tiny changes in electrical activity. We tried the setup with 21 adults who found everyday sounds uncomfortably loud and 13 who did not.

Everyone finished the tasks. We could record signals in both groups. Explaining why some people experience sound differently is a harder question. One difference we spotted even started before the sound played.
