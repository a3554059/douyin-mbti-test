// 云存档管理：遵循 dy.loadArchive / dy.saveArchive 规范（先读档成功再写档，写入间隔 >= 3秒）
export function createCloudProgress(getSnapshot, mergeRestore) {
  let loaded = false;
  let loading = false;
  let dirty = false;
  let saving = false;
  let lastSaveAt = 0;
  let saveTimer = null;

  function scheduleSave() {
    if (!loaded || saving || !dirty) return;
    const wait = Math.max(0, 3200 - (Date.now() - lastSaveAt));
    if (saveTimer !== null) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      void flush();
    }, wait);
  }

  async function flush() {
    if (!loaded || saving || !dirty) return;
    if (typeof dy === 'undefined' || typeof dy.saveArchive !== 'function') return;
    saving = true;
    dirty = false;
    try {
      const payload = JSON.stringify(getSnapshot());
      const res = await dy.saveArchive(payload);
      lastSaveAt = Date.now();
      if (!res || !res.ok) {
        dirty = true;
        console.warn('[cloud-progress] saveArchive failed:', res?.code, res?.logid);
      }
    } catch (err) {
      dirty = true;
      console.warn('[cloud-progress] saveArchive error:', err);
    } finally {
      saving = false;
      if (dirty) scheduleSave();
    }
  }

  async function start() {
    if (loaded || loading) return;
    if (typeof dy === 'undefined' || typeof dy.loadArchive !== 'function') return;
    loading = true;
    try {
      const res = await dy.loadArchive();
      if (res && res.ok) {
        if (res.exist && res.data) {
          try {
            const parsed = JSON.parse(res.data);
            mergeRestore(parsed);
          } catch (parseErr) {
            console.warn('[cloud-progress] corrupt archive ignored:', parseErr);
            return;
          }
        }
        loaded = true;
        if (dirty) scheduleSave();
      }
    } catch (err) {
      console.warn('[cloud-progress] loadArchive error:', err);
    } finally {
      loading = false;
    }
  }

  function changed() {
    dirty = true;
    scheduleSave();
  }

  function resetSession() {
    loaded = false;
    loading = false;
    dirty = false;
    saving = false;
    if (saveTimer !== null) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
  }

  return {
    start,
    changed,
    resetSession,
    get isLoaded() {
      return loaded;
    },
  };
}
