import { revisionTopics, progressSummary } from './model.js';

// Keep the same row elements across schedule refreshes so focus and note drafts survive.
export function createProgress({ icon, esc, notify, entries, state, save, openRevision, loading }) {
  const root = document.querySelector('#progressPage');
  const find = (selector) => root.querySelector(selector);
  const filters = [...root.querySelectorAll('[data-view]')];
  let filter = 'all',
    queue = Promise.resolve(),
    generation = 0;
  const pending = new Map();
  const current = (topic) =>
    entries().find((p) => p.id === topic) || { id: topic, done: false, weakness: '' };

  const rows = revisionTopics.map((topic, i) => {
    const article = document.createElement('article');
    article.className = 'progressRow';
    article.innerHTML = `<div class="topicLine">
      <label class="topicCheck">
        <input type="checkbox" aria-label="${esc(topic)}"/>
        <span class="checkVisual">${icon('check')}</span>
        <span class="topicNumber">${String(i + 1).padStart(2, '0')}</span>
        <span class="topicName">${esc(topic)}</span>
      </label>
      <button type="button" class="weakness" aria-expanded="false" aria-controls="weak-${i}">
        ${icon('edit')}<span></span>
      </button>
      <button type="button" class="iconbtn openRevision" aria-label="Open ${esc(topic)} in Revision" title="Open ${esc(topic)} in Revision">${icon('notebook')}</button>
    </div>
    <form class="weakEditor" id="weak-${i}" hidden>
      <label for="note-${i}">What do you need to work on?</label>
      <textarea rows="3" id="note-${i}" maxlength="1500" placeholder="Jot down a tricky concept, a common mistake or what to practise next."></textarea>
      <div class="weakActions"><small></small>
        <button type="button" class="btn cancelNote">Cancel</button>
        <button type="submit" class="btn primary">Save note</button>
      </div>
    </form>`;
    find('#progressRows').appendChild(article);
    const check = article.querySelector('input');
    const edit = article.querySelector('.weakness');
    const form = article.querySelector('form');
    const note = form.querySelector('textarea');
    const counter = form.querySelector('small');
    const submit = form.querySelector('[type=submit]');
    const cancel = form.querySelector('.cancelNote');
    let original = '';
    function close() {
      form.hidden = true;
      edit.setAttribute('aria-expanded', 'false');
      original = '';
      note.value = '';
    }
    function count() {
      counter.textContent = note.value.length + ' / 1,500';
    }
    function open() {
      original = current(topic).weakness;
      note.value = original;
      count();
      form.hidden = false;
      edit.setAttribute('aria-expanded', 'true');
      note.focus();
    }
    edit.onclick = () => {
      if (form.hidden) open();
      else note.focus();
    };
    note.oninput = count;
    cancel.onclick = () => {
      close();
      render();
      edit.focus();
    };
    note.onkeydown = (e) => {
      if (e.key === 'Escape') cancel.click();
    };
    check.onchange = () => update(topic, { done: check.checked });
    article.querySelector('.openRevision').onclick = () => openRevision(topic);
    form.onsubmit = async (e) => {
      e.preventDefault();
      const weakness = note.value.trim();
      if (current(topic).weakness !== original) {
        counter.textContent =
          'Updated elsewhere. Cancel to load the latest note, or save again to replace it.';
        original = current(topic).weakness;
        return;
      }
      if (weakness === original || (await update(topic, { weakness }))) {
        close();
        render();
        edit.focus();
        notify(weakness ? 'Weakness note saved' : 'Note cleared');
      }
    };
    return {
      topic,
      close,
      draw(item, visible, busy) {
        article.hidden = !visible;
        article.classList.toggle('complete', item.done);
        check.checked = item.done;
        check.disabled = busy;
        edit.disabled = busy;
        submit.disabled = cancel.disabled = note.readOnly = busy;
        const text = item.weakness || 'Add note';
        edit.querySelector('span').textContent = text;
        edit.classList.toggle('hasNote', Boolean(item.weakness));
        edit.setAttribute(
          'aria-label',
          (item.weakness ? 'Edit' : 'Add') + ' weakness note for ' + topic,
        );
        edit.title = item.weakness || 'Add a weakness note';
      },
    };
  });

  function update(topic, change) {
    if (pending.has(topic)) return Promise.resolve(false);
    const item = { ...current(topic), ...change };
    const ticket = generation;
    pending.set(topic, item);
    render();
    // Serialize writes, but reflect rapid ticks on different topics immediately.
    queue = queue.then(async () => {
      if (ticket !== generation) return false;
      try {
        return await save(item);
      } finally {
        if (ticket === generation) {
          pending.delete(topic);
          render();
        }
      }
    });
    return queue;
  }
  function render() {
    const items = revisionTopics.map((topic) => pending.get(topic) || current(topic));
    const stats = progressSummary(items);
    find('#progressPercent').textContent = stats.percent + '%';
    find('#progressFill').style.width = stats.percent + '%';
    find('.progressTrack').setAttribute('aria-valuenow', stats.percent);
    const caption = stats.done + ' of ' + stats.total + ' topics completed';
    find('.progressTrack').setAttribute('aria-valuetext', caption);
    find('#progressText').textContent = caption;
    find('#progressRemaining').textContent = stats.remaining
      ? stats.remaining + ' remaining'
      : 'All topics complete';
    find('#progressSaveStatus').textContent = pending.size ? 'Saving…' : state();
    for (const button of filters) {
      const key = button.dataset.view;
      button.setAttribute('aria-pressed', filter === key);
      button.querySelector('span').textContent = key === 'all' ? stats.total : stats[key];
    }
    let shown = 0;
    rows.forEach((row, i) => {
      const item = items[i];
      const visible =
        filter === 'all' ||
        (filter === 'noted' ? !!item.weakness : filter === 'done' ? item.done : !item.done);
      if (visible) shown++;
      row.draw(item, visible, loading() || pending.has(row.topic));
    });
    const empty = find('#emptyProgress');
    empty.hidden = shown > 0;
    if (!shown)
      empty.textContent =
        filter === 'noted'
          ? 'Add a weakness note to see that topic here.'
          : filter === 'remaining'
            ? 'All 20 topics are complete.'
            : 'Tick a topic to see it here.';
  }
  for (const button of filters)
    button.onclick = () => {
      filter = button.dataset.view;
      render();
    };
  return {
    render,
    reset() {
      generation++;
      pending.clear();
      filter = 'all';
      rows.forEach((row) => row.close());
      render();
    },
  };
}
