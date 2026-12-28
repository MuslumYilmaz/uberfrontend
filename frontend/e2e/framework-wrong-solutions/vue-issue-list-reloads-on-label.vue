<!-- Wrong: the page loads the issues twice on start and again on every label. The second answer comes 40 ms after the
     first, so it ends the loading of a click made between the two. A check with a single click let this pass. -->
<template>
  <main class="page">
    <section class="card">
      <header class="page-header">
        <h1 class="title">Issues</h1>
        <p v-if="!loading && !error" class="issue-count">{{ countLabel }}</p>
      </header>

      <div class="toolbar" role="group" aria-labelledby="label-filter-title">
        <span id="label-filter-title" class="toolbar-title">Filter by label</span>
        <button
          v-for="label in LABELS"
          :key="label"
          type="button"
          class="label-filter"
          :aria-pressed="label === selectedLabel ? 'true' : 'false'"
          @click="selectLabel(label)"
        >
          {{ label }}
        </button>
      </div>

      <p v-if="loading" class="issues-state">Loading issues…</p>
      <p v-else-if="error" class="issues-state issues-error" role="alert">
        {{ error }}
        <button type="button" class="retry" @click="loadIssues">Try again</button>
      </p>
      <p v-else-if="!visibleIssues.length" class="issues-state">No open issues have this label.</p>
      <ul v-else class="issues">
        <li v-for="issue in visibleIssues" :key="issue.id" class="issue">
          <span class="issue-title">{{ issue.title }}</span>
          <span class="issue-meta">#{{ issue.id }} · opened by {{ issue.author }}</span>
          <span class="issue-labels">
            <span v-for="label in issue.labels" :key="label" class="issue-label">{{ label }}</span>
          </span>
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';

// Stand-in for GET /api/issues, kept in this file so the preview can run it.
const ISSUES = [
  { id: 101, title: 'Dark mode resets after sign-in', state: 'opened', labels: ['bug'], author: 'amara' },
  { id: 102, title: 'Export the board as CSV', state: 'opened', labels: ['feature'], author: 'jun' },
  { id: 103, title: 'Search ignores accented letters', state: 'opened', labels: ['bug'], author: 'lena' },
  { id: 104, title: 'Document the webhook retry policy', state: 'opened', labels: ['docs'], author: 'omar' },
  { id: 105, title: 'Keyboard shortcut to assign yourself', state: 'opened', labels: ['feature'], author: 'priya' },
  { id: 106, title: 'Crash when a label name has an emoji', state: 'closed', labels: ['bug'], author: 'tomas' },
  { id: 107, title: 'Typo on the rate limit page', state: 'closed', labels: ['docs'], author: 'mei' },
];

function fetchIssues() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(ISSUES.map((issue) => ({ ...issue, labels: [...issue.labels] }))), 600);
  });
}

const LABELS = ['All', 'bug', 'feature', 'docs'];

const issues = ref([]);
const loading = ref(false);
const error = ref('');
const selectedLabel = ref('All');

// A label narrows what is already here.
const visibleIssues = computed(() =>
  issues.value.filter(
    (issue) => issue.state === 'opened' && (selectedLabel.value === 'All' || issue.labels.includes(selectedLabel.value)),
  ),
);

const countLabel = computed(() => {
  const count = visibleIssues.value.length;
  return `${count} open ${count === 1 ? 'issue' : 'issues'}`;
});

async function loadIssues() {
  loading.value = true;
  error.value = '';
  try {
    issues.value = await fetchIssues();
  } catch {
    error.value = 'The issues did not load.';
  } finally {
    loading.value = false;
  }
}

function selectLabel(label) {
  selectedLabel.value = label;
}

watch(selectedLabel, loadIssues, { immediate: true });
onMounted(() => setTimeout(loadIssues, 40));
</script>
