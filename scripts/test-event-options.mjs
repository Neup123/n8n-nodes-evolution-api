import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { eventsFields } = require('../dist/nodes/EvolutionApi/properties/events.fields.js');
for (const name of ['webhookEvents', 'rabbitMQEvents']) {
  const field = eventsFields.find(item => item.name === name);
  assert.deepEqual(field.default, []);
  assert.match(field.description, /trusted destination/);
  assert.match(field.description, /Empty-selection/);
  const values = field.options.map(option => option.value);
  for (const event of ['GROUP_JOIN_REQUEST','LID_MAPPING_UPDATE','MESSAGES_EDITED','MESSAGE_RECEIPT_UPDATE','MESSAGES_UPDATE','GROUPS_UPDATE','GROUP_MEMBER_TAG_UPDATE','MESSAGES_MEDIA_UPDATE','MESSAGES_REACTION','MESSAGING_HISTORY_STATUS','MESSAGE_CAPPING_UPDATE','SEND_MESSAGE_UPDATE','BLOCKLIST_SET','BLOCKLIST_UPDATE','CHATS_LOCK','NEWSLETTER_PARTICIPANTS_UPDATE','NEWSLETTER_REACTION','NEWSLETTER_SETTINGS_UPDATE','NEWSLETTER_VIEW','SETTINGS_UPDATE','APPLICATION_STARTUP','INSTANCE_CREATE','INSTANCE_DELETE','LOGOUT_INSTANCE','REMOVE_INSTANCE','STATUS_INSTANCE']) assert.equal(values.filter(value => value === event).length, 1, `${name}: ${event}`);
}
console.log('event options smoke passed');
