<template>
  <main class="page">
    <header class="header">
      <h1>Sixty Upgrades → Atlas</h1>
      <p class="subtitle">
        Turn a <a href="https://sixtyupgrades.com/" target="_blank" rel="noopener">sixtyupgrades.com</a>
        set export into an item list for the Atlas addon.
      </p>
    </header>

    <div class="panels">
      <section class="panel">
        <div class="panel-head">
          <h2><span class="step">1</span>Paste your export</h2>
          <button class="btn btn-ghost" :disabled="!input.trim()" @click="formatInput">
            Format
          </button>
        </div>
        <div class="editor-frame" :class="{ invalid: !!error }">
          <CodeEditor
            ref="inputEditor"
            v-model="input"
            language="json"
            placeholder="Paste your Sixty Upgrades JSON export here"
          />
        </div>
        <div class="panel-foot">
          <p v-if="error" class="status status-error">{{ error }}</p>
          <p v-else-if="itemCount !== null" class="status status-ok">
            {{ itemCount }} item{{ itemCount === 1 ? "" : "s" }} converted
          </p>
          <p v-else class="status">Converts and formats as you paste.</p>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h2><span class="step">2</span>Copy the Atlas list</h2>
          <button
            class="btn btn-primary"
            :class="{ copied: hasCopied }"
            :disabled="!output"
            @click="copyToClipboard"
          >
            {{ hasCopied ? "Copied!" : "Copy" }}
          </button>
        </div>
        <div class="editor-frame">
          <CodeEditor
            :model-value="output"
            read-only
            word-wrap
            placeholder="The Atlas item list appears here"
          />
        </div>
        <div class="panel-foot">
          <p class="status">
            In Atlas, choose <strong>Import Item List</strong> and paste it in.
          </p>
        </div>
      </section>
    </div>
  </main>
</template>

<script>
import { computed, ref, watch } from "vue";
import CodeEditor from "./components/CodeEditor.vue";

const convert = (text) => {
  if (!text.trim()) {
    return { output: "", error: "", count: null };
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    return { output: "", error: "This isn't valid JSON yet.", count: null };
  }
  if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.items)) {
    return {
      output: "",
      error: 'No "items" list found. Is this a Sixty Upgrades export?',
      count: null,
    };
  }
  const ids = parsed.items
    .map((item) => item && item.id)
    .filter((id) => id !== undefined && id !== null);
  return {
    output: ids.map((id) => `i:${id}`).join(","),
    error: "",
    count: ids.length,
  };
};

export default {
  name: "App",
  components: { CodeEditor },
  setup() {
    const input = ref("");
    const inputEditor = ref(null);
    const hasCopied = ref(false);

    const result = computed(() => convert(input.value));
    const output = computed(() => result.value.output);
    const error = computed(() => result.value.error);
    const itemCount = computed(() => result.value.count);

    watch(output, () => {
      hasCopied.value = false;
    });

    const formatInput = () => inputEditor.value?.format();

    const copyToClipboard = async () => {
      if (!output.value) return;
      await navigator.clipboard.writeText(output.value);
      hasCopied.value = true;
    };

    return {
      input,
      inputEditor,
      output,
      error,
      itemCount,
      hasCopied,
      formatInput,
      copyToClipboard,
    };
  },
};
</script>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  min-height: 100vh;
  background: #15171c;
  color: #e6e8eb;
  font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}

a {
  color: #6aa9ff;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

.page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;
}

.header h1 {
  margin: 0 0 6px;
  font-size: 26px;
  font-weight: 600;
}

.subtitle {
  margin: 0 0 28px;
  color: #9aa1ab;
  font-size: 15px;
}

.panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

@media (max-width: 860px) {
  .panels {
    grid-template-columns: 1fr;
  }
}

.panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  min-height: 34px;
}

.panel-head h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.step {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #2a2f38;
  color: #b8c0cc;
  font-size: 12px;
}

.editor-frame {
  height: 420px;
  border: 1px solid #2c313a;
  border-radius: 8px;
  overflow: hidden;
  background: #1e1e1e;
  transition: border-color 0.15s ease;
}

.editor-frame:focus-within {
  border-color: #4a8fe7;
}

.editor-frame.invalid {
  border-color: #c2524f;
}

.panel-foot {
  min-height: 24px;
  margin-top: 8px;
}

.status {
  margin: 0;
  font-size: 13px;
  color: #8b929c;
}

.status strong {
  color: #c9ced6;
  font-weight: 600;
}

.status-error {
  color: #f0817d;
}

.status-ok {
  color: #5fcf94;
}

.btn {
  height: 32px;
  padding: 0 16px;
  border-radius: 6px;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-primary {
  background: #3b7ddd;
  color: #fff;
  min-width: 84px;
}

.btn-primary:not(:disabled):hover {
  background: #4a8fe7;
}

.btn-primary.copied {
  background: #2f9e64;
}

.btn-ghost {
  background: transparent;
  color: #b8c0cc;
  border-color: #353b45;
}

.btn-ghost:not(:disabled):hover {
  background: #232830;
}
</style>
