<template>
  <div class="code-editor">
    <div ref="container" class="code-editor-host"></div>
    <div
      v-if="placeholder && !modelValue"
      class="code-editor-placeholder"
      :style="{ left: placeholderLeft + 'px' }"
    >
      {{ placeholder }}
    </div>
  </div>
</template>

<script>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import * as monaco from "monaco-editor/editor/editor.api";

export default {
  name: "CodeEditor",
  props: {
    modelValue: { type: String, default: "" },
    language: { type: String, default: "plaintext" },
    readOnly: { type: Boolean, default: false },
    wordWrap: { type: Boolean, default: false },
    placeholder: { type: String, default: "" },
  },
  emits: ["update:modelValue"],
  setup(props, { emit, expose }) {
    const container = ref(null);
    const placeholderLeft = ref(0);
    let editor = null;

    onMounted(() => {
      editor = monaco.editor.create(container.value, {
        value: props.modelValue,
        language: props.language,
        readOnly: props.readOnly,
        wordWrap: props.wordWrap ? "on" : "off",
        lineNumbers: props.readOnly ? "off" : "on",
        folding: !props.readOnly,
        formatOnPaste: !props.readOnly,
        theme: "vs-dark",
        automaticLayout: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        fontSize: 13,
        fontFamily: "'Cascadia Code', Consolas, 'Courier New', monospace",
        tabSize: 2,
        padding: { top: 12, bottom: 12 },
        renderLineHighlight: props.readOnly ? "none" : "line",
        domReadOnly: props.readOnly,
      });

      const syncPlaceholder = () => {
        placeholderLeft.value = editor.getLayoutInfo().contentLeft;
      };
      syncPlaceholder();
      editor.onDidLayoutChange(syncPlaceholder);

      editor.onDidChangeModelContent(() => {
        emit("update:modelValue", editor.getValue());
      });
    });

    watch(
      () => props.modelValue,
      (value) => {
        if (editor && value !== editor.getValue()) {
          editor.setValue(value);
        }
      }
    );

    onBeforeUnmount(() => {
      if (editor) {
        editor.getModel()?.dispose();
        editor.dispose();
      }
    });

    expose({
      format: () => editor?.getAction("editor.action.formatDocument")?.run(),
    });

    return { container, placeholderLeft };
  },
};
</script>

<style>
.code-editor {
  position: relative;
  width: 100%;
  height: 100%;
}

.code-editor-host {
  width: 100%;
  height: 100%;
}

.code-editor-placeholder {
  position: absolute;
  top: 12px;
  right: 16px;
  color: #6b727c;
  font-family: "Cascadia Code", Consolas, "Courier New", monospace;
  font-size: 13px;
  line-height: 19px;
  pointer-events: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
