# HLR Creator Suite — V1 Prototype

Status: **team collaboration build — pending production merge/deployment verification**

Purpose: give Hustle Legend Records members one private toolkit for recurring creative and operational work without stacking paid subscriptions.

## Shared collaboration layer
- Uses the existing HLR HQ Supabase authentication; no second account system
- Active HLR staff can create/update shared Creator Suite projects
- Shared comments/handoffs are stored in HLR HQ
- Realtime project/comment updates and live team presence are enabled
- Owner-only project deletion through RLS
- Local media stays on-device unless a member explicitly saves derived project state/notes
- Shared module state uses an atomic JSONB patch RPC to reduce lost updates between collaborators

## Working in this prototype
1. **HLR Audio Inspector**
   - local browser decode
   - duration
   - sample rate
   - channels
   - peak dBFS
   - approximate RMS
   - near-full-scale sample count
   - approximate head/tail silence
   - no upload in the prototype

2. **HLR Release Manager**
   - release metadata scratch record
   - rights/readiness checklist
   - browser localStorage
   - JSON export for handoff
   - intentionally does not write to production HQ

3. **HLR Songwriting Lab**
   - word count
   - line count
   - heuristic syllable count
   - approximate repeated end-rhyme grouping
   - intentionally labeled heuristic

4. **HLR Promotion Engine**
   - local template-based caption drafts
   - no API cost
   - no publishing integration
   - human approval remains required

## Planned modules
- Recording Studio
- Mix & Master
- Beat Lab
- Music Video Studio
- Royalty Tracker
- Radio Automation

## Architecture direction
**Local-first media processing.** Unreleased audio/video should stay on the member device whenever the workflow allows it.

Candidate building blocks evaluated December 11, 2026:
- Web Audio API / Tone.js for browser recording, transport, effects and interactive music workflows
- ffmpeg.wasm for browser-side audio/video conversion and media prep
- Essentia.js / WebAssembly for deeper music and audio analysis

Before adding dependencies, review license compatibility, browser support, performance and offline/self-hosting requirements.

## Product rules
- One HLR login / one tool surface
- Role-aware modules, not ten separate apps
- No fabricated mastering or clearance claims
- Rights values come from verified HQ evidence only
- No payout, publishing, release or rights changes without required approval
- Media stays local by default
- Heavy processing should use workers to keep the UI responsive
- Every module must have a useful free/local mode before considering paid APIs

## V2 acceptance targets
- Recording: local multitrack takes, punch/retake workflow, WAV export
- Mix/Master: meter-driven assistive chains with bypass and manual controls
- Beat Lab: tempo/key session, pattern/chord/MIDI export
- Video: waveform/beat-assisted cuts and vertical/social exports
- Royalty Tracker: read-only views sourced from canonical HQ rights/revenue records
- Radio Automation: show prep and rotation tools tied to existing HLR radio roles

## Non-goals
This is not intended to clone proprietary products, bypass third-party controls, or claim equivalence with Studio One, iZotope, commercial mastering suites, or distributor/PRO systems.
