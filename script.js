/* ==========================================================================
   CAT HR – THE PAW-SOME JOB INTERVIEW
   Vanilla JavaScript: Audio Synth, State Machine, Interview, Verdict & Eggs
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Web Audio API Synthesizer (100% Original Procedural Sound Effects)
     ------------------------------------------------------------------------ */
  const CatAudio = {
    ctx: null,
    muted: false,

    init() {
      if (this.muted) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.stopSpeech();
      } else {
        this.init();
        this.play('notify');
      }
      return this.muted;
    },

    stopSpeech() {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
        try {
          window.speechSynthesis.cancel();
        } catch (_) {
          // Ignore speech synthesis errors in restricted environments
        }
      }
      if (dom && dom.catWrap) {
        dom.catWrap.classList.remove('is-speaking');
      }
    },

    speak(text, mood = 'normal') {
      if (this.muted || !text) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const presets = {
          tired:      { pitch: 0.72, rate: 0.74 },
          fired:      { pitch: 1.05, rate: 0.92 },
          hired:      { pitch: 1.58, rate: 1.08 },
          go:         { pitch: 1.65, rate: 1.24 },
          school:     { pitch: 1.72, rate: 1.30 },
          shocked:    { pitch: 1.78, rate: 1.18 },
          laughing:   { pitch: 1.62, rate: 1.16 },
          confused:   { pitch: 1.38, rate: 0.96 },
          dramatic:   { pitch: 1.15, rate: 0.88 },
          suspicious: { pitch: 1.12, rate: 0.94 },
          normal:     { pitch: 1.45, rate: 1.05 }
        };
        const cfg = presets[mood] || presets.normal;
        utter.pitch = cfg.pitch;
        utter.rate = cfg.rate;
        utter.volume = 0.92;

        if (dom && dom.catWrap) {
          utter.onstart = () => dom.catWrap.classList.add('is-speaking');
          utter.onend = () => dom.catWrap.classList.remove('is-speaking');
          utter.onerror = () => dom.catWrap.classList.remove('is-speaking');
        }
        window.speechSynthesis.speak(utter);
      } catch (_) {
        // Fallback safely to Web Audio synth only
      }
    },

    play(type) {
      if (this.muted) return;
      const ctx = this.init();
      if (!ctx) return;

      const now = ctx.currentTime;

      switch (type) {
        case 'click': {
          this._tone(ctx, 'sine', 540, 760, now, 0.06, 0.11);
          break;
        }
        case 'meow': {
          // Cute two-part meow glide
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(420, now);
          osc.frequency.exponentialRampToValueAtTime(720, now + 0.12);
          osc.frequency.exponentialRampToValueAtTime(490, now + 0.34);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.16, now + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.38);
          break;
        }
        case 'purr': {
          // Soft LFO-modulated low hum
          const osc = ctx.createOscillator();
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          const mainGain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(68, now);

          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(24, now);
          lfoGain.gain.setValueAtTime(0.06, now);

          mainGain.gain.setValueAtTime(0.001, now);
          mainGain.gain.linearRampToValueAtTime(0.11, now + 0.08);
          mainGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

          lfo.connect(lfoGain);
          lfoGain.connect(mainGain.gain);
          osc.connect(mainGain);
          mainGain.connect(ctx.destination);

          osc.start(now);
          lfo.start(now);
          osc.stop(now + 0.56);
          lfo.stop(now + 0.56);
          break;
        }
        case 'hiss': {
          // Playful cartoon white-noise puff
          const bufferSize = Math.floor(ctx.sampleRate * 0.24);
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i += 1) {
            data[i] = (Math.random() * 2 - 1) * 0.6;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;

          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(3200, now);
          filter.Q.setValueAtTime(1.5, now);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.13, now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

          noise.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.25);
          break;
        }
        case 'reject': {
          // Friendly comical descending slide
          this._tone(ctx, 'triangle', 400, 290, now, 0.16, 0.14);
          this._tone(ctx, 'triangle', 290, 200, now + 0.17, 0.22, 0.14);
          break;
        }
        case 'suspense': {
          // Mysterious rising notes
          [220, 247, 262, 294].forEach((freq, idx) => {
            this._tone(ctx, 'triangle', freq, freq * 1.03, now + idx * 0.16, 0.14, 0.1);
          });
          break;
        }
        case 'notify': {
          this._tone(ctx, 'sine', 660, 660, now, 0.09, 0.1);
          this._tone(ctx, 'sine', 880, 880, now + 0.08, 0.14, 0.1);
          break;
        }
        case 'success': {
          [523.25, 659.25, 783.99].forEach((freq, idx) => {
            this._tone(ctx, 'triangle', freq, freq, now + idx * 0.08, 0.14, 0.12);
          });
          break;
        }
        case 'stamp': {
          this._tone(ctx, 'sine', 160, 58, now, 0.14, 0.22);
          this._tone(ctx, 'triangle', 740, 920, now + 0.05, 0.09, 0.1);
          break;
        }
        case 'celebrate': {
          const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
          const times = [0, 0.09, 0.18, 0.28, 0.42, 0.52];
          notes.forEach((freq, idx) => {
            this._tone(ctx, 'triangle', freq, freq, now + times[idx], 0.16, 0.13);
          });
          break;
        }
        case 'yawn': {
          // Long sleepy cat yawn slide
          this._tone(ctx, 'triangle', 540, 210, now, 0.78, 0.14);
          this._tone(ctx, 'sine', 360, 150, now + 0.1, 0.72, 0.09);
          break;
        }
        case 'fired': {
          // Dramatic comical "dun-dun-duuun" + cat yowl
          this._tone(ctx, 'sawtooth', 260, 245, now, 0.16, 0.09);
          this._tone(ctx, 'sawtooth', 235, 220, now + 0.18, 0.16, 0.09);
          this._tone(ctx, 'triangle', 460, 170, now + 0.36, 0.45, 0.15);
          break;
        }
        case 'hired': {
          // Upbeat meow + happy chime
          this._tone(ctx, 'triangle', 460, 790, now, 0.18, 0.14);
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
            this._tone(ctx, 'sine', freq, freq, now + 0.18 + idx * 0.07, 0.16, 0.12);
          });
          break;
        }
        case 'go': {
          // Fast double "mew-mew!" shoo zip
          this._tone(ctx, 'triangle', 520, 920, now, 0.1, 0.13);
          this._tone(ctx, 'triangle', 580, 980, now + 0.12, 0.12, 0.13);
          break;
        }
        default:
          break;
      }
    },

    _tone(ctx, wave, startFreq, endFreq, startTime, duration, volume) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(startFreq, startTime);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 20), startTime + duration);
      }
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }
  };

  /* ------------------------------------------------------------------------
     2. Content Data: Expressions, Dialogue, Questions, Verdicts, Ticker
     ------------------------------------------------------------------------ */
  const EXPRESSIONS = {
    neutral:    { emoji: '😺', label: 'Professional Cat' },
    happy:      { emoji: '😸', label: 'Happy Cat' },
    suspicious: { emoji: '😼', label: 'Suspicious Cat' },
    sleepy:     { emoji: '😴', label: 'Sleepy Cat' },
    shocked:    { emoji: '🙀', label: 'Shocked Cat' },
    dramatic:   { emoji: '🎭', label: 'Dramatic Cat' },
    laughing:   { emoji: '😹', label: 'Laughing Cat' },
    confused:   { emoji: '😿', label: 'Confused Cat' },
    approval:   { emoji: '😻', label: 'Approval Cat' },
    annoyed:    { emoji: '😾', label: 'Mildly Perturbed Cat' }
  };

  const CAT_CLICK_LINES = [
    { text: 'Welcome, human. Please do not sit on my keyboard.', expr: 'neutral', sound: 'meow' },
    { text: 'Your application has been received. I shall ignore it professionally.', expr: 'suspicious', sound: 'purr' },
    { text: 'HR is busy napping. Please wait.', expr: 'sleepy', sound: 'purr' },
    { text: 'Did you bring snacks? This is an important question.', expr: 'shocked', sound: 'meow' },
    { text: 'I pushed three staplers off this desk before 9 AM. Productivity is high.', expr: 'happy', sound: 'success' },
    { text: 'You may admire my tie, but do not touch the tuna drawer.', expr: 'dramatic', sound: 'notify' }
  ];

  const OFFICE_TICKERS = [
    'Notice: The cardboard box in Conference Room B is reserved for upper management.',
    'Reminder: Zoomies between 2:45 AM and 3:30 AM count as mandatory team building.',
    'IT Update: A mouse was spotted on desk 4. HR ate the investigation.',
    'Dress Code: Loose strings and dangly shoelaces are strictly encouraged.',
    'Cafeteria Special: Mystery crunchies with a garnish of warm sunbeam.',
    'Policy 404: If the human is typing, immediately loaf across the spacebar.'
  ];

  const VOICE_PRESETS = {
    fired: {
      text: 'Meow! You are FIRED! Go bring tuna and try again!',
      expr: 'annoyed',
      sound: 'fired',
      voice: 'Meow! You are fired! Go bring tuna!',
      mood: 'fired',
      fx: '🔥 FIRED!'
    },
    hired: {
      text: 'Purr-fect! You are HIRED! Welcome to snack duty!',
      expr: 'approval',
      sound: 'hired',
      voice: 'Purr-fect! You are hired!',
      mood: 'hired',
      fx: '💖 HIRED!'
    },
    go: {
      text: 'Meow! Go! Shoo! Fetch me a cardboard box right now!',
      expr: 'suspicious',
      sound: 'go',
      voice: 'Meow! Go! Shoo!',
      mood: 'go',
      fx: '💨 GO!'
    },
    school: {
      text: 'Go to school, human! Study harder and come back with more tuna knowledge!',
      expr: 'annoyed',
      sound: 'go',
      voice: 'Go to school! Study first! Come back when you know more about cats!',
      mood: 'school',
      fx: '🎒 SCHOOL!'
    },
    tired: {
      text: 'Yaaawn... I am so tired, human. Wake me at dinner time...',
      expr: 'sleepy',
      sound: 'yawn',
      voice: 'Yaaawn... I am so tired, human.',
      mood: 'tired',
      fx: '💤 TIRED...'
    }
  };

  const QUESTIONS = [
    {
      question: 'Do you have experience opening cans?',
      correctIdx: 0,
      options: [
        {
          label: 'Yes, professionally.',
          reaction: 'Outstanding. Can-opening mastery puts you ahead of 94% of tall humans.',
          expr: 'approval',
          sound: 'hired',
          stamp: 'PAW-PROVED!',
          faceFx: '💖 HEART EYES!',
          voice: 'Purr-fect! You are hired!',
          mood: 'hired'
        },
        {
          label: 'I can open packets too.',
          reaction: 'Crinkly pouch fluency?! Say less. My ears moved three millimeters in approval.',
          expr: 'happy',
          sound: 'purr',
          stamp: 'CRINKLE PRO',
          faceFx: '😛 HAPPY BLEP!',
          voice: 'Meow! Bring snacks!',
          mood: 'hired'
        },
        {
          label: 'I need training.',
          reaction: 'Honesty is rare. Orientation begins at 4 AM with a pop-top salmon can.',
          expr: 'confused',
          sound: 'meow',
          stamp: 'TRAINEE',
          faceFx: '🤪 DERP FACE!',
          voice: 'Wait... what? Meow?',
          mood: 'confused'
        }
      ]
    },
    {
      question: 'Are you willing to work at 3 AM?',
      correctIdx: 0,
      options: [
        {
          label: 'Yes, I am awake anyway.',
          reaction: 'Perfect. You can supervise my hallway sprints and stare at blank walls with me.',
          expr: 'happy',
          sound: 'success',
          stamp: 'NIGHT OWL',
          faceFx: '😛 ZOOMIE BLEP!',
          voice: 'Meow! Let us sprint!',
          mood: 'hired'
        },
        {
          label: 'Only if there is a snack bonus.',
          reaction: 'A fellow negotiator! We can offer two crunchy kibbles and intense eye contact.',
          expr: 'suspicious',
          sound: 'notify',
          stamp: 'SNACK DEAL',
          faceFx: '🧐 SIDE-EYE!',
          voice: 'Hmm... suspicious human.',
          mood: 'suspicious'
        },
        {
          label: 'Can we negotiate with the cat?',
          reaction: 'Bold of you to assume the cat yields to schedules. I respect the audacity.',
          expr: 'dramatic',
          sound: 'fired',
          stamp: 'BOLD HUMAN',
          faceFx: '⭐ DRAMA GASP!',
          voice: 'Go! Nobody tells the cat when to nap!',
          mood: 'dramatic'
        }
      ]
    },
    {
      question: 'What would you do if a cat sat on your laptop during an important meeting?',
      correctIdx: 0,
      options: [
        {
          label: 'Cancel the meeting. The cat is the CEO.',
          reaction: 'Correct corporate hierarchy! Your promotion paperwork is already being sat upon.',
          expr: 'approval',
          sound: 'hired',
          stamp: 'TRUE LOYALTY',
          faceFx: '💖 CEO LOVE!',
          voice: 'Hired! Promote this human!',
          mood: 'hired'
        },
        {
          label: 'Gently request a keyboard vacancy.',
          reaction: 'Polite, yet futile. Expect a loud sigh and twenty-seven accidental backslash characters.',
          expr: 'laughing',
          sound: 'purr',
          stamp: 'COURTEOUS',
          faceFx: '😂 LOL TEARS!',
          voice: 'Hahaha! Good luck with that!',
          mood: 'laughing'
        },
        {
          label: 'Take a screenshot and call it productivity.',
          reaction: 'Executive thinking! Nothing boosts morale like feline tail pixels on a video call.',
          expr: 'happy',
          sound: 'success',
          stamp: 'SYNERGY!',
          faceFx: '😸 PROUD CAT!',
          voice: 'Meow! Very smart!',
          mood: 'hired'
        }
      ]
    },
    {
      question: 'How many treats are you willing to sacrifice for workplace harmony?',
      correctIdx: 1,
      options: [
        {
          label: 'One treat per day.',
          reaction: 'A modest opening bid. I will sit beside the treat jar and blink slowly to renegotiate.',
          expr: 'suspicious',
          sound: 'go',
          stamp: 'MINIMALIST',
          faceFx: '🧐 MONOCLE STARE!',
          voice: 'Go get more treats! Meow!',
          mood: 'go'
        },
        {
          label: 'Unlimited treat budget.',
          reaction: 'MY STARS. That is the finest answer I have heard all snack time!',
          expr: 'shocked',
          sound: 'celebrate',
          stamp: 'VIP HUMAN',
          faceFx: '💦 BUG EYES!',
          voice: 'What?! Unlimited snacks?! Hired!',
          mood: 'shocked'
        },
        {
          label: 'I would like to discuss the salary package first.',
          reaction: 'Wait—humans expect salary?! I thought paying you in fur on black pants was enough.',
          expr: 'annoyed',
          sound: 'fired',
          stamp: 'NEGOTIATOR',
          faceFx: '😾 GRUMPY FANG!',
          voice: 'You are fired! Just kidding, meow!',
          mood: 'fired'
        }
      ]
    },
    {
      question: 'What is your greatest professional skill?',
      correctIdx: 0,
      options: [
        {
          label: 'Excellent box-opening skills.',
          reaction: 'Keep the cardboard, discard whatever expensive thing was inside. You understand business.',
          expr: 'approval',
          sound: 'hired',
          stamp: 'BOX EXPERT',
          faceFx: '💖 BOX LOVE!',
          voice: 'Hired! Open the box now!',
          mood: 'hired'
        },
        {
          label: 'Advanced laser-pointer tracking.',
          reaction: 'WAIT. Do YOU control the elusive red dot?! Tell me its weaknesses!',
          expr: 'shocked',
          sound: 'notify',
          stamp: 'DOT WIZARD',
          faceFx: '💦 SHOCKED CAT!',
          voice: 'Wait! You control the red dot?!',
          mood: 'shocked'
        },
        {
          label: 'Professional nap scheduling.',
          reaction: 'Finally, a human qualified to arrange sunbeams by square footage.',
          expr: 'sleepy',
          sound: 'yawn',
          stamp: 'COZY PRO',
          faceFx: '💤 BIG YAWN!',
          voice: 'Yaaawn... I am so tired...',
          mood: 'tired'
        },
        {
          label: 'I can pretend to work while a cat sleeps on my lap.',
          reaction: 'Numb legs for quarterly targets. That is peak dedication, human.',
          expr: 'laughing',
          sound: 'purr',
          stamp: 'LAP THRONE',
          faceFx: '😂 CRY-LAUGH!',
          voice: 'Haha! Stay still, human!',
          mood: 'laughing'
        }
      ]
    },
    {
      question: 'A mysterious red dot appears on the conference room wall. Your first move?',
      correctIdx: 0,
      options: [
        {
          label: 'Sprint dramatically and slide into a potted plant.',
          reaction: 'Magnificent form! Chaotic, loud, and completely unhelpful to the budget.',
          expr: 'laughing',
          sound: 'celebrate',
          stamp: 'ATHLETIC',
          faceFx: '😂 CHAOS LAUGH!',
          voice: 'Hahaha! Go! Catch it!',
          mood: 'laughing'
        },
        {
          label: 'Chatter quietly like a tiny furry bird.',
          reaction: 'Ek-ek-ek-ek! You speak the sacred dialect of window-sill warriors!',
          expr: 'happy',
          sound: 'go',
          stamp: 'EK-EK-EK!',
          faceFx: '😛 SILLY BLEP!',
          voice: 'Ek ek ek! Meow!',
          mood: 'go'
        },
        {
          label: 'Pretend I did not care about the dot anyway.',
          reaction: 'Dignified recovery. Wash one paw calmly and act like you meant to trip.',
          expr: 'suspicious',
          sound: 'yawn',
          stamp: 'DIGNIFIED',
          faceFx: '🧐 COOL STARE!',
          voice: 'So tired of that red dot...',
          mood: 'tired'
        }
      ]
    },
    {
      question: 'How do you respond when a delivery box arrives in the mail?',
      correctIdx: 0,
      options: [
        {
          label: 'Immediately empty it and place it in the center of the living room.',
          reaction: 'Architectural genius. A prime studio apartment right next to the rug!',
          expr: 'approval',
          sound: 'hired',
          stamp: 'ARCHITECT',
          faceFx: '💖 PURE JOY!',
          voice: 'Hired! Box palace achieved!',
          mood: 'hired'
        },
        {
          label: 'Sit in it myself to test structural comfort.',
          reaction: 'If it fits, you sits! Wait—that is MY cardboard throne, share carefully.',
          expr: 'shocked',
          sound: 'meow',
          stamp: 'BOX RIVAL',
          faceFx: '💦 EXCUSE ME?!',
          voice: 'Go! That is my box!',
          mood: 'go'
        },
        {
          label: 'Recycle it immediately.',
          reaction: 'Gasp! That is considered a misdemeanor under Feline Housing Code 9.',
          expr: 'annoyed',
          sound: 'fired',
          stamp: 'BOX VIOLATION',
          faceFx: '😾 FIRED FACE!',
          voice: 'You are fired! Save the box!',
          mood: 'fired'
        }
      ]
    },
    {
      question: 'What is your official corporate policy on closed bathroom doors?',
      correctIdx: 0,
      options: [
        {
          label: 'Leave them cracked open at all times for safety inspections.',
          reaction: 'Thank you. How else can management confirm you survived the sink water?',
          expr: 'happy',
          sound: 'purr',
          stamp: 'OPEN DOOR',
          faceFx: '😛 HAPPY CAT!',
          voice: 'Meow! Safety approved!',
          mood: 'hired'
        },
        {
          label: 'Install a tiny paw-wave pass-through under the door.',
          reaction: 'Innovative! I promise to stick exactly two mysterious toes underneath.',
          expr: 'laughing',
          sound: 'success',
          stamp: 'INNOVATOR',
          faceFx: '😂 GIGGLE CAT!',
          voice: 'Hahaha! Genius idea!',
          mood: 'laughing'
        },
        {
          label: 'Close them firmly and expect peace.',
          reaction: 'Prepare for the Song of My People performed loudly outside the doorknob.',
          expr: 'annoyed',
          sound: 'hiss',
          stamp: 'BRAVE SOUL',
          faceFx: '😾 FANG HISS!',
          voice: 'Hiss! Open the door right now!',
          mood: 'fired'
        }
      ]
    },
    {
      question: 'A full glass of water sits near the edge of a desk. How long should it remain upright?',
      correctIdx: 0,
      options: [
        {
          label: 'Zero seconds. Gravity needs testing.',
          reaction: 'Sir Isaac Mewton approves! Every tabletop deserves surprise puddles.',
          expr: 'laughing',
          sound: 'stamp',
          stamp: 'SCIENTIST',
          faceFx: '😂 GRAVITY LOL!',
          voice: 'Hahaha! Knock it over! Go!',
          mood: 'laughing'
        },
        {
          label: 'Only until the cat makes eye contact.',
          reaction: 'Slow-motion paw nudge while maintaining unbroken dominance. Classic cinema.',
          expr: 'dramatic',
          sound: 'suspense',
          stamp: 'CINEMA!',
          faceFx: '⭐ STAR EYES!',
          voice: 'Dramatic paw nudge... meow!',
          mood: 'dramatic'
        },
        {
          label: 'I exclusively use lidded travel mugs around HR.',
          reaction: 'Clever adaptation. Though I will still try to knock the mug over anyway.',
          expr: 'confused',
          sound: 'reject',
          stamp: 'PREPARED',
          faceFx: '🤪 CONFUSED DERP!',
          voice: 'Wait... why will it not spill?!',
          mood: 'confused'
        }
      ]
    },
    {
      question: 'Final Practical Exam: How confident are you in your emergency "pspspsps" technique?',
      correctIdx: 0,
      options: [
        {
          label: 'Triple-octave, crisp, irresistible "pspspsps".',
          reaction: 'My ears twitched automatically! Please stop, I have a reputation to uphold.',
          expr: 'approval',
          sound: 'hired',
          stamp: 'CERTIFIED!',
          faceFx: '💖 EAR TWITCH!',
          voice: 'Meow! You are hired!',
          mood: 'hired'
        },
        {
          label: 'I pair it with gentle chin scratches.',
          reaction: 'Purr-suasion level 99. Do you start Monday or right this second?',
          expr: 'sleepy',
          sound: 'yawn',
          stamp: 'TOP PICK',
          faceFx: '💤 COZY YAWN!',
          voice: 'Yaaawn... so sleepy... hired...',
          mood: 'tired'
        },
        {
          label: 'I prefer whistling.',
          reaction: 'Whistling?! What am I, a golden retriever? Cute effort though.',
          expr: 'confused',
          sound: 'reject',
          stamp: 'CONFUSED CAT',
          faceFx: '🤪 WHAT IS THAT?!',
          voice: 'Meow? Am I a dog to you?',
          mood: 'confused'
        }
      ]
    }
  ];

  const VERDICTS = [
    {
      headline: 'REJECTED! You are not my human... yet. Please submit 3 tuna samples for reconsideration.',
      subtext: 'Director Whiskers likes your spirit, but requires edible paperwork before finalizing.',
      status: 'Pending Tuna Appeal',
      role: 'Honorary Snack Applicant',
      salary: '1 Slow Blink per Fiscal Quarter',
      duty: 'Acquire fancy canned tuna and reapply immediately.',
      expr: 'suspicious',
      sound: 'reject',
      stamp: 'TUNA REQUIRED'
    },
    {
      headline: 'HIRED! Position: Chief Box Occupancy Officer.',
      subtext: 'Your respect for corrugated architecture melted HR’s icy corporate heart.',
      status: 'Officially Adopted Into Payroll',
      role: 'Chief Box Occupancy Officer',
      salary: 'Unlimited Cardboard Real Estate',
      duty: 'Leave every Amazon box on the living room rug for minimum 6 months.',
      expr: 'approval',
      sound: 'celebrate',
      stamp: 'HIRED! 🐾'
    },
    {
      headline: 'APPLICATION UNDER REVIEW. The HR manager is sleeping on the snack budget.',
      subtext: 'Your interview answers were warm and smelled faintly of snacks, so HR claimed them as a mattress.',
      status: 'Snooze-Hold (Do Not Disturb)',
      role: 'Temp Sunbeam Guardian',
      salary: 'Warm Lap Privileges (Tuesdays)',
      duty: 'Stand completely still until Director Whiskers wakes up.',
      expr: 'sleepy',
      sound: 'purr',
      stamp: 'NAPPING ON IT'
    },
    {
      headline: 'PROMOTED! Your new role is Head of Cat Entertainment.',
      subtext: 'You skipped past entry-level straight to elite feather-wand choreography.',
      status: 'Fast-Tracked Executive',
      role: 'Head of Cat Entertainment',
      salary: 'Daily 3 AM Serenade Concerts',
      duty: 'Wiggle shiny ribbons enthusiastically while praising the cat.',
      expr: 'laughing',
      sound: 'celebrate',
      stamp: 'PROMOTED! 🎉'
    },
    {
      headline: 'CONGRATULATIONS! You have been selected for the position of Professional Door Opener.',
      subtext: 'A vital role involving opening doors so the cat can stare outside and change its mind.',
      status: 'Hired With Full Doorknob Access',
      role: 'Professional Door Opener',
      salary: '42 Confident Tail Swishes Daily',
      duty: 'Open door -> Wait -> Close door -> Open door again 4 seconds later.',
      expr: 'happy',
      sound: 'celebrate',
      stamp: 'HIRED! 🚪'
    },
    {
      headline: 'HR DECISION: APPROVED. Salary: 7 naps and unlimited imaginary fish.',
      subtext: 'You passed every vibe check with flying whiskers and zero dog energy.',
      status: 'Approved & Purr-Certified',
      role: 'Senior Treat Distributor',
      salary: '7 Naps + Unlimited Imaginary Fish',
      duty: 'Maintain a calm demeanor while being stared at from across the room.',
      expr: 'approval',
      sound: 'celebrate',
      stamp: 'APPROVED! 🐟'
    },
    {
      headline: 'CONDITIONAL APPROVAL. You must demonstrate your ability to say "pspspsps".',
      subtext: 'All credentials look pawsome, pending one live acoustic test near the snack cupboard.',
      status: 'Conditionally Hired',
      role: 'Associate Chin Scratcher',
      salary: 'Bonus Cat Hair on All Sweaters',
      duty: 'Whisper "pspspsps" respectfully upon entering every room.',
      expr: 'dramatic',
      sound: 'success',
      stamp: 'CONDITIONAL 🐾'
    }
  ];

  /* ------------------------------------------------------------------------
     3. Application State
     ------------------------------------------------------------------------ */
  const state = {
    currentView: 'landing',
    catClickCount: 0,
    catLineIndex: 0,
    napMode: false,
    is3am: false,
    frameMode: 0,
    currentQuestionIndex: 0,
    answers: new Array(QUESTIONS.length).fill(null),
    secretsFound: new Set(),
    lastVerdict: null,
    score: 0,
    answeredCount: 0,
    totalInterviewCount: parseInt(localStorage.getItem('cathr_interview_count') || '0', 10)
  };

  /* ------------------------------------------------------------------------
     4. DOM References
     ------------------------------------------------------------------------ */
  const dom = {
    body: document.body,
    officeRoom: document.getElementById('office-room'),
    catWrap: document.getElementById('cat-character-wrap'),
    catFaceFx: document.getElementById('cat-face-fx'),
    catHrBtn: document.getElementById('cat-hr-btn'),
    catDialogueText: document.getElementById('cat-dialogue-text'),
    speechBubble: document.getElementById('cat-speech-bubble'),
    expressionEmoji: document.getElementById('expression-emoji'),
    expressionLabel: document.getElementById('expression-label'),
    tickerMessage: document.getElementById('ticker-message'),
    pawLayer: document.getElementById('paw-layer'),
    confettiLayer: document.getElementById('confetti-layer'),
    toastContainer: document.getElementById('toast-container'),

    // Header / Footer controls
    brandHomeBtn: document.getElementById('brand-home-btn'),
    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    soundIcon: document.getElementById('sound-icon'),
    soundStatusText: document.getElementById('sound-status-text'),
    footerSoundBtn: document.getElementById('footer-sound-btn'),
    footerRestartBtn: document.getElementById('footer-restart-btn'),
    footerCreditsBtn: document.getElementById('footer-credits-btn'),
    secretsCount: document.getElementById('secrets-count'),
    secretsPill: document.getElementById('secrets-pill'),
    crumbs: document.querySelectorAll('.crumb'),

    // Views
    views: {
      landing: document.getElementById('view-landing'),
      interview: document.getElementById('view-interview'),
      verdict: document.getElementById('view-verdict')
    },

    // Landing buttons
    btnApply: document.getElementById('btn-apply'),
    btnAbout: document.getElementById('btn-about'),
    btnDisturb: document.getElementById('btn-disturb'),

    // Interview controls
    interviewStart: document.getElementById('interview-start'),
    interviewContent: document.getElementById('interview-content'),
    btnStartInterview: document.getElementById('btn-start-interview'),
    questionCounter: document.getElementById('question-counter'),
    interviewProgressBar: document.getElementById('interview-progress-bar'),
    questionStage: document.getElementById('question-stage'),
    questionText: document.getElementById('question-text'),
    answersList: document.getElementById('answers-list'),
    pawStampBadge: document.getElementById('paw-stamp-badge'),
    pawStampText: document.getElementById('paw-stamp-text'),
    btnPrevQuestion: document.getElementById('btn-prev-question'),
    btnNextQuestion: document.getElementById('btn-next-question'),
    btnRestartMid: document.getElementById('btn-restart-mid'),
    btnAskAgain: document.getElementById('btn-ask-again'),
    btnFinishNow: document.getElementById('btn-finish-now'),
    interviewCountBadge: document.getElementById('interview-count-badge'),

    // Verdict controls
    verdictSuspense: document.getElementById('verdict-suspense'),
    suspenseStatus: document.getElementById('suspense-status'),
    suspenseProgressBar: document.getElementById('suspense-progress-bar'),
    verdictResult: document.getElementById('verdict-result'),
    finalPawStamp: document.getElementById('final-paw-stamp'),
    verdictHeading: document.getElementById('verdict-heading'),
    verdictSubtext: document.getElementById('verdict-subtext'),
    offerStatus: document.getElementById('offer-status'),
    offerRole: document.getElementById('offer-role'),
    offerSalary: document.getElementById('offer-salary'),
    offerDuty: document.getElementById('offer-duty'),
    offerScore: document.getElementById('offer-score'),
    btnDownloadOffer: document.getElementById('btn-download-offer'),
    btnPrintOffer: document.getElementById('btn-print-offer'),
    btnShareResult: document.getElementById('btn-share-result'),
    btnRestartInterview: document.getElementById('btn-restart-interview'),
    btnWakeFatigue: document.getElementById('btn-wake-fatigue'),
    shareFeedback: document.getElementById('share-feedback'),

    // Easter Eggs
    eggCoffee: document.getElementById('egg-coffee'),
    eggFish: document.getElementById('egg-fish'),
    eggComputer: document.getElementById('egg-computer'),
    computerScreenText: document.getElementById('computer-screen-text'),
    eggTail: document.getElementById('egg-tail'),
    eggClock: document.getElementById('egg-clock'),
    clockLabel: document.getElementById('clock-label'),
    eggPlant: document.getElementById('egg-plant'),
    eggNapBtn: document.getElementById('egg-nap-btn'),
    napBtnText: document.getElementById('nap-btn-text'),
    eggDocs: document.getElementById('egg-docs'),
    eggFrame: document.getElementById('egg-frame'),
    frameArt: document.getElementById('frame-art'),
    frameCaption: document.getElementById('frame-caption'),

    // Modal
    infoModal: document.getElementById('info-modal'),
    modalBody: document.getElementById('modal-body'),
    modalCloseBtn: document.getElementById('modal-close-btn')
  };

  /* ------------------------------------------------------------------------
     5. Core Helpers: Cat Expression, Dialogue, Sounds, Effects
     ------------------------------------------------------------------------ */
  let faceFxTimer = null;

  function showFaceFx(text) {
    if (!dom.catFaceFx) return;
    if (!text) {
      dom.catFaceFx.hidden = true;
      return;
    }
    clearTimeout(faceFxTimer);
    dom.catFaceFx.textContent = text;
    dom.catFaceFx.hidden = false;
    dom.catFaceFx.style.animation = 'none';
    void dom.catFaceFx.offsetWidth;
    dom.catFaceFx.style.animation = 'stampSlam 0.34s cubic-bezier(0.22, 1.4, 0.36, 1)';
    faceFxTimer = setTimeout(() => {
      dom.catFaceFx.hidden = true;
    }, 2400);
  }

  function setCatExpression(exprKey) {
    const info = EXPRESSIONS[exprKey] || EXPRESSIONS.neutral;
    dom.catWrap.setAttribute('data-expression', exprKey);
    dom.expressionEmoji.textContent = info.emoji;
    dom.expressionLabel.textContent = info.label;
  }

  function setCatDialogue(text, exprKey, faceFxText = '') {
    if (exprKey) {
      setCatExpression(exprKey);
    }
    if (faceFxText) {
      showFaceFx(faceFxText);
    }
    dom.catDialogueText.textContent = text;
    // Retrigger gentle pop animation
    dom.speechBubble.style.animation = 'none';
    void dom.speechBubble.offsetWidth;
    dom.speechBubble.style.animation = 'bubblePop 0.28s ease';
  }

  function triggerVoicePreset(moodKey) {
    const preset = VOICE_PRESETS[moodKey];
    if (!preset) return;
    if (state.napMode && moodKey !== 'tired') {
      toggleNapMode(false);
    }
    setCatDialogue(preset.text, preset.expr, preset.fx);
    CatAudio.play(preset.sound);
    CatAudio.speak(preset.voice, preset.mood);
    spawnFloatingPaw();
  }

  function showToast(msg) {
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    dom.toastContainer.appendChild(item);
    setTimeout(() => {
      item.remove();
    }, 3200);
  }

  function unlockSecret(secretId, hintMessage) {
    if (!state.secretsFound.has(secretId)) {
      state.secretsFound.add(secretId);
      dom.secretsCount.textContent = String(state.secretsFound.size);
      showToast(`🔍 Secret #${state.secretsFound.size}/10 found: ${hintMessage}`);
      if (state.secretsFound.size === 10) {
        setTimeout(() => {
          CatAudio.play('celebrate');
          launchCelebration(28);
          showToast('🏆 ALL 10 CAT HR OFFICE SECRETS DISCOVERED!');
        }, 500);
      }
    }
  }

  function spawnFloatingPaw(x, y) {
    const paw = document.createElement('span');
    paw.className = 'floating-paw-print';
    paw.textContent = '🐾';
    const px = typeof x === 'number' ? x : Math.random() * (window.innerWidth - 60) + 20;
    const py = typeof y === 'number' ? y : Math.random() * (window.innerHeight - 100) + 50;
    const rot = Math.round(Math.random() * 50 - 25);
    paw.style.left = `${px}px`;
    paw.style.top = `${py}px`;
    paw.style.setProperty('--paw-rot', `${rot}deg`);
    dom.pawLayer.appendChild(paw);
    setTimeout(() => paw.remove(), 2500);
  }

  function launchCelebration(count = 36) {
    const items = ['🐟', '🐾', '🎉', '✨', '🧶', '🍤'];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.textContent = items[Math.floor(Math.random() * items.length)];
      piece.style.left = `${Math.random() * 96 + 2}%`;
      piece.style.setProperty('--fall-dur', `${(Math.random() * 1.8 + 2.2).toFixed(2)}s`);
      piece.style.animationDelay = `${(Math.random() * 0.65).toFixed(2)}s`;
      dom.confettiLayer.appendChild(piece);
      setTimeout(() => piece.remove(), 4500);
    }
  }

  function updateSoundUI() {
    const muted = CatAudio.muted;
    dom.soundIcon.textContent = muted ? '🔇' : '🔊';
    dom.soundStatusText.textContent = muted ? 'Sound: MUTED' : 'Sound: ON';
    dom.soundToggleBtn.classList.toggle('is-muted', muted);
    dom.soundToggleBtn.setAttribute('aria-pressed', String(!muted));
    dom.footerSoundBtn.textContent = muted ? '🔇 Sound: MUTED' : '🔊 Sound: ON';
  }

  /* ------------------------------------------------------------------------
     6. View Navigation & Breadcrumbs
     ------------------------------------------------------------------------ */
  const VIEW_ORDER = ['landing', 'interview', 'verdict'];

  function switchView(targetView) {
    state.currentView = targetView;
    Object.entries(dom.views).forEach(([key, el]) => {
      el.hidden = key !== targetView;
    });

    const activeIdx = VIEW_ORDER.indexOf(targetView);
    dom.crumbs.forEach((crumb) => {
      const key = crumb.getAttribute('data-crumb');
      const idx = VIEW_ORDER.indexOf(key);
      crumb.classList.toggle('is-active', key === targetView);
      crumb.classList.toggle('is-done', idx < activeIdx);
    });

    // Wake cat gently if transitioning into a working stage
    if (state.napMode && targetView !== 'landing') {
      toggleNapMode(false);
    }
  }

  function resetWholeApp() {
    CatAudio.play('click');
    state.currentQuestionIndex = 0;
    state.answers.fill(null);
    state.lastVerdict = null;
    state.score = 0;
    state.answeredCount = 0;
    // Note: totalInterviewCount persists via localStorage — do NOT reset here

    dom.interviewStart.hidden = false;
    dom.interviewContent.hidden = true;

    // Reset verdict UI
    dom.verdictSuspense.hidden = false;
    dom.verdictResult.hidden = true;
    dom.shareFeedback.textContent = '';

    setCatDialogue('Welcome back, human. Let us try this again with more snacks.', 'neutral');
    switchView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ------------------------------------------------------------------------
     7. Modal System (About Us, Credits, Secret Guide)
     ------------------------------------------------------------------------ */
  function openModal(html) {
    dom.modalBody.innerHTML = html;
    dom.infoModal.hidden = false;
  }

  function closeModal() {
    dom.infoModal.hidden = true;
  }

  function showAboutModal() {
    CatAudio.play('meow');
    setCatDialogue('Ahem. Allow me to present our totally serious corporate handbook.', 'dramatic');
    openModal(`
      <h3 id="modal-title">🐾 MEOW ABOUT US</h3>
      <p>Founded in 2019 when a cat walked across an HR director's keyboard and accidentally approved 400 tuna deliveries, <strong>Cat HR Corporation™</strong> sets the gold standard in feline-first recruitment.</p>
      <ul class="modal-list">
        <li><strong>CEO:</strong> Sir Barnaby Loaf (currently occupying an empty shoebox).</li>
        <li><strong>VP of Engineering:</strong> Pixel (specializes in sleeping on warm routers).</li>
        <li><strong>Director of HR:</strong> Director Whiskers (judges candidates by snack compatibility).</li>
        <li><strong>Core Values:</strong> Snacks on time, open doors, and zero sudden vacuum noises.</li>
      </ul>
      <p><em>Disclaimer: No humans are harmed, insulted, or actually employed here.</em></p>
    `);
  }

  function showCreditsModal() {
    CatAudio.play('click');
    openModal(`
      <h3 id="modal-title">📜 Cat HR Credits &amp; Rules</h3>
      <p>Built exclusively with <strong>HTML5, CSS3, and Vanilla JavaScript</strong> — zero backends, zero frameworks, and 100% Web Audio API synth meows.</p>
      <ul class="modal-list">
        <li>Rule 1: Every human gets a fair, friendly, mildly chaotic interview.</li>
        <li>Rule 2: No resume is required; every candidate answers the interview directly.</li>
        <li>Rule 3: Try clicking the cat 5 times, the tail, coffee cup, fish, computer, plant, clock, portrait frame, and Nap Mode!</li>
      </ul>
    `);
  }

  /* ------------------------------------------------------------------------
     9. Interview Flow
     ------------------------------------------------------------------------ */
  function renderQuestion() {
    const qIndex = state.currentQuestionIndex;
    const total = QUESTIONS.length;
    const q = QUESTIONS[qIndex];
    const savedAnswerIdx = state.answers[qIndex];

    dom.questionCounter.textContent = `QUESTION ${qIndex + 1} OF ${total}`;
    dom.interviewProgressBar.style.width = `${Math.round(((qIndex + 1) / total) * 100)}%`;
    dom.questionText.textContent = q.question;
    dom.btnPrevQuestion.disabled = qIndex === 0;

    // Next button: always enabled (can skip), text changes by state
    dom.btnNextQuestion.disabled = false;
    if (savedAnswerIdx !== null) {
      dom.btnNextQuestion.textContent = qIndex === total - 1 ? 'Submit Interview 🐾' : 'Next →';
    } else {
      dom.btnNextQuestion.textContent = qIndex === total - 1 ? 'Submit Interview 🐾' : 'Skip Question →';
    }

    dom.pawStampBadge.hidden = true;

    // Retrigger question slide animation
    dom.questionStage.style.animation = 'none';
    void dom.questionStage.offsetWidth;
    dom.questionStage.style.animation = 'fadeSlideIn 0.28s ease';

    const letters = ['A', 'B', 'C', 'D'];
    dom.answersList.innerHTML = '';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'answer-btn';
      if (savedAnswerIdx === idx) {
        btn.classList.add('is-selected');
      }
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(savedAnswerIdx === idx));
      btn.innerHTML = `
        <span class="answer-letter">${letters[idx] || idx + 1}</span>
        <span>${opt.label}</span>
      `;
      btn.addEventListener('click', () => selectAnswer(idx));
      dom.answersList.appendChild(btn);
    });

    if (savedAnswerIdx !== null) {
      const chosen = q.options[savedAnswerIdx];
      setCatDialogue(chosen.reaction, chosen.expr, chosen.faceFx);
    } else if (qIndex === 0) {
      showFaceFx('');
      setCatDialogue('Sit up straight, human. No crinkling treat bags unless sharing.', 'neutral');
    } else {
      showFaceFx('');
      setCatDialogue('Choose wisely. My tail is taking notes.', 'suspicious');
    }

    // Auto-speak the question aloud
    setTimeout(() => {
      CatAudio.speak('Question ' + (qIndex + 1) + '. ' + q.question, 'suspicious');
    }, 400);

    // Update interview count badge
    if (dom.interviewCountBadge) {
      dom.interviewCountBadge.textContent = String(state.totalInterviewCount);
    }
  }

  function selectAnswer(optionIdx) {
    const q = QUESTIONS[state.currentQuestionIndex];
    const chosen = q.options[optionIdx];
    const previousAnswerIdx = state.answers[state.currentQuestionIndex];

    // Track answered count and score (only count first-time selections)
    if (previousAnswerIdx === null) {
      state.answeredCount += 1;
      if (optionIdx === q.correctIdx) {
        state.score += 1;
      }
    } else if (previousAnswerIdx !== optionIdx) {
      // Changed answer: adjust score
      const wasCorrect = previousAnswerIdx === q.correctIdx;
      const isNowCorrect = optionIdx === q.correctIdx;
      if (wasCorrect && !isNowCorrect) state.score -= 1;
      if (!wasCorrect && isNowCorrect) state.score += 1;
    }
    state.answers[state.currentQuestionIndex] = optionIdx;

    // Highlight selected button
    const buttons = dom.answersList.querySelectorAll('.answer-btn');
    buttons.forEach((b, idx) => {
      b.classList.toggle('is-selected', idx === optionIdx);
      b.setAttribute('aria-checked', String(idx === optionIdx));
    });

    // Update Next button text since an answer was selected
    const qIndex = state.currentQuestionIndex;
    const total = QUESTIONS.length;
    dom.btnNextQuestion.textContent = qIndex === total - 1 ? 'Submit Interview 🐾' : 'Next →';

    // Per-answer HIRED / FIRED immediate reaction
    const isCorrect = optionIdx === q.correctIdx;
    if (isCorrect) {
      setCatDialogue(chosen.reaction, chosen.expr, '💖 HIRED!');
      CatAudio.play('hired');
      setTimeout(() => CatAudio.speak('Hired! Great answer!', 'hired'), 100);
    } else {
      setCatDialogue(chosen.reaction, chosen.expr, '🔥 FIRED!');
      CatAudio.play('fired');
      setTimeout(() => CatAudio.speak('Fired! Wrong answer! Meow!', 'fired'), 100);
    }

    spawnFloatingPaw();

    if (chosen.stamp) {
      dom.pawStampText.textContent = `🐾 ${chosen.stamp}`;
      dom.pawStampBadge.hidden = false;
      dom.pawStampBadge.style.animation = 'none';
      void dom.pawStampBadge.offsetWidth;
      dom.pawStampBadge.style.animation = 'stampSlam 0.36s cubic-bezier(0.22, 1.4, 0.36, 1)';
    }
  }

  /* ------------------------------------------------------------------------
     10. Verdict Sequence & Offer Letter
     ------------------------------------------------------------------------ */
  const SUSPENSE_STEPS = [
    'Consulting the sacred cardboard box of destiny...',
    'Measuring snack generosity index...',
    'Testing purr resonance compatibility...',
    'Applying official paw-print ink...'
  ];

  function beginVerdictSequence() {
    switchView('verdict');
    dom.verdictSuspense.hidden = false;
    dom.verdictResult.hidden = true;
    dom.shareFeedback.textContent = '';

    setCatDialogue('Silence! I am calculating your human worthiness...', 'dramatic');
    CatAudio.play('suspense');

    let step = 0;
    dom.suspenseProgressBar.style.width = '15%';
    dom.suspenseStatus.textContent = SUSPENSE_STEPS[0];

    const timer = setInterval(() => {
      step += 1;
      if (step < SUSPENSE_STEPS.length) {
        dom.suspenseProgressBar.style.width = `${(step + 1) * 23}%`;
        dom.suspenseStatus.textContent = SUSPENSE_STEPS[step];
      } else {
        clearInterval(timer);
        dom.suspenseProgressBar.style.width = '100%';
        revealFinalVerdict();
      }
    }, 620);
  }

  function computeFinalVerdict() {
    // Increment persistent interview counter
    state.totalInterviewCount += 1;
    localStorage.setItem('cathr_interview_count', String(state.totalInterviewCount));

    // Update badge
    if (dom.interviewCountBadge) {
      dom.interviewCountBadge.textContent = String(state.totalInterviewCount);
    }

    // 0 correct answers always means go to school
    if (state.score === 0) return 'school';
    // 6 or more correct answers earns the job
    return state.score >= 6 ? 'hired' : 'fired';
  }

  function revealFinalVerdict() {
    const SCORE_VERDICTS = {
      hired: {
        headline: 'HIRED! 🎉 You passed the feline evaluation!',
        subtext: 'Director Whiskers has approved your application with a dignified slow blink. Congratulations, human.',
        status: 'Officially Hired',
        role: 'Chief Treat Distributor',
        salary: '7 Naps + Unlimited Imaginary Fish',
        duty: 'Open cans and scratch ears on demand.',
        expr: 'approval',
        sound: 'celebrate',
        stamp: 'HIRED! 🐾',
        voice: 'Congratulations! You are hired! Welcome to Cat HR!',
        voiceMood: 'hired',
        fx: '💖 HIRED!'
      },
      fired: {
        headline: 'FIRED! 😾 You have failed the cat interview.',
        subtext: 'Director Whiskers has knocked the interview answer sheet off the desk. It was deliberate. Very deliberate.',
        status: 'Terminated Immediately',
        role: 'None. You are unemployed.',
        salary: '0 Treats',
        duty: 'Go home and practice opening tuna cans.',
        expr: 'annoyed',
        sound: 'fired',
        stamp: 'FIRED! 🔥',
        voice: 'You are fired! Better luck next time! Meow!',
        voiceMood: 'fired',
        fx: '🔥 FIRED!'
      },
      tired: {
        headline: 'I AM TIRED. 😴 Fifteen interviews is too many, human.',
        subtext: 'Director Whiskers has achieved maximum HR fatigue. The office is closed. Bring tuna to reopen.',
        status: 'HR Closed Indefinitely',
        role: 'Come Back Tomorrow',
        salary: 'Bring tuna to reset the cat',
        duty: 'Let Director Whiskers sleep. Do not knock on the door.',
        expr: 'sleepy',
        sound: 'yawn',
        stamp: 'TOO TIRED 💤',
        voice: 'I am so tired. Too many interviews. Go away. Yaaawn.',
        voiceMood: 'tired',
        fx: '💤 TIRED...'
      },
      school: {
        headline: 'GO TO SCHOOL! 🎒 You got zero answers correct!',
        subtext: 'Director Whiskers is alarmed. You answered no question correctly. Have you considered taking Basic Cat Pleasing 101 first?',
        status: 'Application Rejected — Insufficient Effort',
        role: 'Student (Remedial Tuna Studies)',
        salary: '0 — Study First',
        duty: 'Enroll in Basic Cat Pleasing 101 and try again.',
        expr: 'confused',
        sound: 'go',
        stamp: 'GO TO SCHOOL 🎒',
        voice: 'Go to school! Answer the questions next time! Meow!',
        voiceMood: 'school',
        fx: '🎒 SCHOOL!'
      }
    };

    const verdictKey = computeFinalVerdict();
    const verdict = SCORE_VERDICTS[verdictKey];
    state.lastVerdict = verdict;

    dom.verdictSuspense.hidden = true;
    dom.verdictResult.hidden = false;

    dom.finalPawStamp.textContent = `🐾 ${verdict.stamp}`;
    dom.verdictHeading.textContent = verdict.headline;
    dom.verdictSubtext.textContent = verdict.subtext;

    dom.offerStatus.textContent = verdict.status;
    dom.offerRole.textContent = verdict.role;
    dom.offerSalary.textContent = verdict.salary;
    dom.offerDuty.textContent = verdict.duty;
    if (dom.offerScore) {
      dom.offerScore.textContent = `${state.score} / ${QUESTIONS.length} Purr-fect`;
    }

    // Show wake-fatigue button only on tired verdict
    if (dom.btnWakeFatigue) {
      dom.btnWakeFatigue.hidden = verdictKey !== 'tired';
    }

    setCatDialogue(verdict.headline, verdict.expr, verdict.fx);
    CatAudio.play('stamp');
    setTimeout(() => {
      CatAudio.play(verdict.sound);
      CatAudio.speak(verdict.voice, verdict.voiceMood);
    }, 160);
    launchCelebration(42);
  }

  function downloadOfferLetter() {
    if (!state.lastVerdict) return;
    CatAudio.play('success');
    const v = state.lastVerdict;
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Cat HR Official Offer Letter</title>
<style>
  body { font-family: 'Segoe UI', sans-serif; background: #fff8ef; color: #35241f; padding: 40px; }
  .cert { max-width: 680px; margin: 0 auto; background: #fff; border: 4px solid #35241f; border-radius: 20px; padding: 32px; }
  .stamp { display: inline-block; border: 3px solid #e6495c; color: #e6495c; padding: 6px 14px; font-weight: 900; border-radius: 8px; transform: rotate(-4deg); }
  h1 { margin-top: 16px; }
  dl { display: grid; gap: 12px; margin-top: 20px; }
  dt { font-size: 12px; text-transform: uppercase; color: #6d554d; font-weight: 800; }
  dd { margin: 2px 0 0; font-size: 16px; font-weight: 700; }
  .sig { margin-top: 28px; border-top: 2px dashed #c8b09a; padding-top: 14px; font-style: italic; }
</style>
</head>
<body>
  <div class="cert">
    <div class="stamp">🐾 ${v.stamp}</div>
    <h1>CAT HR CORPORATION™ — OFFICIAL DECISION</h1>
    <p><strong>${v.headline}</strong></p>
    <p>${v.subtext}</p>
    <dl>
      <div><dt>Candidate Status</dt><dd>${v.status}</dd></div>
      <div><dt>Assigned Title</dt><dd>${v.role}</dd></div>
      <div><dt>Compensation</dt><dd>${v.salary}</dd></div>
      <div><dt>Primary Duty</dt><dd>${v.duty}</dd></div>
    </dl>
    <div class="sig">Signed with ink-stained paws by Director Whiskers, VP of Naps &amp; Knocking Things Over 🐾</div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cat-hr-offer-letter.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('📥 Official Cat HR Offer Letter downloaded!');
  }

  async function shareResult() {
    if (!state.lastVerdict) return;
    CatAudio.play('click');
    const shareText = `My Cat HR Interview Verdict 🐾: "${state.lastVerdict.headline}" (Role: ${state.lastVerdict.role})`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Cat HR – My Interview Verdict 🐾',
          text: shareText
        });
        dom.shareFeedback.textContent = 'Shared with fellow humans successfully! 🐾';
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(shareText);
        dom.shareFeedback.textContent = 'Result copied to clipboard! Paste it anywhere to brag. 📋';
        showToast('📋 Verdict copied to clipboard!');
        return;
      } catch (_) {
        // Fallback below
      }
    }

    // Legacy fallback
    const temp = document.createElement('textarea');
    temp.value = shareText;
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      dom.shareFeedback.textContent = 'Result copied to clipboard! 📋';
      showToast('📋 Verdict copied to clipboard!');
    } catch (_) {
      dom.shareFeedback.textContent = shareText;
    }
    temp.remove();
  }

  /* ------------------------------------------------------------------------
     11. Easter Eggs & Interactive Office Props
     ------------------------------------------------------------------------ */
  function toggleNapMode(forceState) {
    state.napMode = typeof forceState === 'boolean' ? forceState : !state.napMode;
    dom.body.classList.toggle('is-nap-mode', state.napMode);
    dom.eggNapBtn.classList.toggle('is-on', state.napMode);
    dom.eggNapBtn.setAttribute('aria-pressed', String(state.napMode));
    dom.napBtnText.textContent = state.napMode ? 'Wake Cat' : 'Nap Mode';

    if (state.napMode) {
      CatAudio.play('yawn');
      CatAudio.speak('Yaaawn... I am so tired. Nap time.', 'tired');
      setCatDialogue('Zzz... HR is closed for emergency sunbeam maintenance... Zzz', 'sleepy', '💤 TIRED...');
      unlockSecret('nap', 'Activated secret Cat Nap Mode!');
    } else {
      CatAudio.play('meow');
      CatAudio.speak('Meow! Who woke me up?!', 'shocked');
      setCatDialogue('I am awake! Who rattled the kibble bowl?!', 'shocked', '💦 AWAKE!');
    }
  }

  function wireEasterEggs() {
    // 1. Clicking the Cat HR Manager (including 5-click secret)
    dom.catHrBtn.addEventListener('click', (e) => {
      if (state.napMode) {
        toggleNapMode(false);
        return;
      }
      state.catClickCount += 1;
      spawnFloatingPaw(e.clientX, e.clientY);

      if (state.catClickCount === 5) {
        CatAudio.play('hiss');
        setCatDialogue('I am not paid enough for this human interaction.', 'dramatic');
        unlockSecret('cat5', 'Petted Director Whiskers 5 times!');
        return;
      }

      const line = CAT_CLICK_LINES[state.catLineIndex % CAT_CLICK_LINES.length];
      state.catLineIndex += 1;
      CatAudio.play(line.sound);
      setCatDialogue(line.text, line.expr);
    });

    // Hovering over the cat gives subtle playful reaction
    dom.catHrBtn.addEventListener('mouseenter', () => {
      if (state.napMode || state.currentView === 'verdict') return;
      if (dom.catWrap.getAttribute('data-expression') === 'neutral') {
        setCatExpression('suspicious');
      }
    });

    dom.catHrBtn.addEventListener('mouseleave', () => {
      if (state.napMode || state.currentView !== 'landing') return;
      if (dom.catWrap.getAttribute('data-expression') === 'suspicious') {
        setCatExpression('neutral');
      }
    });

    // 2. Coffee cup Easter egg
    dom.eggCoffee.addEventListener('click', () => {
      CatAudio.play('purr');
      setCatDialogue('Coffee? I prefer fish broth.', 'suspicious');
      unlockSecret('coffee', 'Inspected the HR Fish Broth Mug!');
    });

    // 3. Fish decoration Easter egg (temporary disappear)
    dom.eggFish.addEventListener('click', () => {
      if (dom.eggFish.classList.contains('is-vanished')) return;
      CatAudio.play('stamp');
      dom.eggFish.classList.add('is-vanished');
      setCatDialogue('*YOINK* Nothing happened. That fish stapler went on vacation.', 'happy');
      unlockSecret('fish', 'Made the desk fish vanish!');
      setTimeout(() => {
        dom.eggFish.classList.remove('is-vanished');
        CatAudio.play('notify');
      }, 2800);
    });

    // 4. Office computer Easter egg
    dom.eggComputer.addEventListener('click', () => {
      CatAudio.play('reject');
      const screen = dom.eggComputer.querySelector('.monitor-screen');
      screen.classList.add('is-error');
      dom.computerScreenText.textContent = 'ERR: MEOW';
      setCatDialogue('System error: Too much meowing detected.', 'shocked');
      unlockSecret('computer', 'Triggered the CatBook Pro meow error!');
      setTimeout(() => {
        screen.classList.remove('is-error');
        dom.computerScreenText.textContent = 'HR.exe';
      }, 2600);
    });

    // 5. Cat's tail Easter egg
    dom.eggTail.addEventListener('click', () => {
      CatAudio.play('meow');
      dom.eggTail.classList.remove('is-wild-wag');
      void dom.eggTail.offsetWidth;
      dom.eggTail.classList.add('is-wild-wag');
      setCatDialogue('Excuse me, that tail has ten years of seniority here!', 'annoyed');
      unlockSecret('tail', 'Poked the sacred tail!');
    });

    // 6. Office wall clock Easter egg (3 AM mode)
    dom.eggClock.addEventListener('click', () => {
      state.is3am = !state.is3am;
      dom.body.classList.toggle('is-3am', state.is3am);
      dom.clockLabel.textContent = state.is3am ? '3:00 AM' : '2:15 PM';
      CatAudio.play(state.is3am ? 'suspense' : 'notify');
      setCatDialogue(
        state.is3am
          ? '3:00 AM DETECTED! Time to sprint down the hallway at Mach 4!'
          : 'Back to 2:15 PM. Sunbeam alignment restored.',
        state.is3am ? 'shocked' : 'neutral'
      );
      unlockSecret('clock', 'Set office time to 3 AM Zoomies O’Clock!');
    });

    // 7. Office plant peeking cat Easter egg
    dom.eggPlant.addEventListener('click', () => {
      const peeking = dom.eggPlant.classList.toggle('is-peeking');
      CatAudio.play(peeking ? 'meow' : 'click');
      if (peeking) {
        setCatDialogue('Oh! That is Intern Mittens behind the fern. Please ignore him.', 'laughing');
        unlockSecret('plant', 'Spotted Intern Mittens in the office plant!');
      } else {
        setCatDialogue('Intern Mittens has retreated back into stealth mode.', 'neutral');
      }
    });

    // 8. Secret Nap Mode toggle
    dom.eggNapBtn.addEventListener('click', () => toggleNapMode());

    // 9. Wall Frame portrait Easter egg (plus docs bonus)
    const frames = [
      { art: '📦', caption: 'Employee of Month' },
      { art: '🐟', caption: 'Dream Promotion' },
      { art: '🧶', caption: 'Chief Yarn Officer' }
    ];
    dom.eggFrame.addEventListener('click', () => {
      state.frameMode = (state.frameMode + 1) % frames.length;
      dom.frameArt.textContent = frames[state.frameMode].art;
      dom.frameCaption.textContent = frames[state.frameMode].caption;
      CatAudio.play('notify');
      setCatDialogue('The cardboard box won Employee of the Month six years running.', 'happy');
      unlockSecret('frame', 'Inspected the Employee of the Month portrait!');
    });

    dom.eggDocs.addEventListener('click', () => {
      CatAudio.play('click');
      setCatDialogue('Confidential Memo: 47 reasons why the red dot cannot be caught.', 'suspicious');
      unlockSecret('docs', 'Read confidential Cat HR memos!');
    });

    dom.secretsPill.addEventListener('click', () => {
      CatAudio.play('click');
      showToast(`Secrets discovered: ${state.secretsFound.size}/10. Try clicking props in the office!`);
    });
  }

  /* ------------------------------------------------------------------------
     12. Event Listeners & Background Loops
     ------------------------------------------------------------------------ */
  function initEventListeners() {
    // Sound toggles
    dom.soundToggleBtn.addEventListener('click', () => {
      CatAudio.toggleMute();
      updateSoundUI();
    });

    dom.footerSoundBtn.addEventListener('click', () => {
      CatAudio.toggleMute();
      updateSoundUI();
    });

    // Home / Restart buttons
    dom.brandHomeBtn.addEventListener('click', resetWholeApp);
    dom.footerRestartBtn.addEventListener('click', resetWholeApp);
    dom.btnRestartMid.addEventListener('click', resetWholeApp);
    dom.btnRestartInterview.addEventListener('click', resetWholeApp);

    // Modals
    dom.btnAbout.addEventListener('click', showAboutModal);
    dom.footerCreditsBtn.addEventListener('click', showCreditsModal);
    dom.modalCloseBtn.addEventListener('click', () => {
      CatAudio.play('click');
      closeModal();
    });
    dom.infoModal.addEventListener('click', (e) => {
      if (e.target === dom.infoModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dom.infoModal.hidden) {
        closeModal();
      }
    });

    // Landing buttons
    dom.btnApply.addEventListener('click', () => {
      CatAudio.play('success');
      spawnFloatingPaw();
      setCatDialogue('No resume needed. When ready, click to begin the interview!', 'suspicious');
      dom.interviewStart.hidden = false;
      dom.interviewContent.hidden = true;
      switchView('interview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    dom.btnStartInterview.addEventListener('click', () => {
      CatAudio.play('meow');
      state.score = 0;
      state.answeredCount = 0;
      state.currentQuestionIndex = 0;
      state.answers.fill(null);
      dom.interviewStart.hidden = true;
      dom.interviewContent.hidden = false;
      setCatDialogue('Ahem. Interview time. Listen carefully, human.', 'dramatic');
      renderQuestion();
    });

    dom.btnDisturb.addEventListener('click', () => {
      if (state.napMode) {
        toggleNapMode(false);
        return;
      }
      CatAudio.play('hiss');
      CatAudio.speak('Go! Shoo! Do not disturb the cat!', 'fired');
      setCatDialogue('HISS (respectfully)! Go! Do you mind?! I was staring intently at nothing!', 'annoyed', '😾 HISS! GO!');
      spawnFloatingPaw();
    });

    // Quick Cat Voice Noises Soundboard
    document.querySelectorAll('.voice-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const mood = chip.getAttribute('data-voice-mood');
        triggerVoicePreset(mood);
      });
    });

    // Interview Navigation
    dom.btnPrevQuestion.addEventListener('click', () => {
      if (state.currentQuestionIndex > 0) {
        CatAudio.play('click');
        state.currentQuestionIndex -= 1;
        renderQuestion();
      }
    });

    dom.btnNextQuestion.addEventListener('click', () => {
      if (state.currentQuestionIndex < QUESTIONS.length - 1) {
        CatAudio.play('click');
        state.currentQuestionIndex += 1;
        renderQuestion();
      } else {
        beginVerdictSequence();
      }
    });

    // Ask Again – re-speak current question
    if (dom.btnAskAgain) {
      dom.btnAskAgain.addEventListener('click', () => {
        const q = QUESTIONS[state.currentQuestionIndex];
        CatAudio.play('click');
        CatAudio.speak('Question ' + (state.currentQuestionIndex + 1) + '. ' + q.question, 'suspicious');
      });
    }

    // Finish Now – submit interview immediately
    if (dom.btnFinishNow) {
      dom.btnFinishNow.addEventListener('click', () => {
        beginVerdictSequence();
      });
    }

    // Verdict Actions
    dom.btnDownloadOffer.addEventListener('click', downloadOfferLetter);
    dom.btnPrintOffer.addEventListener('click', () => {
      CatAudio.play('click');
      window.print();
    });
    dom.btnShareResult.addEventListener('click', shareResult);

    // Wake Fatigue – reset 15-interview counter with tuna espresso
    if (dom.btnWakeFatigue) {
      dom.btnWakeFatigue.addEventListener('click', () => {
        state.totalInterviewCount = 0;
        localStorage.setItem('cathr_interview_count', '0');
        dom.btnWakeFatigue.hidden = true;
        CatAudio.play('meow');
        CatAudio.speak('Meow! Tuna espresso accepted! Interviewing again!', 'hired');
        setCatDialogue('The tuna espresso worked! HR is re-energized and ready!', 'approval', '☕ REFRESHED!');
        showToast('☕ Tuna espresso consumed! Interview counter reset to 0!');
      });
    }

    // Subtle interactive paw prints when clicking inside the office background
    dom.officeRoom.addEventListener('click', (e) => {
      if (e.target === dom.officeRoom || e.target.classList.contains('desk-surface')) {
        spawnFloatingPaw(e.clientX, e.clientY);
      }
    });
  }

  function startAmbientLoops() {
    let tickerIdx = 0;
    setInterval(() => {
      tickerIdx = (tickerIdx + 1) % OFFICE_TICKERS.length;
      dom.tickerMessage.style.opacity = '0';
      setTimeout(() => {
        dom.tickerMessage.textContent = OFFICE_TICKERS[tickerIdx];
        dom.tickerMessage.style.opacity = '1';
      }, 220);
    }, 6500);

    // Occasional spontaneous paw prints
    setInterval(() => {
      if (!document.hidden) {
        spawnFloatingPaw();
      }
    }, 5200);
  }

  /* ------------------------------------------------------------------------
     13. Boot
     ------------------------------------------------------------------------ */
  function init() {
    updateSoundUI();
    setCatExpression('neutral');
    wireEasterEggs();
    initEventListeners();
    startAmbientLoops();
  }

  init();
})();
