(function (factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof document !== 'undefined') api.mount(document);
})(function () {
  const PAUSE_COPY = 'Paused. No new drafts will queue; nothing waiting goes out.';
  const RESUME_COPY = 'Automation on. New drafts can queue again.';
  const SENT_TEXT = 'Hi, this is the shop. Sorry we missed your call. What’s going on, and when’s a good time to call back?';
  const SCENES = {
    call: {
      trigger: 'Simulate Missed Call',
      steps: [
        { id: 'incoming', at: 0, kicker: 'INCOMING CALL', title: 'Belmont Shore homeowner', text: 'Water heater leaking in garage — Belmont Shore' },
        { id: 'missed', at: 400, kicker: 'MISSED', title: 'No voicemail', text: 'The call ended while you were on the job.' },
        { id: 'sent', at: 800, kicker: 'AUTO-SENT // PRE-APPROVED ONCE', title: 'Fixed missed-call text', text: SENT_TEXT, sent: true },
        { id: 'draft', at: 1320, draft: true, kicker: 'MORNING CALLBACK', text: 'Good morning. We missed your call about a water heater leaking in the garage in Belmont Shore. I can come by between 8 and 10. Does that window work?' }
      ]
    },
    quote: {
      trigger: 'Simulate 48h Quote',
      steps: [
        { id: 'quiet', at: 0, kicker: 'QUIET 48 HOURS', title: 'Copper repipe estimate', text: '$1,450 sent two days ago. No reply.' },
        { id: 'draft', at: 1280, draft: true, kicker: 'CHECK-IN DRAFT', text: 'Checking in on the $1,450 copper repipe estimate from two days ago. Any questions before you decide?' }
      ]
    },
    review: {
      trigger: 'Simulate Review',
      steps: [
        { id: 'stars', at: 0, kicker: 'NEW GOOGLE REVIEW', title: '5 stars · Long Beach', text: 'Showed up on time, fixed the leak, and left the garage cleaner than they found it.' },
        { id: 'draft', at: 1280, draft: true, kicker: 'REPLY DRAFT', text: 'Thank you for taking the time to write. Glad the work held up. Call the shop if anything else comes up.' }
      ]
    }
  };

  function fresh(mode) {
    return { mode: mode || 'call', automation: true, phase: 'idle', shown: [], draft: '', approvedAt: '', notice: '' };
  }

  function sceneSteps(mode) {
    return (SCENES[mode] || SCENES.call).steps;
  }

  function reducer(state, action) {
    const s = Object.assign({}, state, { shown: state.shown.slice() });
    switch (action.type) {
      case 'mode': {
        if (!SCENES[action.mode]) return s;
        const next = fresh(action.mode);
        next.automation = s.automation;
        next.notice = s.automation ? '' : PAUSE_COPY;
        return next;
      }
      case 'pause': {
        const running = s.phase === 'running';
        return Object.assign({}, s, {
          automation: false,
          phase: running ? 'idle' : s.phase,
          shown: running ? [] : s.shown,
          notice: PAUSE_COPY
        });
      }
      case 'resume':
        return Object.assign({}, s, { automation: true, notice: RESUME_COPY });
      case 'start': {
        if (!s.automation || s.phase === 'running') return s;
        const first = sceneSteps(s.mode)[0];
        return Object.assign(fresh(s.mode), { automation: true, phase: 'running', shown: [first.id], notice: '' });
      }
      case 'tick': {
        if (s.phase !== 'running') return s;
        const steps = sceneSteps(s.mode);
        const next = steps.find((step) => s.shown.indexOf(step.id) === -1);
        if (!next) return s;
        const shown = s.shown.concat(next.id);
        if (shown.length === steps.length) {
          const draftStep = steps.find((step) => step.draft);
          return Object.assign({}, s, { phase: 'waiting', shown: shown, draft: draftStep.text, notice: '' });
        }
        return Object.assign({}, s, { shown: shown });
      }
      case 'edit':
        if (!s.automation || s.phase !== 'waiting') return s;
        return Object.assign({}, s, { phase: 'editing', notice: '' });
      case 'approve': {
        if (!s.automation || (s.phase !== 'waiting' && s.phase !== 'editing')) return s;
        const text = String(action.text == null ? s.draft : action.text).trim();
        if (!text) return Object.assign({}, s, { notice: 'Add a few words before you approve.' });
        return Object.assign({}, s, { phase: 'approved', draft: text, approvedAt: action.at || '', notice: '' });
      }
      case 'skip':
        if (!s.automation || (s.phase !== 'waiting' && s.phase !== 'editing')) return s;
        return Object.assign({}, s, { phase: 'skipped', notice: 'Skipped. Nothing was sent.' });
      case 'reset': {
        const next = fresh(s.mode);
        next.automation = s.automation;
        next.notice = s.automation ? '' : PAUSE_COPY;
        return next;
      }
      default:
        return s;
    }
  }

  function mount(doc) {
    mountHeadache(doc);
    mountConsole(doc);
  }

  function mountHeadache(doc) {
    const tabs = Array.prototype.slice.call(doc.querySelectorAll('[data-ache]'));
    if (!tabs.length) return;
    function select(id) {
      tabs.forEach((tab) => {
        const on = tab.getAttribute('data-ache') === id;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        const panel = doc.getElementById(tab.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab.getAttribute('data-ache')));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
        event.preventDefault();
        let next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        select(tabs[next].getAttribute('data-ache'));
        tabs[next].focus();
      });
    });
  }

  function mountConsole(doc) {
    const root = doc.querySelector('[data-console]');
    if (!root) return;
    const stage = root.querySelector('[data-stage]');
    const trigger = root.querySelector('[data-trigger]');
    const plate = root.querySelector('[data-plate]');
    const draftCard = root.querySelector('[data-draft]');
    const approve = root.querySelector('[data-approve]');
    const edit = root.querySelector('[data-edit]');
    const skip = root.querySelector('[data-skip]');
    const reset = root.querySelector('[data-reset]');
    const kill = root.querySelector('[data-kill]');
    const live = doc.getElementById('console-live');
    const tabs = Array.prototype.slice.call(root.querySelectorAll('[data-mode]'));
    const motion = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    let reduced = !!motion.matches;
    if (motion.addEventListener) motion.addEventListener('change', () => { reduced = !!motion.matches; });
    let state = fresh('call');
    let timers = [];
    let editor = null;

    function say(text) { if (live) live.textContent = text; }
    function clearTimers() { timers.forEach((id) => clearTimeout(id)); timers = []; }
    function stamp(date) {
      return new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(date);
    }
    function el(tag, className, text) {
      const node = doc.createElement(tag);
      if (className) node.className = className;
      if (text != null) node.textContent = text;
      return node;
    }
    function draftValue() {
      return editor ? editor.value : state.draft;
    }
    function apply(action) {
      state = reducer(state, action);
      render();
    }
    function run() {
      clearTimers();
      apply({ type: 'start' });
      if (state.phase !== 'running') return;
      say('Running the sample.');
      const rest = sceneSteps(state.mode).slice(1);
      if (reduced) {
        while (state.phase === 'running') state = reducer(state, { type: 'tick' });
        render();
        say('Draft ready. Waiting for your OK.');
        return;
      }
      rest.forEach((step) => {
        timers.push(setTimeout(() => {
          state = reducer(state, { type: 'tick' });
          render();
          if (state.phase === 'waiting') say('Draft ready. Waiting for your OK.');
        }, step.at));
      });
    }

    function render() {
      root.classList.toggle('is-paused', !state.automation);
      root.dataset.phase = state.phase;
      kill.setAttribute('aria-checked', state.automation ? 'true' : 'false');
      kill.setAttribute('aria-label', state.automation ? 'Automation on' : 'Automation paused');
      tabs.forEach((tab) => {
        const on = tab.getAttribute('data-mode') === state.mode;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
      });
      trigger.textContent = SCENES[state.mode].trigger;
      trigger.disabled = !state.automation || state.phase === 'running';
      const steps = sceneSteps(state.mode);
      stage.replaceChildren();
      if (!state.shown.length) {
        const note = el('div', 'standby');
        note.append(el('strong', null, 'STANDBY'));
        note.append(el('span', null, ' Press the trigger. One missed-call text is already approved. Follow-ups and review replies will wait here.'));
        stage.append(note);
      } else {
        state.shown.forEach((id) => {
          const step = steps.find((item) => item.id === id);
          if (!step || step.draft) return;
          const beat = el('article', 'beat' + (step.sent ? ' beat-sent' : ''));
          beat.append(el('p', 'mono', step.kicker));
          if (step.title) beat.append(el('p', 'beat-title', step.title));
          beat.append(el('p', 'beat-body', step.text));
          stage.append(beat);
        });
      }
      const showDraft = state.phase === 'waiting' || state.phase === 'editing' || state.phase === 'approved' || state.phase === 'skipped';
      draftCard.hidden = !showDraft;
      draftCard.classList.toggle('is-approved', state.phase === 'approved');
      if (showDraft) {
        const step = steps.find((item) => item.draft);
        const keepEditor = state.phase === 'editing' && editor && draftCard.contains(editor);
        const label = draftCard.querySelector('[data-draft-label]');
        const body = draftCard.querySelector('[data-draft-body]');
        const pill = draftCard.querySelector('[data-pill]');
        label.textContent = step.kicker;
        if (state.phase === 'editing') {
          body.hidden = true;
          if (!keepEditor) {
            editor = doc.createElement('textarea');
            editor.value = state.draft;
            editor.setAttribute('aria-label', 'Edit the draft');
            draftCard.insertBefore(editor, pill);
            editor.focus();
          }
        } else {
          if (editor) { editor.remove(); editor = null; }
          body.hidden = false;
          body.textContent = state.draft;
        }
        pill.className = 'pill ' + (state.phase === 'approved' ? 'pill-ok' : state.phase === 'skipped' ? 'pill-skip' : 'pill-wait');
        if (state.phase === 'approved') pill.textContent = 'APPROVED · ' + state.approvedAt;
        else if (state.phase === 'skipped') pill.textContent = 'SKIPPED';
        else pill.textContent = 'WAITING FOR YOUR OK';
      } else if (editor) {
        editor.remove();
        editor = null;
      }
      const locked = !state.automation;
      const actionable = !locked && (state.phase === 'waiting' || state.phase === 'editing');
      approve.disabled = !actionable;
      edit.disabled = locked || state.phase !== 'waiting';
      edit.setAttribute('aria-pressed', state.phase === 'editing' ? 'true' : 'false');
      skip.disabled = !actionable;
      if (state.notice) {
        plate.hidden = false;
        plate.textContent = state.notice;
        plate.className = 'pause-plate ' + (state.notice === PAUSE_COPY ? 'is-pause' : 'is-on');
      } else plate.hidden = true;
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        clearTimers();
        apply({ type: 'mode', mode: tab.getAttribute('data-mode') });
      });
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
        clearTimers();
        apply({ type: 'mode', mode: tabs[next].getAttribute('data-mode') });
        tabs[next].focus();
      });
    });
    trigger.addEventListener('click', run);
    approve.addEventListener('click', () => {
      const at = stamp(new Date());
      apply({ type: 'approve', text: draftValue(), at: at });
      if (state.phase === 'approved') say('Approved at ' + at + '. Nothing left this page.');
      else if (state.notice) say(state.notice);
    });
    edit.addEventListener('click', () => {
      if (state.phase !== 'waiting') return;
      apply({ type: 'edit' });
      say('Editing the draft. Nothing has been sent.');
    });
    skip.addEventListener('click', () => {
      clearTimers();
      apply({ type: 'skip' });
      say('Skipped. Nothing was sent.');
    });
    reset.addEventListener('click', () => {
      clearTimers();
      apply({ type: 'reset' });
      say('Reset. Try another.');
    });
    kill.addEventListener('click', () => {
      clearTimers();
      if (state.automation) {
        apply({ type: 'pause' });
        say(PAUSE_COPY);
      } else {
        apply({ type: 'resume' });
        say(RESUME_COPY);
      }
    });
    render();
  }

  return { PAUSE_COPY: PAUSE_COPY, RESUME_COPY: RESUME_COPY, SCENES: SCENES, fresh: fresh, reducer: reducer, mount: mount };
});
