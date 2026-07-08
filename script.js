(() => {
  const STORAGE_KEY = 'streaks:habits';
  const DAYS_TO_SHOW = 30;
  const COLORS = ['#E91E7B', '#C0157A', '#F0429A', '#FF63A8', '#4C8F5C', '#F4B740'];

  const habitInput = document.getElementById('habitInput');
  const addForm = document.getElementById('addForm');
  const habitList = document.getElementById('habitList');
  const emptyState = document.getElementById('emptyState');
  const colorPickerEl = document.getElementById('colorPicker');
  const template = document.getElementById('habitTemplate');

  let selectedColor = COLORS[0];
  let habits = load();

  // ---------- Storage ----------
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(habits)); } catch {}
  }

  // ---------- Date helpers ----------
  function toKey(date) {
    return date.toISOString().slice(0, 10); // YYYY-MM-DD (UTC-based, consistent)
  }
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function keyFromOffset(offsetDays) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function formatLabel(offsetDays) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  // ---------- Streak math ----------
  function currentStreak(completions) {
    let streak = 0;
    let offset = 0;
    // if today isn't done yet, streak is still "alive" starting from yesterday
    if (!completions[todayKey()]) offset = -1;
    while (completions[keyFromOffset(offset)]) {
      streak++;
      offset--;
    }
    return streak;
  }

  function bestStreak(completions) {
    const dates = Object.keys(completions).filter(k => completions[k]).sort();
    if (dates.length === 0) return 0;
    let best = 1, run = 1;
    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(dates[i - 1]);
      const cur = new Date(dates[i]);
      const diff = Math.round((cur - prev) / 86400000);
      if (diff === 1) { run++; } else { run = 1; }
      best = Math.max(best, run);
    }
    return best;
  }

  // ---------- Color picker ----------
  COLORS.forEach((c, i) => {
    const s = document.createElement('button');
    s.type = 'button';
    s.className = 'color-swatch' + (i === 0 ? ' active' : '');
    s.style.background = c;
    s.onclick = () => {
      selectedColor = c;
      document.querySelectorAll('.color-swatch').forEach(el => el.classList.remove('active'));
      s.classList.add('active');
    };
    colorPickerEl.appendChild(s);
  });

  // ---------- Add habit ----------
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = habitInput.value.trim();
    if (!name) return;
    habits.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      color: selectedColor,
      createdAt: todayKey(),
      completions: {},
    });
    habitInput.value = '';
    save();
    render();
  });

  // ---------- Render ----------
  function render() {
    habitList.innerHTML = '';
    emptyState.classList.toggle('show', habits.length === 0);

    habits.forEach(habit => {
      const node = template.content.cloneNode(true);
      const card = node.querySelector('.habit-card');
      card.dataset.id = habit.id;

      node.querySelector('.habit-dot').style.background = habit.color;
      node.querySelector('.habit-name').textContent = habit.name;

      const streak = currentStreak(habit.completions);
      const best = bestStreak(habit.completions);
      node.querySelector('.streak-count').textContent = streak;
      node.querySelector('.streak-label').textContent = streak === 1 ? 'day streak' : 'day streak';
      node.querySelector('.best-streak').textContent = `Best streak: ${best} ${best === 1 ? 'day' : 'days'} · ${Object.values(habit.completions).filter(Boolean).length} total check-ins`;

      node.querySelector('.delete-btn').addEventListener('click', () => {
        if (!confirm(`Delete "${habit.name}"? This can't be undone.`)) return;
        habits = habits.filter(h => h.id !== habit.id);
        save();
        render();
      });

      const calEl = node.querySelector('.calendar');
      calEl.style.setProperty('--habit-color', habit.color);
      for (let offset = -(DAYS_TO_SHOW - 1); offset <= 0; offset++) {
        const key = keyFromOffset(offset);
        const cell = document.createElement('div');
        cell.className = 'day-cell';
        if (offset === 0) cell.classList.add('today');
        if (habit.completions[key]) {
          cell.classList.add('done');
          cell.style.setProperty('--habit-color', habit.color);
        }
        const tooltip = document.createElement('span');
        tooltip.className = 'tooltip';
        tooltip.textContent = formatLabel(offset) + (offset === 0 ? ' (today)' : '');
        cell.appendChild(tooltip);

        cell.addEventListener('click', () => {
          habit.completions[key] = !habit.completions[key];
          if (!habit.completions[key]) delete habit.completions[key];
          save();
          render();
        });
        calEl.appendChild(cell);
      }

      habitList.appendChild(node);
    });

    renderSummary();
  }

  function renderSummary() {
    const todayK = todayKey();
    document.getElementById('statHabits').textContent = habits.length;
    document.getElementById('statToday').textContent = habits.filter(h => h.completions[todayK]).length;
    const best = habits.reduce((max, h) => Math.max(max, bestStreak(h.completions)), 0);
    document.getElementById('statBest').textContent = best;
  }

  render();
})();
