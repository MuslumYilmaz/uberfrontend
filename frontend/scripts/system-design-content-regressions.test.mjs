#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { repoRoot } from './content-paths.mjs';

const root = path.join(repoRoot, 'cdn', 'questions', 'system-design');
const sectionFiles = ['meta', 'requirements', 'architecture', 'data', 'interfaces', 'optimizations'];
const index = JSON.parse(fs.readFileSync(path.join(root, 'index.json'), 'utf8'));
const practiceRegistry = JSON.parse(fs.readFileSync(path.join(repoRoot, 'cdn', 'practice', 'registry.json'), 'utf8'));

function read(id, section) {
  return JSON.parse(fs.readFileSync(path.join(root, id, `${section}.json`), 'utf8'));
}

function bundleText(id) {
  return sectionFiles.map((section) => JSON.stringify(read(id, section))).join('\n');
}

function wordCount(value) {
  const normalized = String(value || '')
    .replace(/[^\p{L}\p{N}\s'-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized ? normalized.split(/\s+/).length : 0;
}

function visibleBlockText(block) {
  const values = [];
  const add = (value) => typeof value === 'string' && values.push(value);
  if (block.type === 'text' || block.type === 'heading') add(block.text);
  if (block.type === 'code') add(block.code);
  if (block.type === 'image') {
    add(block.alt);
    add(block.caption);
    add(block.fallbackText);
  }
  if (block.type === 'checklist') {
    add(block.title);
    (block.items || []).forEach(add);
  }
  if (block.type === 'callout') {
    add(block.title);
    add(block.text);
  }
  if (block.type === 'links') {
    add(block.title);
    (block.items || []).forEach((item) => {
      add(item.label);
      add(item.description);
    });
  }
  if (block.type === 'table') {
    add(block.title);
    (block.columns || []).forEach(add);
    (block.rows || []).flat().forEach(add);
  }
  if (block.type === 'stats') {
    (block.items || []).forEach((item) => {
      add(item.label);
      add(item.value);
      add(item.helperText);
    });
  }
  if (block.type === 'steps') {
    add(block.title);
    (block.steps || []).forEach((step) => {
      add(step.title);
      add(step.text);
    });
  }
  if (block.type === 'columns') {
    (block.columns || []).flatMap((column) => column.blocks || []).forEach((child) => {
      values.push(...visibleBlockText(child));
    });
  }
  return values;
}

const pilotExpectations = {
  'notification-toast-system': { targetLevel: 'junior', timeboxMinutes: 10, guidedMock: true },
  'ai-chat-textarea-design': { targetLevel: 'mid', timeboxMinutes: 15, guidedMock: true },
  'ai-ux-considerations': { targetLevel: 'mid', timeboxMinutes: 15, guidedMock: false },
  'resilient-checkout-payment-flow': { targetLevel: 'mid', timeboxMinutes: 15, guidedMock: true },
  'car-rental-booking-frontend': { targetLevel: 'mid', timeboxMinutes: 15, guidedMock: false },
  'messaging-inbox-frontend': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'hotel-search-page-frontend': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'credit-card-application-page': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'ai-voice-shopping-assistant': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'object-triage-console': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'shared-calendar-frontend': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'web-file-browser': { targetLevel: 'mid', timeboxMinutes: 15, guidedMock: false },
  'config-driven-widget-builder': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'authenticated-app-component-architecture': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'monitors-and-alerts-console': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'schema-driven-admin-forms': { targetLevel: 'mid', timeboxMinutes: 15, guidedMock: false },
  'pet-adoption-app-front-to-back': { targetLevel: 'mid', timeboxMinutes: 15, guidedMock: false },
  'electric-meter-usage-portal': { targetLevel: 'mid', timeboxMinutes: 15, guidedMock: false },
  'shopping-cart-page-and-widget': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'admin-user-management-console': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'help-center-publishing': { targetLevel: 'mid', timeboxMinutes: 15, guidedMock: false },
  'search-and-filters-large-table': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'online-spreadsheet': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
};

for (const [id, expected] of Object.entries(pilotExpectations)) {
  const entry = index.find((item) => item.id === id);
  const meta = read(id, 'meta');
  assert.equal(entry.contentSchemaVersion, 2, `${id}: index must opt into V2`);
  assert.equal(meta.contentSchemaVersion, 2, `${id}: meta must opt into V2`);
  assert.deepEqual(entry.practice, meta.practice, `${id}: V2 practice metadata must have exact parity`);
  assert.equal(meta.practice.targetLevel, expected.targetLevel);
  assert.equal(meta.practice.timeboxMinutes, expected.timeboxMinutes);
  assert.equal(meta.practice.guidedMock, expected.guidedMock);
  assert.ok(wordCount(meta.practice.candidatePrompt) >= 60 && wordCount(meta.practice.candidatePrompt) <= 110);
  String(meta.practice.candidatePrompt).split(/(?<=[.!?])\s+/).forEach((sentence) => {
    assert.ok(wordCount(sentence) <= 30, `${id}: candidate prompt sentences must not exceed 30 words`);
  });
  assert.ok(meta.practice.constraints.length >= 2 && meta.practice.constraints.length <= 4);
  assert.equal(meta.practice.expectedDecisions.length, 3);
  assert.ok(meta.practice.prerequisites.length >= 2 && meta.practice.prerequisites.length <= 4);
  assert.ok(meta.practice.coreSkills.length >= 2 && meta.practice.coreSkills.length <= 4);
  assert.deepEqual(Object.keys(meta.practice.evaluationSpine).sort(), [
    'expertStretch',
    'mustCover',
    'redFlag',
    'strongSignals',
  ]);
  assert.equal(meta.practice.evaluationSpine.mustCover.length, 2);
  assert.equal(meta.practice.evaluationSpine.strongSignals.length, 2);
  assert.ok(meta.practice.evaluationSpine.expertStretch);
  assert.ok(meta.practice.evaluationSpine.redFlag);
  const firstScreenWords = wordCount([
    meta.practice.candidatePrompt,
    ...meta.practice.constraints,
    ...meta.practice.prerequisites,
    ...meta.practice.evaluationSpine.mustCover,
    ...meta.practice.evaluationSpine.strongSignals,
    meta.practice.evaluationSpine.expertStretch,
    meta.practice.evaluationSpine.redFlag,
  ].join(' '));
  assert.ok(firstScreenWords <= 160, `${id}: first-screen metadata must fit 160 words`);

  const sectionBundles = ['requirements', 'architecture', 'data', 'interfaces', 'optimizations']
    .map((section) => read(id, section));
  const visibleWords = sectionBundles.flatMap((section) => section.blocks.flatMap(visibleBlockText));
  assert.ok(
    wordCount(visibleWords.join(' ')) >= 1500 && wordCount(visibleWords.join(' ')) <= 2100,
    `${id}: V2 answer must remain within the visible word budget`,
  );
  const firstAnswer = sectionBundles[0].blocks[0];
  assert.equal(firstAnswer.type, 'steps', `${id}: first Requirements block must use steps`);
  assert.equal(firstAnswer.editorialRole, 'timeboxed-answer');
  assert.equal(firstAnswer.steps.length, 5);
  assert.ok(wordCount(visibleBlockText(firstAnswer).join(' ')) >= 250);
  assert.ok(wordCount(visibleBlockText(firstAnswer).join(' ')) <= 400);
  assert.equal(
    sectionBundles.flatMap((section) => section.blocks).filter((block) => block.editorialRole === 'answer-checkpoint').length,
    0,
    `${id}: V2 rubric must live only in evaluationSpine`,
  );

  const images = ['requirements', 'architecture', 'data', 'interfaces', 'optimizations']
    .flatMap((section) => read(id, section).blocks)
    .filter((block) => block.type === 'image');
  assert.equal(images.length, 2, `${id}: V2 pilots require two diagrams`);
  images.forEach((block) => {
    assert.ok(block.alt && block.caption && block.fallbackText && block.width > 0 && block.height > 0);
    const assetPath = path.join(repoRoot, 'cdn', block.src);
    assert.ok(fs.existsSync(assetPath), `${id}: missing ${block.src}`);
    const svg = fs.readFileSync(assetPath, 'utf8');
    assert.doesNotMatch(svg, /<\s*(?:script|foreignObject|animate|animateMotion|animateTransform|set|image)\b/i);
    assert.doesNotMatch(svg, /\son[a-z]+\s*=|\b(?:href|xlink:href)\s*=\s*["'](?!#)/i);
  });

  const registryEntry = practiceRegistry.find((item) => item.tech === 'system-design' && item.id === id);
  assert.equal(registryEntry?.estimatedMinutes, expected.timeboxMinutes, `${id}: practice registry must use V2 timebox`);
}

const topicRubricIds = [
  'ai-image-generation-mvp',
  'component-design-system-architecture',
  'cross-device-preferences-sync',
  'dashboard-widgets-draggable-resizable',
  'endless-short-video-feed',
  'flashcard-language-trainer',
  'image-upload-preview',
  'live-chart-high-frequency-updates',
  'live-comments-global-stream',
  'model-training-progress-dashboard',
  'multi-step-form-autosave',
  'news-feed-timeline',
  'realtime-search-debounce-cache',
  'scalable-notifications-feed',
];
const rubricSignatures = new Set();
for (const id of topicRubricIds) {
  const checkpoint = read(id, 'optimizations').blocks.find((block) => block.editorialRole === 'answer-checkpoint');
  assert.equal(checkpoint?.type, 'checklist', `${id}: generic checkpoint must become a rubric`);
  assert.equal(checkpoint.items.length, 6, `${id}: rubric must contain six signals`);
  assert.equal(checkpoint.items.filter((item) => /^Must\s+[—-]\s+/.test(item)).length, 2);
  assert.equal(checkpoint.items.filter((item) => /^Strong signal\s+[—-]\s+/.test(item)).length, 2);
  assert.equal(checkpoint.items.filter((item) => /^Expert stretch\s+[—-]\s+/.test(item)).length, 1);
  assert.equal(checkpoint.items.filter((item) => /^Red flag\s+[—-]\s+/.test(item)).length, 1);
  const signature = checkpoint.items.join('\n');
  assert.ok(!rubricSignatures.has(signature), `${id}: rubric must be topic-specific`);
  rubricSignatures.add(signature);
}

for (const item of index) {
  const content = bundleText(item.id);
  assert.doesNotMatch(
    content,
    /\bRADIO\b.{0,180}\b(?:Reflect|Assumptions|Diagram|Decide|Implement|Outcome|Operations)\b/i,
    `${item.id}: RADIO must use Requirements, Architecture, Data, Interface, Optimizations`,
  );
  assert.doesNotMatch(
    content,
    /(?:^|\\n)(?:EVENT|DATA|ID|RETRY):/,
    `${item.id}: SSE field names are case-sensitive and must be lowercase`,
  );
  assert.doesNotMatch(
    content,
    /\b(?:The answer (?:think|care|have|need|show|describe)|At a high level, Use|Start by (?:ship|batch)|JSON\.stringifys)\b/i,
    `${item.id}: mechanical editorial prose must not ship`,
  );
  assert.doesNotMatch(
    content,
    /\bThe backend remains an abstract service contract and is out of scope\b/i,
    `${item.id}: repeated backend-boundary boilerplate must be rewritten contextually`,
  );
  assert.doesNotMatch(
    content,
    /\b(?:drop|discard)(?:s|ed|ing)?\s+(?:low-priority\s+)?(?:events?|notifications?|comments?)\b/i,
    `${item.id}: authoritative domain records must not be silently dropped`,
  );
}

const agentInspector = bundleText('ai-agent-run-inspector');
assert.match(agentInspector, /run\.snapshot/);
assert.match(agentInspector, /run\.stopped/);
assert.match(agentInspector, /waiting_approval/);
assert.match(agentInspector, /server version wins/i);

const offlineEmailMeta = read('offline-email-client', 'meta');
const offlineEmail = bundleText('offline-email-client');
const offlineEmailDataCode = read('offline-email-client', 'data').blocks
  .filter((block) => block.type === 'code')
  .map((block) => block.code)
  .join('\n');
const offlineEmailInterfaceCode = read('offline-email-client', 'interfaces').blocks
  .filter((block) => block.type === 'code')
  .map((block) => block.code)
  .join('\n');
const offlineEmailContractCode = `${offlineEmailDataCode}\n${offlineEmailInterfaceCode}`;
assert.equal(offlineEmailMeta.title, 'Gmail-Style Offline Email Client Frontend System Design');
assert.equal(offlineEmailMeta.seo.title, 'Gmail Frontend System Design: Offline Email Client');
assert.equal('companies' in offlineEmailMeta, false);
assert.deepEqual(offlineEmailMeta.editorial.companyEvidence, []);
assert.match(offlineEmail, /not (?:a )?confirmed.{0,80}Google interview question/i);
assert.match(offlineEmail, /syncCursor/);
assert.match(offlineEmail, /expired cursor|cursor expiry/i);
assert.match(offlineEmail, /full (?:sync|snapshot)[\s\S]{0,400}(?:draft|outbox)|(?:draft|outbox)[\s\S]{0,400}full (?:sync|snapshot)/i);
assert.match(offlineEmail, /clientCommandId/);
assert.match(offlineEmail, /idempotencyKey/);
assert.match(offlineEmail, /one logical send creates one Sent message|creates no duplicate Sent row|one command creates at most one message/i);
assert.match(offlineEmail, /saniti[sz]/i);
assert.match(offlineEmail, /remote images?/i);
assert.match(offlineEmail, /privacy proxy|click-to-load|click to load/i);
const draftAttachmentContract = offlineEmailDataCode
  .match(/type DraftAttachment\s*=[\s\S]*?\n\ntype DraftContent/)?.[0];
assert.ok(draftAttachmentContract, 'Offline email must define DraftAttachment');
for (const state of ['selected', 'uploading', 'processing', 'ready', 'failed', 'blocked', 'canceled']) {
  assert.match(draftAttachmentContract, new RegExp(`'${state}'`));
}
assert.match(offlineEmailDataCode, /uploadSessionId: string/);
assert.match(offlineEmailDataCode, /uploadedBytes: number/);
assert.match(offlineEmailDataCode, /assetId: string/);
assert.match(offlineEmailDataCode, /attachmentAssetIds: readonly string\[\]/);
assert.match(offlineEmailDataCode, /type MailboxProjection\s*=\s*\{[\s\S]*remoteDraftsById/);
assert.match(offlineEmailDataCode, /type LocalIntentState\s*=\s*\{[\s\S]*attachmentsById/);
assert.doesNotMatch(offlineEmailContractCode, /\btype MailboxDocument\s*=/);
assert.match(offlineEmailInterfaceCode, /reconcileRemoteDraft/);
assert.match(offlineEmail, /newer local (?:content remains intact|edits remain intact)/i);
assert.match(offlineEmail, /never assigns remote draft content over a newer local document/i);
for (const method of [
  'createAttachmentUpload',
  'uploadAttachmentBytes',
  'finalizeAttachmentUpload',
  'cancelAttachmentUpload',
  'createAttachmentDownload',
]) {
  assert.match(offlineEmailInterfaceCode, new RegExp(`\\b${method}\\b`));
}
assert.match(offlineEmail, /Background Sync is only a progressive enhancement/i);
assert.match(offlineEmail, /next eligible foreground or reconnect opportunity/i);
assert.match(offlineEmail, /never promises background delivery/i);

const infinite = bundleText('infinite-scroll-list');
assert.match(infinite, /interface PageLoader/);
assert.match(infinite, /queryKey/);
assert.match(infinite, /signal: AbortSignal/);

const endlessVideo = bundleText('endless-short-video-feed');
assert.match(endlessVideo, /MediaSelector/);
assert.match(endlessVideo, /manifest|rendition/i);
assert.doesNotMatch(endlessVideo, /RADIO means Reflect/i);

const notifications = bundleText('scalable-notifications-feed');
assert.match(notifications, /eventId/);
assert.match(notifications, /contiguousSequence/);
assert.match(notifications, /resumeCursor/);
assert.match(notifications, /ReadMarker/);
assert.match(notifications, /type: 'notification\.removed';[\s\S]{0,100}notificationId: string/);

const comments = bundleText('live-comments-global-stream');
assert.match(comments, /moderation: ModerationState/);
assert.match(comments, /moderation.{0,100}revision/);
assert.doesNotMatch(comments, /moderationRevision/);
assert.match(comments, /contiguousSequence/);
assert.match(comments, /resumeCursor/);

const dashboard = bundleText('dashboard-widgets-draggable-resizable');
assert.match(dashboard, /schemaVersion/);
assert.match(dashboard, /revision/);
assert.doesNotMatch(dashboard, /type LayoutVersion = 1 \| 2/);
const dashboardRequirements = read('dashboard-widgets-draggable-resizable', 'requirements').blocks;
const dashboardOpenings = dashboardRequirements.filter(
  (block) => block.type === 'callout' && block.title === 'Interview opening',
);
assert.equal(dashboardOpenings.length, 1, 'dashboard: present one concise opening answer');
assert.equal(dashboardRequirements[0].type, 'text', 'dashboard: retain the initial interview framing');
assert.equal(
  dashboardRequirements[1],
  dashboardOpenings[0],
  'dashboard: surface the opening answer immediately after framing, before practice links and scoping tables',
);
assert.match(dashboardOpenings[0].text, /logical grid/);
assert.match(dashboardOpenings[0].text, /collision resolution/);
assert.match(dashboardOpenings[0].text, /authoritative revision/);
assert.ok(
  dashboardRequirements.some((block) => block.type === 'code' && block.code.includes('Deterministic grid/snap/collision example')),
  'dashboard: retain the worked collision example below the opening answer',
);

const aiChat = bundleText('ai-chat-textarea-design');
assert.equal(
  read('ai-chat-textarea-design', 'meta').title,
  'Design an AI Chat Composer and Streaming Turn',
);
const aiChatDataCode = read('ai-chat-textarea-design', 'data').blocks
  .filter((block) => block.type === 'code')
  .map((block) => block.code)
  .join('\n');
const aiChatInterfaceCode = read('ai-chat-textarea-design', 'interfaces').blocks
  .filter((block) => block.type === 'code')
  .map((block) => block.code)
  .join('\n');
const composerDraftContract = aiChatDataCode.match(/interface ComposerDraft\s*\{[^}]*\}/)?.[0];
assert.ok(composerDraftContract, 'AI chat must define ComposerDraft');
assert.doesNotMatch(composerDraftContract, /\bisComposing\b/);
assert.match(aiChatDataCode, /interface ComposerInteractionState\s*\{[^}]*isComposing: boolean/);
assert.match(aiChatInterfaceCode, /interface StopCommand\s*\{[^}]*stopCommandId: string/);
assert.match(aiChatInterfaceCode, /interface OpenTurnEventsInput\s*\{[^}]*afterSequence: number/);
assert.match(aiChatInterfaceCode, /interface ChatTurnClient\s*\{[\s\S]*openEvents\([^)]*OpenTurnEventsInput[^)]*\): AsyncIterable<TurnEvent>/);
assert.match(aiChatInterfaceCode, /getTurnSnapshot\([^)]*\{[\s\S]*streamId: string[\s\S]*\}\): Promise<TurnSnapshot>/);
assert.match(aiChat, /event: message\.delta/);
assert.match(aiChat, /data: \{\\"conversationId\\":\\"c_123\\",\\"streamId\\"/);
assert.match(aiChat, /one stopCommandId per user intent and reuse it after a lost response/i);
assert.match(aiChat, /user may edit a new draft while a reply streams, but Send becomes Stop/i);
assert.match(aiChat, /retransmit the same commandId; transport retry is not new intent/i);
assert.match(aiChat, /local abort is not authoritative server Stop/i);
assert.match(aiChat, /Retry or Regenerate creates a fresh commandId and new streamId/i);
for (const identity of ['commandId', 'clientMessageId', 'messageId', 'streamId']) {
  assert.match(aiChat, new RegExp(identity), `AI chat must explain ${identity}`);
}
assert.match(aiChat, /account switch[\s\S]{0,500}logout/i);
assert.match(aiChat, /Browser storage is not a confidentiality boundary/i);
assert.match(aiChat, /Treat assistant content as untrusted/i);
assert.match(aiChat, /never pass streamed or completed assistant HTML directly to innerHTML/i);
assert.doesNotMatch(aiChat, /DraftStore owns unsent text and composition state/i);
assert.doesNotMatch(aiChat, /EVENT:|DATA:/);

const trainingDashboard = bundleText('model-training-progress-dashboard');
assert.match(trainingDashboard, /eventId/);
assert.match(trainingDashboard, /sequence/);
assert.match(trainingDashboard, /resumeCursor/);
assert.match(trainingDashboard, /type RunSnapshot = \{[\s\S]{0,500}contiguousSequence: number;[\s\S]{0,80}resumeCursor: string;/);
assert.match(trainingDashboard, /type MonitorState = \{[\s\S]{0,200}contiguousSequence: number;[\s\S]{0,80}resumeCursor: string \| null;/);
assert.doesNotMatch(trainingDashboard, /EVENT:|DATA:/);

const aiUx = bundleText('ai-ux-considerations');
assert.equal(
  read('ai-ux-considerations', 'meta').title,
  'Design an AI-Assisted Bulk Edit Review Flow',
);
const aiUxDataCode = read('ai-ux-considerations', 'data').blocks
  .filter((block) => block.type === 'code')
  .map((block) => block.code)
  .join('\n');
assert.match(aiUx, /proposal/i);
assert.match(aiUx, /review/i);
assert.match(aiUx, /per-item|per item/i);
assert.match(aiUx, /outcome/i);
for (const contract of [
  'GeneratedProposalContent',
  'ActionEligibility',
  'ProposalEnvelope',
  'ReviewState',
  'ApprovalCommand',
  'ActionOutcome',
]) {
  assert.match(aiUxDataCode, new RegExp(`interface ${contract}\\s*\\{`));
}
const generatedProposalContract = aiUxDataCode.match(/interface GeneratedProposalContent\s*\{[^}]*\}/)?.[0];
assert.ok(generatedProposalContract, 'AI proposal must define generated proposal content');
assert.doesNotMatch(generatedProposalContract, /\bcapabilities\b/);
assert.match(aiUx, /Cancel stays pending intent|Cancel is pending intent/i);
assert.match(aiUx, /rollback (?:is|uses) a separate compensating/i);

const checkout = bundleText('resilient-checkout-payment-flow');
const checkoutDataCode = read('resilient-checkout-payment-flow', 'data').blocks
  .filter((block) => block.type === 'code')
  .map((block) => block.code)
  .join('\n');
const checkoutInterfaceCode = read('resilient-checkout-payment-flow', 'interfaces').blocks
  .filter((block) => block.type === 'code')
  .map((block) => block.code)
  .join('\n');
const checkoutContractCode = `${checkoutDataCode}\n${checkoutInterfaceCode}`;
assert.match(
  checkout,
  /server returns CheckoutQuote.{0,80}quoteId.{0,40}quoteVersion/i,
);
assert.match(checkout, /CheckoutQuote.{0,100}not a client calculation/i);
assert.match(checkout, /one clientAttemptId and idempotencyKey.{0,120}(?:across|for) retransmission/i);
assert.match(checkout, /clientAttemptId.{0,120}Reuse while recovering the same Pay intent/i);
assert.match(checkout, /idempotencyKey.{0,100}Reuse with the identical attempt payload/i);
assert.match(
  checkout,
  /redirect parameters.{0,80}(?:provider )?SDK callbacks.{0,80}hints.{0,40}never (?:payment )?proof/i,
);
assert.match(
  checkout,
  /(?:bank return|return route).{0,180}(?:ask|read).{0,120}attempt (?:and order )?state/i,
);
assert.match(checkout, /hosted(?: or embedded)? (?:provider )?fields/i);
assert.match(
  checkout,
  /PAN and CVC.{0,80}outside application state.{0,60}logs.{0,80}(?:browser )?storage/i,
);
assert.match(
  checkout,
  /Validation (?:identifies|describes).{0,60}problems? in text.{0,60}links? (?:each )?(?:problem|summary item|field)/i,
);
assert.match(checkout, /preserves correctable input/i);
assert.match(checkout, /BroadcastChannel/);
assert.match(checkout, /advisory/i);
assert.match(checkout, /never copy a sender's phase into confirmed UI/i);
assert.match(checkout, /server remains the (?:correctness|concurrency) boundary/i);
for (const contract of [
  'CheckoutQuote',
  'CheckoutAttempt',
  'CheckoutPhase',
  'CheckoutGateway',
  'CrossTabCheckoutEvent',
]) {
  assert.match(
    checkoutContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Checkout must define ${contract}`,
  );
}
for (const phase of [
  'quoting',
  'ready',
  'submitting',
  'requires-action',
  'processing',
  'succeeded',
  'failed',
  'canceled',
  'quote-conflict',
]) {
  assert.match(
    checkoutContractCode,
    new RegExp(`['"]${phase}['"]`),
    `CheckoutPhase must include ${phase}`,
  );
}
assert.match(checkoutContractCode, /(?:interface|type)\s+CheckoutQuote\b[\s\S]*?quoteVersion/);
assert.match(checkoutContractCode, /(?:interface|type)\s+CheckoutAttempt\b[\s\S]*?clientAttemptId/);
assert.match(checkoutContractCode, /(?:interface|type)\s+CheckoutAttempt\b[\s\S]*?idempotencyKey/);
const checkoutAttemptBody = checkoutContractCode.match(
  /interface CheckoutAttempt\s*\{([\s\S]*?)\}/,
)?.[1] || '';
assert.doesNotMatch(checkoutAttemptBody, /providerActionToken/);
assert.match(
  checkoutContractCode,
  /interface AttemptStatusResponse\s*\{[\s\S]*?providerActionToken/,
);
assert.match(
  checkout,
  /new identity.{0,160}merchant status.{0,40}canceled.{0,140}(?:failed|quote-conflict).{0,120}cancelAttempt/i,
);
assert.match(checkoutContractCode, /(?:interface|type)\s+CrossTabCheckoutEvent\b[\s\S]*?clientAttemptId/);
assert.match(
  checkoutContractCode,
  /interface CheckoutGateway\s*\{[\s\S]*?getQuote[\s\S]*?createAttempt[\s\S]*?getAttempt[\s\S]*?cancelAttempt[\s\S]*?getOrder/,
);

const rental = bundleText('car-rental-booking-frontend');
const rentalContractCode = ['data', 'interfaces']
  .flatMap((section) => read('car-rental-booking-frontend', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(rental, /branch's IANA zone/i, 'Car rental times must carry the branch zone');
assert.match(rental, /Display totals exactly as returned/i, 'Car rental prices must come from server offers');
assert.match(rental, /We reject computing totals from a cached rate table/i);
assert.match(rental, /retries with the same key/i, 'A lost hold response must reuse its key');
assert.match(rental, /new key, hk_2, because h_9 is terminal/i, 'A new hold key needs a terminal hold');
assert.match(rental, /keeps every entered field/i);
assert.match(rental, /receipt renders only from the confirmed reservation/i);
for (const contract of [
  'LocalDateTime',
  'RentalSearch',
  'VehicleOffer',
  'VehicleHold',
  'BookingDraft',
  'HoldResult',
  'Reservation',
  'RentalGateway',
]) {
  assert.match(
    rentalContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Car rental must define ${contract}`,
  );
}
assert.match(rentalContractCode, /interface LocalDateTime\s*\{[\s\S]*?timeZone/);
assert.match(rentalContractCode, /interface VehicleHold\s*\{[\s\S]*?idempotencyKey[\s\S]*?expiresAt[\s\S]*?extensionsLeft/);
assert.doesNotMatch(
  rentalContractCode,
  /\b(?:dailyRate|ratePerDay|unitRate)\b/,
  'Car rental contracts must not let the browser price an offer',
);

const messaging = bundleText('messaging-inbox-frontend');
const messagingContractCode = ['data', 'interfaces']
  .flatMap((section) => read('messaging-inbox-frontend', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(messaging, /Threads sort by sequence/i, 'Messaging threads must use server order');
assert.match(messaging, /Device clocks only format time labels/i);
assert.match(messaging, /reuses it for every retry/i, 'A retried send must keep its clientMessageId');
assert.match(messaging, /replaces the optimistic bubble/i);
assert.match(messaging, /expired cursor triggers a resync/i, 'Catch-up needs a resync path');
assert.match(messaging, /Read positions are server state/i);
assert.match(messaging, /ARIA log role/i);
for (const contract of [
  'Message',
  'ConversationSummary',
  'ThreadState',
  'InboxState',
  'ServerEvent',
  'CatchUpResult',
  'MessagingGateway',
  'RealtimeChannel',
]) {
  assert.match(
    messagingContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Messaging must define ${contract}`,
  );
}
assert.match(messagingContractCode, /interface Message\s*\{[\s\S]*?clientMessageId[\s\S]*?sequence: number \| null/);
assert.doesNotMatch(
  messagingContractCode,
  /\b(?:clientTimestamp|localSentAt|deviceTime)\b/,
  'Messaging contracts must not order messages by device time',
);

const hotelSearch = bundleText('hotel-search-page-frontend');
const hotelSearchContractCode = ['data', 'interfaces']
  .flatMap((section) => read('hotel-search-page-frontend', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(hotelSearch, /every selected filter live in the query string/i, 'The URL must own the hotel search');
assert.match(hotelSearch, /derives its state from the URL/i);
assert.match(hotelSearch, /finds q_41 superseded/i, 'A late reply for an old query must be ignored');
assert.match(hotelSearch, /contract test/i, 'A unit build must pass the shell contract test before it mounts');
assert.match(hotelSearch, /hashed assets as immutable/i);
assert.match(hotelSearch, /polite live region/i);
for (const contract of [
  'SearchQuery',
  'PriceQuote',
  'ResultCard',
  'ResultsState',
  'UnitManifest',
  'SearchReply',
  'SearchGateway',
  'UnitContract',
  'TelemetryEvent',
  'Telemetry',
]) {
  assert.match(
    hotelSearchContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Hotel search must define ${contract}`,
  );
}
assert.match(hotelSearchContractCode, /interface ResultsState\s*\{[\s\S]*?queryId: string[\s\S]*?phase: ResultsPhase/);
assert.match(hotelSearchContractCode, /interface PriceQuote\s*\{[\s\S]*?currency[\s\S]*?quotedAt/);
assert.doesNotMatch(
  hotelSearchContractCode,
  /\b(?:filterState|localFilters|selectedFilters)\b/,
  'Hotel search units must not keep their own copy of the filters',
);

const cardApplication = bundleText('credit-card-application-page');
const cardApplicationContractCode = ['data', 'interfaces']
  .flatMap((section) => read('credit-card-application-page', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(cardApplication, /One store holds every field/i, 'One form store must own the card application fields');
assert.match(cardApplication, /returns the same applicationId/i, 'A retried submit must return the same application');
assert.match(cardApplication, /reads again instead of posting the form/i, 'A refresh of the confirmation must not submit again');
assert.match(cardApplication, /stay in memory only/i, 'Sensitive fields must stay in memory');
assert.match(cardApplication, /never a field value/i, 'Analytics must not carry field values');
for (const contract of [
  'FormStoreState',
  'SubmitPhase',
  'DecisionStatus',
  'ApplicationRecord',
  'SubmitReply',
  'ApplicationGateway',
  'TelemetryEvent',
  'Telemetry',
]) {
  assert.match(
    cardApplicationContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Card application must define ${contract}`,
  );
}
// A draft can never carry a sensitive field, and telemetry has no slot for a field value.
assert.match(cardApplicationContractCode, /saveDraft\(draftId: string, fields: Partial<Record<NonSensitiveField, string>>\)/);
assert.match(cardApplicationContractCode, /type NonSensitiveField = Exclude<FieldName, SensitiveField>/);
assert.doesNotMatch(cardApplicationContractCode, /name: 'field_error'[^}]*\bvalue\b/, 'A field error event must not carry the value');

const voiceShopping = bundleText('ai-voice-shopping-assistant');
const voiceShoppingContractCode = ['data', 'interfaces']
  .flatMap((section) => read('ai-voice-shopping-assistant', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(voiceShopping, /no product fact ever comes from the model/i, 'Every product fact must come from the catalog');
assert.match(voiceShopping, /validates that JSON against the schema and the facets/i, "The model's output must be validated at runtime");
assert.match(voiceShopping, /edits the current filters/i, 'A follow-up must edit the current filters');
assert.match(voiceShopping, /stops the spoken summary before the microphone opens/i, 'The summary must stop before the microphone listens');
assert.match(voiceShopping, /commits only when its search lands/i, 'A patch must not change the chips before its search lands');
assert.match(voiceShopping, /feeds the same loop/i, 'Every voice action must have a typed path');
for (const contract of [
  'AssistantPhase',
  'SearchFilters',
  'ProductCard',
  'Turn',
  'ConversationState',
  'FilterPatch',
  'IntentResult',
  'IntentContext',
  'IntentClient',
  'Choice',
  'ValidateReply',
  'SearchPage',
  'CatalogGateway',
  'SpeechClient',
]) {
  assert.match(
    voiceShoppingContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Voice shopping must define ${contract}`,
  );
}
// The model's reply is untrusted until the store parses it; a patch cannot carry null, and a choice carries no free text.
assert.match(voiceShoppingContractCode, /interpret\(transcript: string, context: IntentContext, signal: AbortSignal\): Promise<unknown>/);
assert.match(voiceShoppingContractCode, /type ValidateReply = \(\n  raw: unknown,\n  transcript: string,/);
assert.match(voiceShopping, /Only words the transcript contains/i, 'Query words must come from the transcript, not the model');
assert.match(voiceShoppingContractCode, /NonNullable<SearchFilters\[K\]>/, 'A patch must clear through clear, not by setting null');
assert.doesNotMatch(voiceShoppingContractCode, /kind: 'patch'[^}]*ProductCard/, 'A patch must not carry products');
assert.doesNotMatch(voiceShoppingContractCode, /kind: 'choose'[^}]*\b(?:text|question)\b/, 'A choice must not carry free model text');

const triage = bundleText('object-triage-console');
const triageContractCode = ['data', 'interfaces']
  .flatMap((section) => read('object-triage-console', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(triage, /object service stays a black box behind its contract/i, 'The server must own every flag');
assert.match(triage, /not newer than the stored one changes nothing/i, 'A late or replayed report must not undo a newer flag');
assert.match(triage, /focused object stays on its row/i, 'Arriving objects must not move the focused row');
assert.match(triage, /version the operator saw and a request id/i, 'A flag must carry its base version and a request id');
assert.match(triage, /conflict and its stored record/i, 'A conflict must come back with the stored record');
assert.match(triage, /Last-Event-ID/, 'The stream must resume from the last event id');
assert.match(triage, /outbox with their request ids/i, 'Flags made offline must wait in an outbox');
for (const contract of [
  'TriageStatus',
  'ObjectReport',
  'ObjectTrack',
  'StreamEvent',
  'PendingFlag',
  'TriageState',
  'SnapshotPage',
  'SnapshotClient',
  'ObjectStream',
  'FlagRequest',
  'FlagResult',
  'FlagClient',
]) {
  assert.match(
    triageContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Object triage must define ${contract}`,
  );
}
// A flag names the version it was based on and its own id, so a retried request cannot apply twice.
assert.match(triageContractCode, /interface FlagRequest \{\n  status: TriageStatus;\n  baseVersion: number;\n  requestId: string;\n\}/);
// Positions travel apart from the triage fields, so a burst of position updates never touches the queue.
assert.doesNotMatch(triageContractCode, /interface ObjectReport \{[^}]*\b(?:lat|lon)\b/, 'A report must not carry positions');

const calendar = bundleText('shared-calendar-frontend');
const calendarContractCode = ['data', 'interfaces']
  .flatMap((section) => read('shared-calendar-frontend', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(calendar, /everything behind its schema stays a black box/i, 'The GraphQL server must own events, series and competing edits');
assert.match(calendar, /whole weeks in the viewer's zone/i, 'Both views must fetch whole weeks');
assert.match(calendar, /an alias only names the response/i, 'Aliases must not split the cached weeks');
assert.match(calendar, /Both views select one fragment/i, 'One fragment must serve both grids');
assert.match(calendar, /moves a reference between cached weeks/i, 'A move across a week boundary must update both cached weeks');
assert.match(calendar, /expands a repeating series in the series' zone/i, 'Series must expand in their own zone');
assert.match(calendar, /an all-day event is a plain date with no zone/i, 'All-day events must stay dates');
assert.match(calendar, /sends the version it started from/i, 'Edits must carry their base version');
assert.match(calendar, /does not replay what it missed/i, 'A reconnect must refetch instead of trusting the subscription');
for (const contract of [
  'CalendarView',
  'EditScope',
  'TimedSpan',
  'AllDaySpan',
  'Occurrence',
  'WeekWindow',
  'PendingEdit',
  'CalendarState',
  'EditInput',
  'EditResult',
  'CalendarChange',
  'CalendarClient',
]) {
  assert.match(
    calendarContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Shared calendar must define ${contract}`,
  );
}
// An all-day event is a date range with no instant and no zone, so no viewer sees it on another day.
assert.match(calendarContractCode, /interface AllDaySpan \{\n  __typename: 'AllDaySpan';\n  startDate: string;\n  endDate: string;\n\}/);
// Each week of a month is its own aliased field over a time window, never a cursor page.
assert.match(calendarContractCode, /w0: occurrences\(calendarIds: \$ids, start: \$s0, end: \$e0\)/);
assert.doesNotMatch(calendarContractCode, /\b(?:first|after|cursor|offset)\s*:/, 'The week query must not page with cursors');

const fileBrowser = bundleText('web-file-browser');
const fileBrowserContractCode = ['data', 'interfaces']
  .flatMap((section) => read('web-file-browser', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(fileBrowser, /One cache keyed by folder id/i, 'Folders must load into one cache keyed by folder id');
assert.match(fileBrowser, /renders only the rows in view/i, 'A large folder must render only the rows in view');
assert.match(fileBrowser, /position never identifies what is selected/i, 'Selection must hold ids, not row positions');
assert.match(fileBrowser, /One taken name does not fail the batch/i, 'A taken name must not fail a whole move');
assert.match(fileBrowser, /Replace carries the version of the file it replaces/i, 'Replace must name the version it overwrites');
assert.match(fileBrowser, /Dragging is never the only path/i, 'Every drag must have a path without dragging');
for (const contract of [
  'DriveItem',
  'FolderEntry',
  'Selection',
  'ConflictChoice',
  'TransferStatus',
  'TransferItem',
  'BrowserState',
  'FolderPage',
  'ItemResult',
  'MoveRequest',
  'ChangeEvent',
  'FileApi',
]) {
  assert.match(
    fileBrowserContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `File browser must define ${contract}`,
  );
}
// Select-all travels as a folder id and exceptions, never as every id of a big folder.
assert.match(fileBrowserContractCode, /\{ mode: 'all-except'; folderId: string; excluded: Set<string>; anchorId: string \| null \}/);
// A move answers per item, so one taken name cannot fail the batch.
assert.match(fileBrowserContractCode, /move\(request: MoveRequest, signal: AbortSignal\): Promise<ItemResult\[\]>/);
// Selection never stores row positions.
assert.doesNotMatch(fileBrowserContractCode, /\b(?:selectedIndex|selectedRows|rowIndex)\b/, 'Selection must not hold row positions');

const widgetBuilder = bundleText('config-driven-widget-builder');
const widgetBuilderContractCode = ['data', 'interfaces']
  .flatMap((section) => read('config-driven-widget-builder', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(widgetBuilder, /black box behind its publish and delivery contract/i, 'The config service must stay behind its contract');
assert.match(widgetBuilder, /never carries script, HTML, CSS or addresses to fetch/i, 'A config must stay data');
assert.match(widgetBuilder, /The host app supplies everything that runs/i, 'All code must come from the host app');
assert.match(widgetBuilder, /upgrades older props forward in memory/i, 'Older props must upgrade on arrival');
assert.match(widgetBuilder, /never downgrades props/i, 'A runtime must not guess at a newer version');
assert.match(widgetBuilder, /gate every client trusts/i, 'Publish validation must be the gate');
assert.match(widgetBuilder, /newest published revision that client can render/i, 'Delivery must follow the caller capabilities');
assert.match(widgetBuilder, /shows its fallback alone/i, 'A failing widget must not take its page down');
for (const contract of [
  'ActionRef',
  'WidgetNode',
  'WidgetDocument',
  'FieldIssue',
  'Checked',
  'WidgetView',
  'WidgetDefinition',
  'SlotState',
  'WidgetHost',
  'Registry',
  'DeliveryReply',
  'ConfigClient',
  'PublishReply',
]) {
  assert.match(
    widgetBuilderContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Widget builder must define ${contract}`,
  );
}
// A fetch names the runtime and what it can render, so the service never sends a revision the app cannot read.
assert.match(widgetBuilderContractCode, /fetch\(\n    placement: string,\n    runtimeVersion: string,\n    capabilities: string\[\],/);
// Actions are references the host resolves; a config never carries markup or a handler.
assert.doesNotMatch(widgetBuilderContractCode, /\b(?:html|innerHTML|script|handler|onClick)\s*:/i, 'A config must not carry markup or code');

const authApp = bundleText('authenticated-app-component-architecture');
const authAppContractCode = ['data', 'interfaces']
  .flatMap((section) => read('authenticated-app-component-architecture', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(authApp, /renders SessionProvider above the router/i, 'The session must live once above the router');
assert.match(authApp, /the API, not the guard, enforces access/i, 'A route guard must not be the security boundary');
assert.match(authApp, /HttpOnly, Secure, SameSite cookie scoped to the refresh path/i, 'The refresh token must stay out of page scripts');
assert.match(authApp, /one refresh that every concurrent 401 waits on/i, 'Concurrent 401s must share one refresh');
assert.match(authApp, /Web Lock/, 'Tabs must take turns refreshing');
assert.match(authApp, /the comment keeps its text/i, 'An expired session must keep the user\'s work');
assert.match(authApp, /never sign out on a network error/i, 'A network error must not sign the user out');
for (const contract of [
  'SessionStatus',
  'SessionUser',
  'SessionState',
  'HttpMethod',
  'PausedRequest',
  'AuthMessage',
  'RefreshResult',
  'AuthClient',
  'ApiResult',
  'ApiClient',
  'AuthChannel',
]) {
  assert.match(
    authAppContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Authenticated app must define ${contract}`,
  );
}
// The session that components read carries no token; only the refresh result that ApiClient consumes does.
assert.doesNotMatch(authAppContractCode, /interface SessionState \{[^}]*\b(?:accessToken|refreshToken|token)\b/, 'Session state must not hold a token');
assert.doesNotMatch(authAppContractCode, /\brefreshToken\b/, 'No browser type may carry the refresh token');
// A paused request remembers whose it was, so it never replays for another user.
assert.match(authAppContractCode, /interface PausedRequest \{[^}]*userId: string;/);
assert.match(authAppContractCode, /replayPaused\(userId: string\): Promise<number>;/);
// Sign-in goes through ApiClient, which keeps the token and hands components only the user.
assert.match(authAppContractCode, /signIn\(email: string, password: string, signal: AbortSignal\): Promise<SessionUser \| null>;/);

const monitors = bundleText('monitors-and-alerts-console');
const monitorsContractCode = ['data', 'interfaces']
  .flatMap((section) => read('monitors-and-alerts-console', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(monitors, /notification delivery are a backend black box/i, 'Evaluation must stay behind the endpoints');
assert.match(monitors, /The browser never decides that a monitor alerted/i, 'Alert state must come from the server');
assert.match(monitors, /polls one status snapshot every 30 seconds with If-None-Match/i, 'Status must be polled conditionally');
assert.match(monitors, /A hidden tab polls every few minutes/i, 'Hidden tabs must poll less');
assert.match(monitors, /A missing point stays a gap, never a zero/i, 'Missing data must not be drawn as zero');
assert.match(monitors, /a 412 returns their monitor/i, 'A stale save must not overwrite a colleague');
assert.match(monitors, /one in-app notice and one polite announcement/i, 'A change into Alert must be reported once');
assert.match(monitors, /Status as of/, 'A late list must say how old it is');
for (const contract of [
  'MonitorState',
  'MonitorDefinition',
  'Monitor',
  'MonitorStatus',
  'Transition',
  'SeriesPage',
  'ConsoleState',
  'StatusPoll',
  'SaveResult',
  'PreviewReply',
  'MonitorsApi',
]) {
  assert.match(
    monitorsContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Monitors console must define ${contract}`,
  );
}
// A missing point is null, never a number, so a chart cannot draw it as zero.
assert.match(monitorsContractCode, /points: Array<\[time: string, value: number \| null\]>;/);
// Saves and deletes name the version they were based on.
assert.match(monitorsContractCode, /update\(id: string, definition: MonitorDefinition, ifMatchVersion: number\)/);
assert.match(monitorsContractCode, /remove\(id: string, ifMatchVersion: number\)/);
// The browser keeps no alert evaluation of its own.
assert.doesNotMatch(monitorsContractCode, /\b(?:evaluate|computeState|isAlerting)\s*\(/, 'The console must not evaluate monitors');

const schemaForms = bundleText('schema-driven-admin-forms');
const schemaFormsContractCode = ['data', 'interfaces']
  .flatMap((section) => read('schema-driven-admin-forms', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(schemaForms, /Nothing in the schema is code/i, 'A schema must stay data');
assert.match(schemaForms, /renders a fallback that names the field and blocks submit/i, 'An unknown field type must block submit');
assert.match(schemaForms, /The server evaluates the same rules/i, 'The server must run the same rules');
assert.match(schemaForms, /a hidden field is neither validated nor sent/i, 'Hidden fields must not be validated or sent');
assert.match(schemaForms, /keeps values whose paths still exist/i, 'A newer schema must keep values by path');
assert.match(schemaForms, /agree by test rather than by shared code/i, 'Both evaluators must run one fixture file');
for (const contract of [
  'FieldValue',
  'Condition',
  'Rule',
  'OptionsSource',
  'FieldSchema',
  'FormSchema',
  'FormPhase',
  'FormState',
  'FieldProps',
  'FieldDefinition',
  'FieldRegistry',
  'SubmitResult',
  'FormsGateway',
  'EvaluateRules',
]) {
  assert.match(
    schemaFormsContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Schema forms must define ${contract}`,
  );
}
// Conditions and rules are closed data; nothing in a schema holds a function or a code string to run.
assert.doesNotMatch(schemaFormsContractCode, /\b(?:expression|script|code): string/, 'A schema must not carry code strings');
assert.doesNotMatch(schemaFormsContractCode, /interface FieldSchema \{[^}]*=>/, 'A field schema must not hold functions');
// A submission names the schema version it was filled against.
assert.match(schemaFormsContractCode, /submit\(formId: string, schemaVersion: number, requestId: string,/);

const adoption = bundleText('pet-adoption-app-front-to-back');
const adoptionContractCode = ['data', 'interfaces']
  .flatMap((section) => read('pet-adoption-app-front-to-back', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(adoption, /each back-end service stays a black box behind the API contract/i, 'The back end must stay behind the API');
assert.match(adoption, /the phone never downloads every pet/i, 'Search must run on the server');
assert.match(adoption, /a reply for an older query is ignored/i, 'A late search reply must not win');
assert.match(adoption, /photos travel from the CDN to the phone without passing the API/i, 'Photos must come from the CDN');
assert.match(adoption, /saves the step to the server with the version it started from/i, 'The draft must save per step with a version');
assert.match(adoption, /a local copy covers a dropped connection/i, 'A dropped connection must not lose a step');
assert.match(adoption, /checks in the same call that the pet is still available/i, 'Submit must check the pet');
assert.match(adoption, /keeps every adopter answer/i, 'Adopter answers must survive a move to another pet');
for (const contract of [
  'PetStatus',
  'StepId',
  'PetQuery',
  'PhotoRef',
  'PetCard',
  'PetDetail',
  'Answer',
  'ApplicationDraft',
  'LocalDraft',
  'SearchPage',
  'SaveStepReply',
  'SubmitReply',
  'AdoptionApi',
]) {
  assert.match(
    adoptionContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Pet adoption must define ${contract}`,
  );
}
// Each saved step names the version it was based on, and submit carries an idempotency key.
assert.match(adoptionContractCode, /saveStep\(applicationId: string, step: StepId, answers: Answer\[\], baseVersion: number\)/);
assert.match(adoptionContractCode, /submit\(applicationId: string, idempotencyKey: string\)/);
// An answer says whom it is about, so adopter answers can move to another pet.
assert.match(adoptionContractCode, /scope: 'adopter' \| 'pet';/);
// Photos are variants with widths, never one full-size address.
assert.doesNotMatch(adoptionContractCode, /\bphotoUrl\s*:/, 'A listing must not carry one full-size photo address');

const meterPortal = bundleText('electric-meter-usage-portal');
const meterPortalContractCode = ['data', 'interfaces']
  .flatMap((section) => read('electric-meter-usage-portal', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(meterPortal, /The browser never sums raw reads/i, 'Usage totals must come from the server');
assert.match(meterPortal, /cut in the meter's time zone/i, 'Days must follow the meter, not the viewer');
assert.match(meterPortal, /23 or 25 bars/i, 'Daylight-saving days must keep their real number of hours');
assert.match(meterPortal, /A missing read is a gap with a label, never a zero/i, 'A missing read must never chart as zero');
assert.match(meterPortal, /the series gets a new revision/i, 'A late read must reach the portal as a new revision');
assert.match(meterPortal, /the server decides which meters a request may read/i, 'The server must scope every request');
assert.match(meterPortal, /The bars are one tab stop/i, 'The chart must work from the keyboard');
for (const contract of [
  'Granularity',
  'ReadQuality',
  'UsagePoint',
  'UsageSeries',
  'BillingPeriod',
  'ViewerScope',
  'PortalState',
  'UsageQuery',
  'UsageResult',
  'AccountMatch',
  'UsageClient',
]) {
  assert.match(
    meterPortalContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Meter portal must define ${contract}`,
  );
}
// A missing read has no value rather than a zero, and every series names the zone its days were cut in.
assert.match(meterPortalContractCode, /kwh: number \| null;/);
assert.match(meterPortalContractCode, /interface UsageSeries \{[^}]*timeZone: string;[^}]*revision: string;/);
// An admin lookup always carries a reason.
assert.match(meterPortalContractCode, /searchAccounts\(text: string, reason: string, signal: AbortSignal\)/);

const shoppingCart = bundleText('shopping-cart-page-and-widget');
const shoppingCartContractCode = ['data', 'interfaces']
  .flatMap((section) => read('shopping-cart-page-and-widget', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(shoppingCart, /an empty slot of fixed width/i, 'A cached page must not carry the number');
assert.match(shoppingCart, /Shop pages set none: the shared cache could store Set-Cookie/i, 'A cached page must not set a cart cookie');
assert.match(shoppingCart, /the total waits for the server/i, 'The browser must not compute the final total');
assert.match(shoppingCart, /one request that sets the final number/i, 'A quantity request must set, not add');
assert.match(shoppingCart, /never overwritten without notice/i, 'A change from another tab must not be lost silently');
assert.match(shoppingCart, /For the same sku the larger number stays/i, 'The merge at sign-in must state its rule');
assert.match(shoppingCart, /checkout waits for the shopper's decision/i, 'A changed line must be confirmed by the shopper');
assert.match(shoppingCart, /versions of two carts cannot be compared/i, 'A guest version must not be compared with an account version');
assert.match(shoppingCart, /never an empty cart/i, 'A failed read must not look like an empty cart');
for (const contract of [
  'LineIssue',
  'CartLine',
  'CartSummary',
  'Cart',
  'Refusal',
  'PendingQuantity',
  'CartState',
  'AddRequest',
  'SetQuantityRequest',
  'CartReply',
  'CheckoutReply',
  'CartApi',
]) {
  assert.match(
    shoppingCartContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Shopping cart must define ${contract}`,
  );
}
// A quantity request names the final number, the cart and the version it was based on, so it can be repeated.
assert.match(shoppingCartContractCode, /interface SetQuantityRequest \{\n  quantity: number;\n  cartRef: string;\n  baseVersion: number;/);
assert.doesNotMatch(shoppingCartContractCode, /\b(?:delta|increment|change)\s*:/, 'A quantity request must not carry a difference');
// An add does add, so it carries an id that lets the server count a repeated one once.
assert.match(shoppingCartContractCode, /interface AddRequest \{\n  requestId: string;/);
// The header and the other tabs get a number and a version, never prices.
assert.match(shoppingCartContractCode, /interface CartSummary \{\n  cartRef: string;\n  version: number;\n  itemCount: number;\n\}/);
// The locked page shows these texts to everybody, so they name the topics and not the rules.
const shoppingCartMeta = read('shopping-cart-page-and-widget', 'meta');
const shoppingCartEntry = index.find((item) => item.id === 'shopping-cart-page-and-widget');
assert.doesNotMatch(
  JSON.stringify([
    shoppingCartMeta.description,
    shoppingCartMeta.seo,
    shoppingCartMeta.premiumPreview,
    shoppingCartMeta.practice.candidatePrompt,
    shoppingCartMeta.practice.constraints,
    shoppingCartEntry.discovery,
  ]),
  /\b(?:larger|merge[ds]?|baseVersion|409|refus\w+|conflict\w*)\b/i,
  'Public cart texts must not give away the locked rules',
);

const adminConsole = bundleText('admin-user-management-console');
const adminConsoleContractCode = ['data', 'interfaces']
  .flatMap((section) => read('admin-user-management-console', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(adminConsole, /checks the same name again on each request/i, 'A hidden button must not be the only guard');
assert.match(adminConsole, /holds 50 rows and a total/i, 'The server must search and page');
assert.match(adminConsole, /filed under its own query/i, 'A late reply must not reach the list');
assert.match(adminConsole, /adds one user, not two/i, 'A repeated save must not add a second user');
assert.match(adminConsole, /links to that person/i, 'A taken email must lead to the existing user');
assert.match(adminConsole, /travels in a request body/i, 'A full email must stay out of the URL');
assert.match(adminConsole, /Show both values and let the second lead choose/i, 'A change by a colleague must not be lost silently');
for (const contract of [
  'Role',
  'Permission',
  'UserStatus',
  'UserQuery',
  'UserRow',
  'UserPage',
  'NewUser',
  'AuditEntry',
  'SaveResult',
  'UserApi',
]) {
  assert.match(
    adminConsoleContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Admin console must define ${contract}`,
  );
}
// A row carries only the masked email, and the full one is a request of its own.
assert.match(adminConsoleContractCode, /interface UserRow \{[^}]*maskedEmail: string;/);
assert.doesNotMatch(
  adminConsoleContractCode.match(/interface UserRow \{[^}]*\}/)[0],
  /\bemail\b/,
  'A row must not carry the full email',
);
assert.match(adminConsoleContractCode, /showEmail\(userId: string\): Promise<string>/);
// A page names the query it answers, so the list can tell a late reply from the one it waits for.
assert.match(adminConsoleContractCode, /interface UserPage \{\n  query: UserQuery;/);
// A write names the version it is based on, and a new user carries an id that lets the server count a repeated save once.
assert.match(adminConsoleContractCode, /setStatus\(userId: string, version: number, status: UserStatus\)/);
assert.match(adminConsoleContractCode, /interface NewUser \{\n  requestId: string;/);
// The locked page shows these texts to everybody, so they name the topics and not the mechanisms.
const adminConsoleMeta = read('admin-user-management-console', 'meta');
const adminConsoleEntry = index.find((item) => item.id === 'admin-user-management-console');
assert.doesNotMatch(
  JSON.stringify([
    adminConsoleMeta.description,
    adminConsoleMeta.seo,
    adminConsoleMeta.premiumPreview,
    adminConsoleMeta.practice.candidatePrompt,
    adminConsoleMeta.practice.constraints,
    adminConsoleEntry.discovery,
  ]),
  /\b(?:409|412|If-Match|request id|totalIsExact|cursor|OFFSET)\b/i,
  'Public admin console texts must not give away the locked mechanisms',
);

const helpCenter = bundleText('help-center-publishing');
const helpCenterContractCode = ['data', 'interfaces']
  .flatMap((section) => read('help-center-publishing', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(helpCenter, /renews the pages that used this text before, and the pages that use it now/i, 'A publish must renew every page that uses the text');
assert.match(helpCenter, /Store the new files first, then purge/i, 'The purge must not come before the new files');
assert.match(helpCenter, /Publishes commit one after another[^"]*PageStore refuses a lower number/i, 'A slow job must not store old text over new');
assert.match(helpCenter, /Nobody can purge a phone/i, 'The browser must ask the edge on every visit');
assert.match(helpCenter, /every copy expires after five minutes/i, 'A lost purge must have an end');
assert.match(helpCenter, /temporary redirect to the English page/i, 'A language that fails to build must not keep the wrong step');
assert.match(helpCenter, /301 to the right words, with no-cache/i, 'A title that changes back must not start a redirect loop');
assert.match(helpCenter, /An approval counts for one version/i, 'Publish must not accept a version nobody approved');
for (const contract of [
  'Lang',
  'Inline',
  'Block',
  'ArticleVersion',
  'StoredEntry',
  'PublishReply',
  'WriterApi',
  'PageStore',
]) {
  assert.match(
    helpCenterContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Help center must define ${contract}`,
  );
}
// Writers have no block that takes HTML; only a finished page holds it.
assert.doesNotMatch(
  helpCenterContractCode.match(/type Block =[\s\S]*?;\n\n/)[0],
  /html/i,
  'A block must not carry raw HTML',
);
// A page notes texts by language and id; by article alone, one correction would renew the lists of every language.
assert.match(helpCenterContractCode, /uses: string\[\]/);
// Every stored entry carries the number of its publish, also a redirect.
assert.match(helpCenterContractCode, /type StoredEntry = \{ key: string; publishNumber: number \} &/);
// A publish names the version it means and the one it replaces.
assert.match(helpCenterContractCode, /publish\(articleId: number, lang: Lang, version: number, replaces: number \| null\)/);
// The browser asks on every visit; only the edge, which can be purged by tag, may keep a page.
assert.match(helpCenter, /[^-]Cache-Control: no-cache\\nCDN-Cache-Control: max-age=300, stale-if-error=86400\\nCache-Tag: en-1042/);

const spreadsheet = bundleText('online-spreadsheet');
const spreadsheetContractCode = ['data', 'interfaces']
  .flatMap((section) => read('online-spreadsheet', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(spreadsheet, /never an address such as H214/i, 'Cells must be stored by row id and column id');
assert.match(spreadsheet, /ids in place of addresses/i, 'A formula must not leave the browser with addresses');
assert.match(spreadsheet, /confirmed cells change through the stream alone, in number order/i, 'A reply must not change the confirmed cells');
assert.match(spreadsheet, /leaves once the confirmed cells have reached its number/i, 'A waiting edit must not cover a cell for ever');
assert.match(spreadsheet, /so the 60 lands in rye bread/i, 'An inserted row must not move an edit to another product');
assert.match(spreadsheet, /it leaves the queue and is not sent again/i, 'A lost reply must not repeat an operation');
assert.match(spreadsheet, /A known id gets its old answer before any other check/i, 'A repeated order must stay accepted after the close');
assert.match(spreadsheet, /every waiting edit, also a repeated one, goes out as \\"refuse if changed\\"/, 'An edit that has waited must not win without a question');
assert.match(spreadsheet, /Undo, deleting a row and edits that have waited go out with refuse/i, 'Undo and delete must not take away an unknown value');
assert.match(spreadsheet, /This becomes 8806, and Selin is told/i, 'Nobody may lose a value without a message');
assert.match(spreadsheet, /its two ends decide which cells belong to it/i, 'A sum must not find itself through its own column');
assert.match(spreadsheet, /every new product lies between the ends/i, 'A product at the edge must be in the sums');
assert.match(spreadsheet, /Two valid edits can close a circle/i, 'A circle is a result in the cells, not a refusal');
assert.match(spreadsheet, /The active cell stays in the page when it scrolls out of view/i, 'A window of cells must not lose the focus');
for (const contract of [
  'CellRef',
  'Formula',
  'Value',
  'StoredCell',
  'Change',
  'Operation',
  'Sheet',
  'AcceptedOperation',
  'Reply',
  'StreamMessage',
  'SheetService',
]) {
  assert.match(
    spreadsheetContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Online spreadsheet must define ${contract}`,
  );
}
// The browser sends what was typed. Its operation has no value, no author and no number.
const spreadsheetOperation = spreadsheetContractCode.match(/interface Operation \{[\s\S]*?\n\}/)[0];
assert.doesNotMatch(spreadsheetOperation, /\b(?:value|by|revision)\b/, 'An operation must not carry a value, an author or a number');
assert.match(spreadsheetOperation, /seen: number;/);
assert.match(spreadsheetOperation, /ifChanged: 'overwrite' \| 'refuse';/);
// Rows are named by id: a new row says which row it follows, not at which position it stands.
assert.match(spreadsheetContractCode, /kind: 'insert-row'; row: string; after: string/);
// The counts of the page follow from the sheet it describes: 40 shops, 1,200 products, 150 orders for each shop.
const spreadsheetFormulas = 1200 * 2 + 42;
const spreadsheetCells = 42 + 44 + 1200 * 4 + 40 * 150;
for (const count of [spreadsheetFormulas, spreadsheetCells, 1203, 1203 * 44]) {
  assert.ok(spreadsheet.includes(count.toLocaleString('en-US')), `Online spreadsheet must print ${count.toLocaleString('en-US')}`);
}

const tableFilters = bundleText('search-and-filters-large-table');
const tableFiltersContractCode = ['data', 'interfaces']
  .flatMap((section) => read('search-and-filters-large-table', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(tableFilters, /filter rows itself only when all of them are here/i, 'The browser must not filter a part of the rows');
assert.match(tableFilters, /the row alone can decide. A row names its shelf, but not the room above it/i, 'The browser must not filter by the tree of places');
assert.match(tableFilters, /only if it was asked for this query and for the cursor that is next there/i, 'A part must not join another list, and not twice');
assert.match(tableFilters, /after A, B and A again, even if list A was dropped and built anew/i, 'A late part of the first A must follow the same rule');
assert.match(tableFilters, /The lists of the last five history entries stay, for five minutes after she leaves them/i, 'Five changes in one visit must not push out the list that Back needs');
assert.doesNotMatch(tableFilters, /last five lists/i, 'Lists are kept for history entries, not for queries');
assert.match(tableFilters, /a click takes the waiting letters along, and Back drops them/i, 'A pause that is still waiting must not undo a click or Back');
assert.match(tableFilters, /stay, gray and inactive/i, 'Old rows must be marked, and not by a color alone');
assert.match(tableFilters, /the status line says \\"Searching\\" in place of 414/i, 'A screen reader must hear that the rows are old');
assert.match(tableFilters, /Removes the gray rows: they are not the result of B/i, 'Old rows must not stay after a failed request');
assert.match(tableFilters, /the maker filter itself is left out/i, 'The counts of a filter must leave out that filter');
assert.match(tableFilters, /the old numbers disappear until the new ones are here/i, 'An old count must not stand beside an option');
assert.match(tableFilters, /A reply for other letters is thrown away/i, 'Late options must not stand under other letters');
assert.match(tableFilters, /exact ones first/i, 'A short name must be found among thousands of longer ones');
assert.match(tableFilters, /Only now the page asks for the total without each condition/i, 'The way out of an empty result must cost nothing before');
assert.match(tableFilters, /Merged: puts the new id in. Deleted: keeps the condition, or the result would grow unnoticed/i, 'A merged id finds nothing, and a lost option must not widen the result');
assert.match(tableFilters, /The first change adds it, later ones replace it/i, 'Back must take back a visit, not a letter');
assert.match(tableFilters, /Enter chooses an option or takes it back, and the list stays open/i, 'Several choices need an open list');
for (const contract of [
  'OptionField',
  'Condition',
  'Query',
  'Count',
  'ObjectRow',
  'RowList',
  'PageState',
  'Option',
  'OptionsRequest',
  'NameReply',
  'ObjectService',
]) {
  assert.match(
    tableFiltersContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Table filters must define ${contract}`,
  );
}
// A condition names options by id or by a rule; it carries no names that can change.
const tableFiltersCondition = tableFiltersContractCode.match(/type Condition =[\s\S]*?;\n\n/)[0];
assert.match(tableFiltersCondition, /ids: string\[\];/);
assert.match(tableFiltersCondition, /rules: \{ letters: string; except: string\[\] \}\[\];/);
assert.doesNotMatch(tableFiltersCondition, /\bname\b/, 'A condition must not carry a name');
// A list knows where it goes on and whether it is complete.
assert.match(tableFiltersContractCode, /next: 'start' \| Cursor \| 'end';/);
assert.match(tableFiltersContractCode, /Cursor = `c_\$\{string\}`; \/\/ names the last row, not a count/);
// The page knows whose rows are on the screen, and one running request cannot be taken for another.
assert.match(tableFiltersContractCode, /shown: RowList;/);
assert.match(tableFiltersContractCode, /request: AbortController \| 'failed' \| null;/);
assert.match(tableFiltersContractCode, /leftAt: number \| null;/);
// The numbers of the page follow from its assumptions.
const tableFiltersWeakLine = (bytes) => bytes / 3 * 8 / 1_000_000;
assert.equal(Math.round(0.5 + tableFiltersWeakLine(190_000 * 70)), 36);
assert.equal(Math.round(tableFiltersWeakLine(640_000 * 250) / 60), 7);
assert.equal((0.5 + tableFiltersWeakLine(100 * 250)).toFixed(1), '0.6');
assert.equal(640_000 * 250 / 1_000_000, 160);
assert.equal(60 * 2 / 10, 12);
assert.equal(704 / 44 + 2 * 8, 32);
for (const count of ['36 seconds', '13.3 MB', '7 minutes', '160 MB', '0.6 seconds', '12 requests a second', '32 rows']) {
  assert.ok(tableFilters.includes(count), `Table filters must print ${count}`);
}
// The locked page shows these texts to everybody, so they name the topics and not the rules.
const tableFiltersMeta = read('search-and-filters-large-table', 'meta');
const tableFiltersEntry = index.find((item) => item.id === 'search-and-filters-large-table');
assert.doesNotMatch(
  JSON.stringify([
    tableFiltersMeta.description,
    tableFiltersMeta.seo,
    tableFiltersMeta.premiumPreview,
    tableFiltersMeta.practice.candidatePrompt,
    tableFiltersMeta.practice.constraints,
    tableFiltersEntry.discovery,
  ]),
  /\b(?:cursor|abort\w*|gray|memory|hash|left out|leaves? out|first 50|two letters|exceptions?|one query)\b/i,
  'Public table filter texts must not give away the locked rules',
);

const autosave = bundleText('multi-step-form-autosave');
assert.match(autosave, /schemaVersion/);
assert.match(autosave, /lastLocalSavedAt/);
assert.match(autosave, /lastRemoteAcknowledgedAt/);
assert.match(autosave, /baseRevision/);

const preferences = bundleText('cross-device-preferences-sync');
assert.match(preferences, /per-key revisions|key-specific base revision/i);
assert.match(preferences, /syncCursor/);
assert.match(preferences, /baseRevision/);
assert.match(preferences, /changes theme again on another device/i);
assert.match(preferences, /unrelated language or notifications update would not conflict/i);

const newsFeed = bundleText('news-feed-timeline');
const newsFeedRequirements = JSON.stringify(read('news-feed-timeline', 'requirements'));
assert.match(newsFeed, /server-authoritative/i);
assert.match(newsFeed, /rankRevision/);
assert.match(newsFeedRequirements, /Bounded rendering work and DOM growth/i);
assert.doesNotMatch(newsFeedRequirements, /Bounded DOM size via virtualization/i);
assert.doesNotMatch(JSON.stringify(read('news-feed-timeline', 'architecture')), /VirtualizedList/);
assert.doesNotMatch(newsFeed, /sort ranked (?:items|posts) by createdAt/i);

const netflix = bundleText('netflix-scale-expansion');
assert.equal(read('netflix-scale-expansion', 'meta').title, 'Netflix Continue Watching Frontend System Design');
assert.match(netflix, /Representative product scenario/);
assert.match(netflix, /progress 43% rev 8/);
assert.match(netflix, /progress 51% rev 9/);
assert.match(netflix, /optimistic removal/i);
assert.match(netflix, /server revision wins while spatial context remains meaningful/i);
assert.match(netflix, /focus moves to it or a clear recovery message/i);
assert.doesNotMatch(netflix, /\b(?:moderation actions?|timestamp buffer|drop low-priority events?)\b/i);

const mock = bundleText('ui-component-state-from-mock');
assert.equal(read('ui-component-state-from-mock', 'meta').title, 'UI Component and State Design From a Mock');
assert.match(mock, /SupportInboxRoute/);
assert.match(mock, /URL state → QueryController/);
assert.match(mock, /local draft 1842/);
assert.match(mock, /Background version 18 changes assignee/);
assert.match(mock, /Server changes cannot erase a local draft/);
assert.match(mock, /move focus to the message only when the action requires correction/i);
assert.doesNotMatch(mock, /\b(?:two-way binding is bad|virtualize after 100 items|fixed 16ms)\b/i);

const upload = bundleText('image-upload-preview');
assert.equal(index.find((item) => item.id === 'image-upload-preview')?.difficulty, 'intermediate');
assert.match(upload, /createSession/);
assert.match(upload, /onProgress/);
assert.match(upload, /idempotencyKey/);
assert.match(upload, /attemptId, file, previewUrl, status, progress, session, asset, error/);
assert.match(JSON.stringify(read('image-upload-preview', 'architecture')), /"value":"8"/);
assert.doesNotMatch(upload, /fakeUploadMs|simulated upload|fake progress/i);

const search = bundleText('realtime-search-debounce-cache');
assert.match(search, /signal: AbortSignal/);
assert.match(search, /active generation and key check/i);
assert.match(search, /cancellation may race with resolution/i);

const chart = bundleText('live-chart-high-frequency-updates');
assert.match(chart, /at most one pending requestAnimationFrame/i);
assert.match(chart, /if \(this\.renderState\.dirty\) this\.scheduleRender\(\)/);
assert.match(chart, /Renderer choice follows profiling/i);
assert.doesNotMatch(chart, /function\s+renderLoop|requestAnimationFrame\(renderLoop\)/);

const toast = bundleText('notification-toast-system');
assert.match(toast, /actionable and critical messages (?:are|remain) persistent/i);
assert.match(toast, /(?:status announcement|role status)[\s\S]{0,160}(?:alert|urgent)/i);
assert.match(toast, /(?:never steals focus|never move focus)/i);
assert.match(toast, /store owns normalized records[\s\S]{0,180}lifecycle coordinator owns every expiry handle/i);
assert.match(toast, /manual dismiss and timeout both request remove/i);
assert.doesNotMatch(toast, /ToastRecord[\s\S]{0,300}\bannounced\??:/i);

const imageGeneration = bundleText('ai-image-generation-mvp');
assert.match(imageGeneration, /202 Accepted/);
assert.match(imageGeneration, /progress.*indeterminate/i);
assert.match(imageGeneration, /idempotency key/i);
assert.match(imageGeneration, /cancel-complete races/i);
assert.match(imageGeneration, /POST \/api\/images\/generations/);
assert.match(imageGeneration, /(?:GET|POST) \/api\/images\/jobs\//);
assert.doesNotMatch(imageGeneration, /POST \/(?:generate|generations)\b/);
assert.doesNotMatch(imageGeneration, /(?:GET|POST) \/jobs\//);

const flashcard = bundleText('flashcard-language-trainer');
assert.match(flashcard, /pointer, touch, Enter, and Space/);
assert.match(flashcard, /will-change only briefly and only if profiling shows a real benefit/i);
assert.match(flashcard, /Reduced-motion users receive an immediate state change/i);

console.log('System-design content regression checks passed.');
