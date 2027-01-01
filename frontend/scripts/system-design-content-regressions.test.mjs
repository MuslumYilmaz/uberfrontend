#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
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
  'team-task-board': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'zoomable-map-in-the-browser': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'link-shortener-front-to-back': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
  'shared-text-editor': { targetLevel: 'senior', timeboxMinutes: 20, guidedMock: false },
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

const taskBoard = bundleText('team-task-board');
const taskBoardCode = ['data', 'interfaces']
  .flatMap((section) => read('team-task-board', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(taskBoard, /Now two people change the same list\. So the order goes from the column to the card/i, 'The second person must be the reason for positions');
assert.match(taskBoard, /The store never puts back an old copy of the board/i, 'A refused move must not undo the work of others');
assert.match(taskBoard, /A move stops waiting when the change in its reply is on the board, or when an event brings its id/i, 'A card must not jump back between the reply and the stream');
assert.match(taskBoard, /The move waits until its change is on the board/i, 'The steps must name the same end of the waiting');
assert.doesNotMatch(taskBoard, /waits until the service has answered/i, 'An answer alone does not end the waiting');
assert.match(taskBoard, /A refused move leaves in the same way\. The card's next move is still checked; a message comes only if its last one is refused/i, 'A finished card must not land back in its old column because an earlier move was refused');
assert.doesNotMatch(taskBoard, /refused move leaves at once/i, 'A refusal can be faster than the change that caused it');
assert.match(taskBoard, /Moves go out one at a time, in the order of the drops/i, 'Two moves of one card must not overtake each other');
assert.match(taskBoard, /the page sends its waiting moves first: the new board has no archived cards to mark a place/i, 'A new board has no archived card that marks a place');
assert.match(taskBoard, /If a number is missing, the page asks again from its last one/i, 'A lost change must not stay unnoticed');
assert.match(taskBoard, /An older part never replaces a card on the page, and a new load cancels it/i, 'A late part must not bring back an old card');
assert.match(taskBoard, /Open columns count what cardsOf returns/i, 'A heading must not count a waiting card twice');
assert.match(taskBoard, /A card that is already in the column needs no stand/i, 'The order inside a full column can change');
assert.match(taskBoard, /in this order: the cloak is not archived, it has not changed column since 3117, Nora may use Fitting, and a stand is free/i, 'The first reason decides the message');
assert.match(taskBoard, /numbers the column anew, archived cards too/i, 'An archived card with an old number would mark a wrong place');
assert.match(taskBoard, /keeps each answer for 30 days under the id of the request\. A repeated id gets its old answer, also a refusal, before any other check\. After that, the page asks before it sends/i, 'A request sent twice must count once');
assert.match(taskBoard, /Two waiting moves of a card share seen; when the first is taken, the second gets its change/i, 'A second drop must not hide what a colleague did before it');
assert.match(taskBoard, /the middle in a gap, archived cards included/i, 'A new card must not get the position of an archived one');
assert.match(taskBoard, /Emil archives the card that Nora moves/i, 'An archived card must not take a move');
assert.match(taskBoard, /the boots keep their column and their position, 2000/i, 'An archived card must still mark a place');
assert.match(taskBoard, /While somebody holds a card or has its menu open, new events wait/i, 'Cards must not slide away under the finger');
assert.match(taskBoard, /Only the service sets positions/i, 'Two pages must not choose the same position');
// One rule for two moves of the same card: in the table, in the type, in the choices and in the drawing.
assert.match(taskBoard, /Refuses Nora's move: the card has changed column since seen, even if it is back/i, 'An old move must not pull a card away from a colleague');
assert.match(taskBoard, /Both move it to Fitting","Takes both: already there/, 'Two people with the same wish need no question');
assert.match(taskBoard, /Inside a column, and when both choose the same one, yes\. Otherwise the second person is asked/i, 'The choices must name the same rule');
assert.match(taskBoardCode, /seen: number; \/\/ the last change on the page at the drop/, 'The type must name the same rule');
assert.match(taskBoardCode, /load\(board: string\)[^\n]*no archived cards/, 'A loaded board must say that it has no archived cards');
assert.match(fs.readFileSync(path.join(root, 'team-task-board', 'task-board-move-flow.svg'), 'utf8'), /Not archived\?[\s\S]*Column unchanged\?[\s\S]*May Nora do this\?[\s\S]*Is a stand free\?/, 'The drawing must show the same checks in the same order');
assert.match(taskBoard, /The page warns, the service decides/i, 'The limit of a column must not depend on a page');
assert.match(taskBoard, /directly above the visible card below it, and the gap says: 2 hidden/i, 'A drop between filtered cards must have one meaning');
assert.match(taskBoard, /The Move button opens a menu of columns and, outside Done, places/i, 'A board must work without dragging');
assert.match(taskBoard, /If the Move button had the focus, it keeps it, also after a refusal/i, 'The focus must not get lost with a moved card');
assert.match(taskBoard, /IndexedDB keeps the board, the waiting moves and unsaved text/i, 'A closed page must not lose a move');
assert.doesNotMatch(taskBoard, /\b(?:jira|trello|tickets?|sprints?|backlog)\b/i, 'The board stands in a workshop, not in a software team');
for (const contract of [
  'Column',
  'Card',
  'Move',
  'BoardState',
  'BoardEvent',
  'MoveReply',
  'TextReply',
  'StreamMessage',
  'BoardService',
]) {
  assert.match(
    taskBoardCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Task board must define ${contract}`,
  );
}
// A refusal names the change it was based on, and an event the move behind it.
assert.match(taskBoardCode, /type MoveReply = \{ change: number \} & \( \/\/ moved: the new one; refused: the last one/, 'The reply to a taken move must name the new change');
assert.match(taskBoardCode, /interface BoardEvent \{[^}]*\bid: string;/, 'An event must name the move behind it');
// A move carries no position and no list.
const taskBoardMove = taskBoardCode.match(/interface Move \{[\s\S]*?\n\}/)[0];
assert.match(taskBoardMove, /before: string \| null;/);
assert.doesNotMatch(taskBoardMove, /position|\[\]/, 'A move must name a card, not a position or a list');
assert.match(taskBoardMove, /null: the end, in Done the top/);
// A rule about new cards needs a way to make them. The page leaves it out and says so.
assert.match(taskBoard, /Left out: [^.]*creating or renaming cards and columns/i);
assert.match(taskBoard, /with the clock; archive is off/i, 'Only moves and texts can wait');
assert.doesNotMatch(taskBoard, /new cards/i, 'The contract has no request for a new card');
// The function on the page runs the story of the page.
const { default: taskBoardTs } = await import('typescript');
const taskBoardJs = taskBoardTs.transpileModule(`${taskBoardCode}\nexport { cardsOf };`, {
  compilerOptions: { target: taskBoardTs.ScriptTarget.ES2022, module: taskBoardTs.ModuleKind.ES2022 },
}).outputText;
const { cardsOf: taskBoardCardsOf } = await import(`data:text/javascript,${encodeURIComponent(taskBoardJs)}`);
const taskBoardCard = (id, column, position, archived = false) => [id, { id, title: id, person: '', column, position, archived }];
const taskBoardState = (bootsArchived, waiting) => ({
  change: 3117,
  columns: [],
  cards: new Map([
    taskBoardCard('veil', 'fitting', 3000),
    taskBoardCard('masks', 'fitting', 1000),
    taskBoardCard('boots', 'fitting', 2000, bootsArchived),
    taskBoardCard('cloak', 'sewing', 1000),
    taskBoardCard('wig', 'done', 2950),
    taskBoardCard('fan', 'done', 2960),
    taskBoardCard('crown', 'done', 3100),
  ]),
  doneFrom: 2960,
  doneTotal: 400,
  waiting,
});
const taskBoardShown = (state, id) => taskBoardCardsOf(state, { id, title: id, byHand: id !== 'done', limit: null, mayDrop: true }).map((card) => card.id);
const taskBoardDrop = { id: 'm1', card: 'cloak', to: 'fitting', before: 'boots', seen: 3117, dropped: new Date(0), reply: null };
assert.deepEqual(taskBoardShown(taskBoardState(false, [taskBoardDrop]), 'fitting'), ['masks', 'cloak', 'boots', 'veil']);
assert.deepEqual(taskBoardShown(taskBoardState(false, [taskBoardDrop]), 'sewing'), []);
assert.deepEqual(taskBoardShown(taskBoardState(true, [taskBoardDrop]), 'fitting'), ['masks', 'cloak', 'veil'], 'The archived boots must still mark the place');
assert.deepEqual(taskBoardShown(taskBoardState(false, [{ ...taskBoardDrop, before: null }]), 'fitting'), ['masks', 'boots', 'veil', 'cloak']);
assert.deepEqual(taskBoardShown(taskBoardState(false, [taskBoardDrop, { ...taskBoardDrop, id: 'm2', to: 'done', before: null }]), 'fitting'), ['masks', 'boots', 'veil']);
assert.deepEqual(taskBoardShown(taskBoardState(false, [{ ...taskBoardDrop, to: 'done', before: null }]), 'done'), ['cloak', 'crown', 'fan'], 'Done has the newest card on top and no card from a part that is not loaded');
// The numbers of the page follow from its assumptions.
assert.equal((60 + 20) * 300, 24_000);
assert.equal(((460 * 2_300) / 1_000_000).toFixed(2), '1.06');
assert.equal((25 * 12) / 60, 5);
assert.equal(80 / 5, 16);
let taskBoardGap = [1000, 2000];
const taskBoardPositions = Array.from({ length: 10 }, () => {
  const middle = (taskBoardGap[0] + taskBoardGap[1]) / 2;
  taskBoardGap = [middle, 2000];
  return middle;
});
assert.deepEqual(taskBoardPositions.slice(0, 2), [1500, 1750]);
assert.equal(taskBoardPositions[9].toFixed(2), '1999.02');
assert.equal((2000 - taskBoardPositions[8]).toFixed(1), '2.0');
assert.equal((2000 - taskBoardPositions[9]).toFixed(2), '0.98');
for (const count of ['24 kB to start', '1.06 MB', '5 changes a minute', 'about 16 busy minutes', '1999.02', '0.98']) {
  assert.ok(taskBoard.includes(count), `Task board must print ${count}`);
}

const parkMap = bundleText('zoomable-map-in-the-browser');
const parkMapContractCode = ['data', 'interfaces']
  .flatMap((section) => read('zoomable-map-in-the-browser', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(parkMap, /on this line only two run/i, 'The limit of running requests is the rule that saves the line');
assert.match(
  parkMap,
  /stops only requests above zoom 9 that have no byte yet: those whose land has left the screen, or whose level is now too fine/i,
  'A stop must also work while zooming out, and must not throw away bytes that are here',
);
assert.match(parkMap, /counts only if its request is still noted for the tile/i, 'A late error of a stopped request must not touch the next one');
assert.match(parkMap, /stays noted until the tile is unpacked/i, 'A tile that is being unpacked must not be asked for again');
assert.match(parkMap, /Once they are here, every gap in the park has a stand-in/i, 'Say when and where the map is never blank');
assert.match(parkMap, /seconds without a map on the first visit/i, 'The first visit has no stand-in');
assert.match(parkMap, /The page itself names the edition, so no tile waits for another call/i, 'The first tile must not wait for the list of closed paths');
assert.match(parkMap, /The next frame draws it once, however many events came/i, 'Events must not draw');
assert.match(parkMap, /captures the pointer when the drag begins/i, 'An early pointer capture takes the clicks from the markers');
assert.match(parkMap, /the other goes on as a drag: nothing jumps, and no tap or flick follows/i, 'The last finger of a pinch must not open a card');
assert.match(parkMap, /clusters do not change during a drag/i, 'Clusters belong to the park and not to the screen');
assert.match(parkMap, /a reply for another level is thrown away/i, 'Late markers must not stand on another zoom level');
assert.match(parkMap, /closed paths every day, so these are not in the tiles/i, 'A saved tile must not decide whether a path is open');
assert.match(parkMap, /Closed paths: Tue 29 Dec, 18:10/, 'The map must say how old the list of closed paths is');
assert.match(parkMap, /Closed paths: not known/, 'The map must say when it has no list of closed paths');
assert.match(parkMap, /A late older list is thrown away/i, 'An old reply must not open a closed path');
assert.match(parkMap, /takes closed paths from the network, and from the cache when that fails/i, 'A cached list must not hide a newer one');
assert.match(parkMap, /what a desk saves stays there/i, 'An area has to be saved on the phone');
assert.match(parkMap, /no byte comes for 3 seconds/i, 'A silent request must not keep its slot');
assert.match(parkMap, /30 seconds, also during a drag, then only after the next touch/i, 'Repeats need a count and an end');
assert.match(parkMap, /seven days of Safari use without a tap or click on the site/i, 'Opening the page does not keep its stored data');
assert.match(parkMap, /a screen reader may keep the arrow keys for itself\. It cannot read a canvas/i, 'The page must be honest about the canvas');
assert.match(parkMap, /search by name over all places and paths/i, 'A list of what is in view cannot find every place');
for (const contract of [
  'View',
  'TileKey',
  'Tile',
  'MapState',
  'Place',
  'Marker',
  'ClosedPaths',
  'PlacesWorker',
  'MapService',
]) {
  assert.match(
    parkMapContractCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `Park map must define ${contract}`,
  );
}
// What the rules for requests need to know has to be in the types.
assert.match(parkMapContractCode, /begun: boolean/, 'A stop depends on the first byte');
assert.match(parkMapContractCode, /tile\(key: TileKey, signal: AbortSignal\): Promise<Response>/, 'Bytes would hide the moment when a reply begins');
assert.match(parkMapContractCode, /closed: ClosedPaths \| null/, 'The list of closed paths can be missing');
// The land under the fingers stays under the fingers, also at the limits of the zoom, and the centre stays in the park.
const parkMapZoomAt = Function(`${parkMapContractCode
  .match(/function zoomAt[\s\S]*?\n\}/)[0]
  .replace('(view: View, from: Pixel, to: Pixel, wish: number): View', '(view, from, to, wish)')}\nreturn zoomAt;`)();
const parkMapLand = (view, pixel) => [
  view.x + (pixel.left - view.width / 2) / (512 * 2 ** view.zoom),
  view.y + (pixel.top - view.height / 2) / (512 * 2 ** view.zoom),
];
const parkMapStart = { x: 0.5334, y: 0.3533, zoom: 9.8, width: 390, height: 700 };
const parkMapFrom = { left: 205, top: 330 };
const parkMapTo = { left: 240, top: 310 };
for (const [wish, zoom] of [[12.1, 12.1], [19, 17], [3, 9]]) {
  const moved = parkMapZoomAt(parkMapStart, parkMapFrom, parkMapTo, wish);
  assert.equal(moved.zoom, zoom);
  parkMapLand(moved, parkMapTo).forEach((value, axis) => {
    assert.ok(Math.abs(value - parkMapLand(parkMapStart, parkMapFrom)[axis]) < 1e-12, 'zoomAt must keep the land under the finger');
  });
}
const parkMapFar = parkMapZoomAt(parkMapStart, { left: 0, top: 0 }, { left: 9_000, top: -9_000 }, 9.8);
assert.deepEqual([parkMapFar.x, parkMapFar.y], [0.5324, 0.3542], 'zoomAt must keep the centre in the park');
// The numbers of the page follow from its assumptions.
const parkMapHut = [
  ((12.05 + 180) / 360) * 2 ** 12,
  ((1 - Math.asinh(Math.tan((46.6 * Math.PI) / 180)) / Math.PI) / 2) * 2 ** 12,
];
assert.deepEqual(parkMapHut.map((value) => value.toFixed(1)), ['2185.1', '1447.3']);
assert.deepEqual(parkMapHut.map((value) => Math.floor(value) >> 2), [546, 361]);
assert.equal((2 ** 0.8).toFixed(2), '1.74');
assert.equal((345 / 70).toFixed(1), '4.9');
assert.equal(Math.log2(345 / 70).toFixed(1), (12.1 - 9.8).toFixed(1));
const parkMapTileKm = (zoom) => (40_075 * Math.cos((46.6 * Math.PI) / 180)) / 2 ** zoom;
assert.equal(Math.round(parkMapTileKm(9)), 54);
assert.equal(parkMapTileKm(14).toFixed(1), '1.7');
const parkMapWorldKm = parkMapTileKm(0);
assert.ok(Math.abs((0.5346 - 0.5324) * parkMapWorldKm - 60) < 2 && Math.abs((0.3542 - 0.3525) * parkMapWorldKm - 45) < 2);
// The pinch: how many tiles the screen touches, with Larch Hut at 205 / 330.
const parkMapTouched = (zoom) => parkMapHut
  .map((value, axis) => [value / 2 ** 12 - ([205, 330][axis] - [195, 350][axis]) / (512 * 2 ** zoom), [195, 350][axis] / (512 * 2 ** zoom)])
  .map(([centre, half]) => Math.floor((centre + half) * 2 ** Math.floor(zoom)) - Math.floor((centre - half) * 2 ** Math.floor(zoom)) + 1)
  .reduce((columns, rows) => columns * rows);
assert.deepEqual([9.8, 10, 11, 12, 12.1].map(parkMapTouched), [4, 4, 2, 6, 4]);
assert.ok(parkMapTouched(10) + parkMapTouched(11) + Math.min(parkMapTouched(12), parkMapTouched(12.1)) >= 10);
assert.equal(2 + parkMapTouched(12.1), 6);
const parkMapScreenKm = (zoom) => [390, 700].map((pixels) => (pixels / 512) * parkMapTileKm(zoom));
assert.deepEqual(parkMapScreenKm(11.2).map(Math.round), [9, 16]);
assert.equal(Math.round((26_000 / (60 * 45)) * parkMapScreenKm(12.1)[0] * parkMapScreenKm(12.1)[1] / 10) * 10, 390);
const parkMapWeakLine = (kilobytes) => (kilobytes * 8) / 1000;
const parkMapPair = 0.3 + parkMapWeakLine(2 * 30);
assert.equal(parkMapPair.toFixed(1), '0.8');
assert.equal((4 * 5 - 2 * 3) * 30, 420);
assert.ok(0.3 / (0.3 + parkMapWeakLine(30)) > 0.5, 'One at a time leaves the line empty for more than half the time');
assert.equal(parkMapWeakLine(30).toFixed(2), '0.24');
// Zoom 10 begins 0.2 of 2.3 levels into a pinch of 0.7 seconds; three pairs follow each other.
assert.equal(((0.2 / 2.3) * 0.7 + 3 * parkMapPair).toFixed(1), '2.4');
assert.equal((0.3 + parkMapWeakLine(6 * 30)).toFixed(1), '1.7');
assert.equal((0.3 + 0.3 + parkMapWeakLine(300) + parkMapPair).toFixed(1), '3.8');
assert.equal((0.3 + parkMapWeakLine((26_000 * 60) / 3 / 1000)).toFixed(1), '4.5');
const parkMapSaved = 4 + 2 + 2 + 6 + 24 + 66;
assert.equal(parkMapSaved, 104);
assert.equal(Math.round(((parkMapSaved + 220 + 858) * 60) / 1000), 71);
assert.equal(Math.round((parkMapSaved * 30) / 1000), 3);
for (const printed of ['54 km', '1.7 km', '104 tiles', '71 MB', '420 kB', '4.5 seconds', '3.8 seconds', '0.8 seconds', '2.4 seconds', '0.5 MB', '60 tiles', '12/2185/1447', '10/546/361', '1.74 times', '390 places']) {
  assert.ok(parkMap.includes(printed), `Park map must print ${printed}`);
}
// The locked page shows these texts to everybody, so they name the topics and not the rules.
const parkMapMeta = read('zoomable-map-in-the-browser', 'meta');
const parkMapEntry = index.find((item) => item.id === 'zoomable-map-in-the-browser');
assert.doesNotMatch(
  JSON.stringify([
    parkMapMeta.description,
    parkMapMeta.seo,
    parkMapMeta.premiumPreview,
    parkMapMeta.practice.candidatePrompt,
    parkMapMeta.practice.constraints,
    parkMapEntry.discovery,
  ]),
  /\b(?:vector|coarser|stands? in|canvas|buttons?|worker|abort\w*|stopped|two at a time|quarter|persistent|edition)\b/i,
  'Public park map texts must not give away the locked rules',
);

const linkShortener = bundleText('link-shortener-front-to-back');
const linkShortenerContractCode = ['data', 'interfaces']
  .flatMap((section) => read('link-shortener-front-to-back', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
for (const [rule, reason] of [
  [/a short address never changes and never passes to another link/i, 'A printed address must keep its link'],
  [/The service does every check itself, because a request can come without the form/i, 'The form alone protects nothing'],
  [/No short address is shown before the service has saved it/i, 'Nobody may print an address that was never saved'],
  [/A request repeated after a lost reply, or while the first one still runs, brings back the same link/i, 'A second try must not make a second link'],
  [/Try again, with the same request id. Any change in the form makes a new id, and perhaps a second link/i, 'A second try must name the first one'],
  [/The service inserts without asking first, because two requests could get the same yes/i, 'Looking first would give one code to two links'],
  [/Capital letters are made small, in a new ending and in each scan/i, 'A printed capital letter must not lead to a 404'],
  [/A scan gets a 302. Each reply of go\.example has the header no-store, so the phone asks again each time/i, 'A phone must ask again at each scan'],
  [/302, with no-store in case a proxy or a default header would keep it/i, 'The header on a 302 needs its reason'],
  [/a browser may keep it for months. A reader who scanned yesterday lands on the old page/i, 'The reason against a permanent redirect must stay'],
  [/gone, probably for good. It may come back, so it needs no-store/i, 'A 410 can be kept by a browser as well'],
  [/For an unknown code. Other caches may keep it, so it needs no-store, too/i, 'A 404 can be kept by a cache'],
  [/Five and a check letter would catch any one wrong letter, but make guessing 28 times easier/i, 'The price of a check letter is guessing, not clashes'],
  [/how often, after 20 years, a wrongly typed code is another link/i, 'The share of wrong codes needs its date'],
  [/one question at a time, they ask for changes since the last reply, and for the minute before it, because a save can become visible late. They take a link only if its version is higher/i, 'A redirect server must not miss a late save or go back to an old target'],
  [/Once an hour, and after each start, they read all links and replace the copy/i, 'A save that is later than a minute must arrive, too'],
  [/Each reply brings the whole list of stopped links and domains, so no stop is missed/i, 'A stop must not wait for the full read'],
  [/they ask LinkService before they reply with 404/i, 'A new link must work at once'],
  [/The service compares and writes in one step/i, 'Two saves at once must not both pass'],
  [/the service refuses it and sends version 5/i, 'A late save must not replace the first one unseen'],
  [/It always says who saved last and when/i, 'A change that was taken back must not go in again without a word'],
  [/If the newest version holds all that this person changed, the form says \\"Saved\\"/i, 'A lost reply to an edit must not look like a conflict'],
  [/it sends the sums with an id, so a repeated send counts once/i, 'A lost reply must not double the scans'],
  [/what one server has not sent: about 125 scans \(25 × 10 ÷ 2\) at the busiest moment, more while the database is down/i, 'The loss of a crash needs its condition'],
  [/None of our servers stores a network address, a cookie or a browser name/i, 'A scan must not leave personal data behind, and the page speaks only for its own servers'],
  [/Below 10 the service says only \\"under 10\\", because a link may be printed for one person/i, 'A small sum can point to one person'],
  [/A reply for an older address is dropped/i, 'A late lookup must not offer a link to another address'],
  [/leaves the address field or presses Enter/i, 'Enter sends the form without leaving the field'],
  [/The message stands under the field. Only Create moves the focus to a wrong field/i, 'A check that pulls the focus back would be a keyboard trap'],
  [/a screen reader reads each message out/i, 'Each message must be announced'],
  [/It never copies by itself after a reply, because Safari can refuse that/i, 'The page must not copy by itself after a reply'],
  [/Only staff create links, and only the owning department or the web team edits them/i, 'The page must say who may edit'],
  [/Readers can report a link on the start page of go\.example, and staff in the list. A report stops nothing by itself/i, 'The page must say who notices a harmful target'],
  [/One stop covers a domain with every host under it. It is a record of its own, so a link that is saved in the same moment is stopped, too/i, 'A stop must reach all hosts and a save that is on its way'],
  [/On a site that many share, the web team stops only the one link/i, 'A stop must not close good links on a shared site'],
  [/After 2 seconds each scan normally gets a 410/i, 'Two seconds are the normal case, not a promise'],
  [/The owner cannot edit a stopped link/i, 'An owner must not open a stopped link'],
  [/Its button asks go\.example again, so the tap counts and a stop still works/i, 'An open page in between must not outlive a stop'],
  [/Anything else, also a stop, gets \\"Try again later\\"/i, 'An unknown code is no 404 while the database is down'],
]) {
  assert.match(linkShortener, rule, reason);
}
assert.doesNotMatch(linkShortener, /tinyurl|bit\.ly|100 million/i, 'The case and its numbers are our own');
for (const contract of ['Person', 'Draft', 'Link', 'Stop', 'Store', 'Problem', 'Reply', 'Edited', 'LinkService']) {
  assert.match(
    linkShortenerContractCode,
    new RegExp('(?:interface|type)\\s+' + contract + '\\b'),
    'Link shortener must define ' + contract,
  );
}
// The database may report either of the two clashes. The request id decides first: else a second try is told "taken" by its own link.
assert.match(linkShortenerContractCode, /both are unique; after any clash it looks for the request id first and returns its link/);
assert.match(linkShortenerContractCode, /insert\(requestId: string, code: string, draft: Draft, by: Person\): Promise<Link \| 'taken'>;/);
// An edit names the version in its form. A stop names none, and it is no state of a link: so no edit can touch it.
assert.match(linkShortenerContractCode, /edit\(code: string, seen: number, next: Pick<Link, 'target' \| 'name' \| 'state'>\)/);
assert.match(linkShortenerContractCode, /state: \{ kind: 'live' \} \| \{ kind: 'ended'; message: string \};/);
assert.match(linkShortenerContractCode, /interface Stop \{ what: \{ code: string \} \| \{ domain: string \}; message: string \}/);
assert.match(linkShortenerContractCode, /web team only\n\s+stop\(stop: Stop\)[^\n]+\n\s+takeBack\(what: Stop\['what'\]\)[^\n]+\n\s+trust\(domain: string\)/);
assert.match(linkShortenerContractCode, /find\(code: string\): Promise<Link \| 'unknown'>;/);
assert.match(linkShortenerContractCode, /scans: number \| 'under 10'/, 'The exact small number must not reach the browser');
// The time is the one of the service, and a parcel of scans has an id.
assert.match(linkShortenerContractCode, /changedSince\(time: string \| 'start'\): Promise<\{ links: Link\[\]; stops: Stop\[\]; trusted: string\[\]; time: string \}>;/);
assert.match(linkShortenerContractCode, /addScans\(id: string, sums: \{ code: string; scans: number \}\[\]\)/);
assert.doesNotMatch(
  /interface Link \{[\s\S]*?\n\}/.exec(linkShortenerContractCode)[0],
  /scans/,
  'Scans stay out of the record, or each one would make a new version',
);
// The function on the page really makes codes: even letters, a new draw after a clash, five draws at most, and one try in small letters for a chosen ending.
const linkShortenerRun = async () => {
  const source = read('link-shortener-front-to-back', 'data').blocks
    .find((block) => block.type === 'code' && /function drawCode/.test(block.code)).code;
  const { shorten, drawCode, LETTERS } = new Function(
    'crypto',
    ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText
      + '\nreturn { shorten, drawCode, LETTERS };',
  )(globalThis.crypto);
  assert.equal(new Set(LETTERS).size, 28);
  assert.doesNotMatch(LETTERS, /[aeioul01]/, 'Letters that look alike or make words stay out');
  assert.match(source, /if \(byte < 252\) code \+= LETTERS\[byte % 28\];/, 'Larger bytes must be drawn again');
  assert.equal(Math.floor(256 / LETTERS.length) * LETTERS.length, 252, 'Each letter must be equally likely');
  for (let round = 0; round < 200; round += 1) assert.match(drawCode(), /^[2-9b-df-hjkmnp-tv-z]{6}$/);
  const store = (clashes) => {
    const codes = [];
    return {
      codes,
      async insert(requestId, code, draft, by) {
        codes.push(code);
        return codes.length > clashes ? { code, requestId, department: by.department } : 'taken';
      },
    };
  };
  const draft = { target: 'https://pool.example/', name: 'Pool', ending: '' };
  const by = { name: 'Mara', department: 'press' };
  const lucky = store(4);
  const link = await shorten('r1', draft, by, lucky);
  assert.equal(link.code, lucky.codes[4]);
  assert.equal(link.requestId, 'r1');
  assert.equal(link.department, 'press');
  const full = store(5);
  assert.equal(await shorten('r2', draft, by, full), 'no-free-code');
  assert.equal(full.codes.length, 5);
  const chosen = store(9);
  assert.equal(await shorten('r3', { ...draft, ending: 'Swimming' }, by, chosen), 'taken');
  assert.deepEqual(chosen.codes, ['swimming']);
};
await linkShortenerRun();
// The numbers of the page follow from its assumptions.
const linkShortenerLinks = 30 * 250 * 20;
assert.equal(linkShortenerLinks, 150_000);
assert.equal((28 ** 6).toLocaleString('en-US'), '481,890,304');
assert.equal(Math.round(28 ** 6 / linkShortenerLinks).toLocaleString('en-US'), '3,213');
assert.equal(Math.round(28 ** 5 / linkShortenerLinks), 115);
assert.equal(Math.round(linkShortenerLinks ** 2 / 2 / 28 ** 6), 23);
assert.equal(28 ** 6 / 28 ** 5, 28);
assert.equal(linkShortenerLinks * 200 / 1_000_000, 30);
assert.equal(15_000 / 600, 25);
assert.equal((25 * 10) / 2, 125);
for (const count of ['150,000', '481,890,304', '1 in 3,213', '1 in 115', 'About 23 clashes', '28 times easier', '30 MB', '25 scans a second on average', 'about 125 scans']) {
  assert.ok(linkShortener.includes(count), 'Link shortener must print ' + count);
}
// The locked page shows these texts to everybody, so they name the topics and not the rules.
const linkShortenerMeta = read('link-shortener-front-to-back', 'meta');
const linkShortenerEntry = index.find((item) => item.id === 'link-shortener-front-to-back');
assert.doesNotMatch(
  JSON.stringify([
    linkShortenerMeta.description,
    linkShortenerMeta.premiumPreview,
    linkShortenerMeta.practice.candidatePrompt,
    linkShortenerMeta.practice.constraints,
    linkShortenerEntry.discovery,
  ]),
  /\b(?:30[1278]|410|no-store|random\w*|unique index|request id|versions?|six letters|in memory|web team)\b/i,
  'Public link shortener texts must not give away the locked rules',
);

const sharedText = bundleText('shared-text-editor');
const sharedTextCode = ['data', 'interfaces']
  .flatMap((section) => read('shared-text-editor', section).blocks)
  .filter((block) => block.type === 'code' && block.language === 'typescript')
  .map((block) => block.code)
  .join('\n');
assert.match(sharedText, /HTML is never stored and never sent/i, 'The text must stay data');
assert.match(sharedText, /cannot be cancelled and gets its own way/i, 'An input method cannot be cancelled in beforeinput');
assert.match(sharedText, /does not draw this block before compositionend/i, 'Nothing may draw a block while an input method is inside a word');
assert.match(sharedText, /each step moves over it, and it moves over the step/i, 'Each own step has to meet the foreign change as it is after the step before');
assert.match(sharedText, /the opposite of your own one, moved over everything that came later/i, 'Undo must not touch the work of others');
assert.match(sharedText, /Until a change has its number, its entry is worked out anew with each arrival/i, 'Words that two people deleted must not return twice');
assert.match(sharedText, /Only the letters that Oscar saw go; Tom's word stays/i, 'A deletion must not take a word that its author never saw');
assert.match(sharedText, /so no outside HTML reaches the page/i, 'Pasted code must not run');
assert.match(sharedText, /again with the same id. The service takes an id once, and answers each time with its number/i, 'A repeated change must count once and get its answer');
assert.match(sharedText, /the tab's id and counter, the confirmed text with its number, the change on its way/i, 'After a reload no id may be used twice, and the tie must not change');
assert.match(sharedText, /applies only the next number, skips older ones, asks again after a gap, and knows its own change by the id/i, 'An answer that comes twice or not at all must not change the text');
assert.match(sharedText, /each change must have met the letters that its writer saw/i, 'Equal texts alone do not show a wrong rule');
assert.match(sharedText, /asks the later of the two to choose/i, 'Only the browser with the higher number can see the clash');
assert.match(sharedText, /All changes stay/i, 'A change from an old number needs every change after it');
assert.match(sharedText, /The service stores a change before it sends it/i, 'A number must not be given twice');
assert.match(sharedText, /The order of the tab ids decides/i, 'One person can type in two tabs');
assert.match(sharedText, /After Tom's word the entry says 30,433/, 'The undo entry moves with the text');
assert.match(sharedText, /Then: delete the s, now at 13[^]{0,40}Now at 15/, 'The second own step meets the change as it is after the first');
assert.match(sharedText, /Moves her steps, typing joined, over/i, 'A long list must not be played change by change');
assert.match(sharedText, /While a person types or moves the caret, the status line keeps silent/i, 'Others must not drown a screen reader');
for (const contract of ['Mark', 'Span', 'BlockEnd', 'Block', 'Play', 'Step', 'Thread', 'Change', 'Move', 'Accepted', 'Caret', 'Editor', 'ToService', 'FromService']) {
  assert.match(
    sharedTextCode,
    new RegExp(`(?:interface|type)\\s+${contract}\\b`),
    `The shared text editor must define ${contract}`,
  );
}
// A change names the text in which its places count, the service sets the name, and a comment is a mark, not a range.
assert.doesNotMatch(sharedTextCode.match(/interface Change \{[\s\S]*?\n\}/)[0], /author/, 'A browser must not choose the name');
assert.match(sharedTextCode, /anchor: number;\n\s+head: number;/, 'A selection needs its direction');
assert.match(sharedTextCode, /base: number;/);
assert.match(sharedTextCode, /kind: 'answer'; thread: string/, 'An answer is a step of its own: sending the whole thread would lose the answer of somebody else');
assert.match(sharedTextCode, /set: Partial<BlockEnd>/, 'Speaker and kind can be changed by two people at once');
assert.match(sharedTextCode, /type Move = [^;]*\) => \{ later: Step\[\]; earlier: Step\[\] \};/, 'A deletion can become two steps, and both sides have to move');
assert.match(sharedTextCode, /`comment:\$\{string\}`/);
const sharedTextThread = sharedTextCode.match(/interface Thread \{[\s\S]*?\n\}/)[0];
assert.doesNotMatch(sharedTextThread, /\b(?:from|to|at): number/, 'A thread must not carry places: they would grow old');
// The word with two edits, worked out again.
const sharedTextLine = 'Old boats creaking.';
const withRow = `${sharedTextLine.slice(0, 4)}row${sharedTextLine.slice(4)}`;
const without = (text, place) => text.slice(0, place) + text.slice(place + 1);
assert.equal(sharedTextLine[8], 's');
assert.equal(without(sharedTextLine, 8), 'Old boat creaking.');
assert.equal(without(withRow, 8), 'Old rowbats creaking.');
assert.equal(without(withRow, 8 + 3), 'Old rowboat creaking.');
// Two waiting steps and one foreign change, worked out again.
const sharedTextFog = `Fog. ${sharedTextLine}`;
assert.equal(sharedTextFog[13], 's');
assert.equal(10 + 'Fog. '.length, 15);
const sharedTextMet = without(sharedTextFog, 13);
assert.equal(`${sharedTextMet.slice(0, 14)}softly ${sharedTextMet.slice(14)}`, 'Fog. Old boat softly creaking.');
const sharedTextAll = `${sharedTextFog.slice(0, 15)}softly ${sharedTextFog.slice(15)}`;
assert.equal(sharedTextAll[13 + 'softly '.length], 'y');
// The places of the bold sentence, and the numbers of the evening.
const sharedTextPlaces = { from: 30_412, to: 30_449 };
assert.equal('Close the hatch, the water is rising.'.length, sharedTextPlaces.to - sharedTextPlaces.from);
assert.equal(', the water is rising'.length, 21);
assert.equal(sharedTextPlaces.from + 'heavy '.length, 30_418);
assert.equal(sharedTextPlaces.to - 21 + 6, 30_434);
assert.equal(sharedTextPlaces.from + 'Close the hatch'.length + 6, 30_433);
assert.equal(90 * 150 * 6, 81_000);
assert.equal(90 * 150 / 15, 900);
assert.equal(5 * 14_400 / 4 * 2, 36_000);
assert.equal(36_000 * 150 / 1_000_000, 5.4);
assert.equal(200 * 150, 30_000);
assert.equal(4 * 7_200 / 4 * 2, 14_400);
for (const count of ['Old rowbats creaking.', 'Old rowboat creaking.', '81,000 letters, 900 blocks', '36,000 changes', '5.4 MB', '30 kB', '30,418 to 30,434', '30,433', '14,400 changes', 'Fog. Old boat softly creaking.']) {
  assert.ok(sharedText.includes(count), `The shared text editor must print ${count}`);
}
// The locked page shows these texts to everybody, so they name the topics and not the rules.
const sharedTextMeta = read('shared-text-editor', 'meta');
const sharedTextEntry = index.find((item) => item.id === 'shared-text-editor');
assert.doesNotMatch(
  JSON.stringify([
    sharedTextMeta.description,
    sharedTextMeta.seo,
    sharedTextMeta.premiumPreview,
    sharedTextMeta.practice.candidatePrompt,
    sharedTextMeta.practice.constraints,
    sharedTextEntry.discovery,
  ]),
  /\b(?:moved?|opposite|numbered|marks?|blocks?|beforeinput|DOMParser|IndexedDB|ids?|text nodes?|Without a passage)\b/i,
  'Public texts of the shared text editor must not give away the locked rules',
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
