import { INodeProperties } from 'n8n-workflow';

import { BAILEYS_METHOD_METADATA } from './baileys.metadata';
import { baileysResourceByGroup } from './baileys.operations';

type ParameterDefinition = {
	name: string;
	required: boolean;
	rest: boolean;
	schema: {
		type?: string;
		enum?: readonly (string | number)[];
		description?: string;
	};
};

export function baileysParameterFieldName(method: string, parameter: string) {
	return `baileys_${method}_${parameter}`;
}

// Newly introduced optional fields must never be injected into a saved RC14 workflow.
const stableExplicitFields = new Set([
	baileysParameterFieldName('sendRetryRequest', 'statusSessionMode'),
	baileysParameterFieldName('sendRetryRequest', 'decodedStatusKind'),
	baileysParameterFieldName('sendReceipt', 'receiptClass'),
	baileysParameterFieldName('groupCreate', 'options'),
]);

export function isStableExplicitField(fieldName: string) {
	return stableExplicitFields.has(fieldName);
}

function titleCase(value: string) {
	return value
		.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
		.replace(/^./, (character) => character.toUpperCase());
}

const parameterLabels: Record<string, string> = {
	jid: 'WhatsApp JID',
	id: 'WhatsApp JID',
	to: 'Recipient JID',
	participants: 'Participant JIDs',
	participant: 'Participant JID',
	groupJid: 'Group JID',
	parentCommunityJid: 'Parent Community JID',
	newsletterJid: 'Newsletter JID',
	messageId: 'Message ID',
	messageIds: 'Message IDs',
	profilePicture: 'Profile Picture',
};

function parameterDescription(method: string, parameter: ParameterDefinition) {
	const name = parameter.name;
	if (method === 'getCatalog' && name === 'options')
		return 'Enter JSON with optional jid (business owner PN or LID), limit, and opaque cursor. Omit jid for your own business catalog. Returned products include all images on Evolution 5.6.3+.';
	if ((method === 'productCreate' && name === 'create') || (method === 'productUpdate' && name === 'update'))
		return 'Required JSON: name, description, images array. Optional price and currency must be supplied together; omit both for a no-price product (hasPrice false). isHidden defaults to false on create and update; explicitly set true to request hidden visibility. For updates, include the complete ordered list: retain original URLs as {url: ...}, add new image bytes as {$base64: ...}, omit the old image to remove it. Preserve all other desired fields.';
	if (method === 'productDelete' && name === 'productIds')
		return 'Exact catalog product IDs to delete. Verify the returned deleted count; do not retry an uncertain write automatically.';
	if (method === 'fetchPrivacySettings' && name === 'force')
		return 'Whether to bypass Baileys in-memory privacy state. Leave disabled for normal behavior.';
	if (method === 'groupFetchAllParticipating' && name === 'includeParticipants')
		return 'Whether every group should include its participant array. Disable for a compact all-groups response.';
	if (
		method.startsWith('community') &&
		['jid', 'communityJid', 'parentCommunityJid'].includes(name)
	) {
		return 'Parent community JID ending in @g.us. A regular group or subgroup JID is not accepted unless the operation explicitly says otherwise';
	}
	if (method.startsWith('group') && ['jid', 'id', 'groupJid'].includes(name)) {
		return 'WhatsApp group JID ending in @g.us';
	}
	if (['jid', 'id', 'to'].includes(name))
		return 'Full WhatsApp address, for example 15551234567@s.whatsapp.net or 120363000000000000@g.us.';
	if (/participants?/i.test(name))
		return 'Add one WhatsApp JID per value. Both @s.whatsapp.net and @lid participant identifiers are accepted.';
	if (/inviteCode/i.test(name))
		return 'Invite code only, without the https://chat.whatsapp.com/ URL prefix.';
	if (/messageId/i.test(name)) return 'WhatsApp message identifier from the message key.';
	if (name === 'action') return `Action to perform when running ${titleCase(method)}.`;
	if (name === 'content')
		return 'Baileys message content. Use the JSON structure for the message type you want to send.';
	if (name === 'options')
		return 'Optional Baileys settings for this operation. Only include properties you need to override.';
	if (name === 'subject') return 'Name shown to WhatsApp users.';
	if (name === 'description') return 'Description shown in WhatsApp.';
	return parameter.schema.description &&
		!/^(string|number|boolean|any)(\[\])?$/.test(parameter.schema.description)
		? parameter.schema.description
		: `${titleCase(name)} used by ${titleCase(method)}.`;
}

function parameterLabel(method: string, name: string) {
	if (
		method.startsWith('community') &&
		['jid', 'communityJid', 'parentCommunityJid'].includes(name)
	) {
		return name === 'parentCommunityJid' ? 'Parent Community JID' : 'Community JID';
	}
	if (method.startsWith('group') && ['jid', 'id', 'groupJid'].includes(name)) return 'Group JID';
	return parameterLabels[name] ?? titleCase(name);
}

function parameterField(method: string, parameter: ParameterDefinition): INodeProperties {
	const explicit = isStableExplicitField(baileysParameterFieldName(method, parameter.name));
	const common = {
		displayName: parameterLabel(method, parameter.name),
		name: baileysParameterFieldName(method, parameter.name),
		required: parameter.required,
		description: parameterDescription(method, parameter),
		displayOptions: {
			show: {
				resource: [
					baileysResourceByGroup[
						BAILEYS_METHOD_METADATA[method as keyof typeof BAILEYS_METHOD_METADATA].group
					],
				],
				operation: [method],
			},
		},
	};

	if (parameter.schema.enum?.length) {
		return {
			...common,
			type: 'options',
			options: [
				...(explicit ? [{ name: 'Use Server Default', value: '' }] : []),
				...parameter.schema.enum.map((value) => ({ name: String(value), value })),
			],
			default: explicit ? '' : parameter.schema.enum[0],
		};
	}

	if (parameter.schema.type === 'string') return { ...common, type: 'string', default: '' };
	if (parameter.schema.type === 'number' || parameter.schema.type === 'integer') {
		return { ...common, type: 'number', default: 0 };
	}
	if (parameter.schema.type === 'boolean') return { ...common, type: 'boolean', default: false };
	if (parameter.schema.type === 'array' && (parameter.schema as any).items?.type === 'string') {
		return { ...common, type: 'string', typeOptions: { multipleValues: true }, default: [] };
	}

	return {
		...common,
		type: 'json',
		default: parameter.schema.type === 'array' || parameter.rest ? '[]' : '{}',
	};
}

const typedParameterFields = Object.entries(BAILEYS_METHOD_METADATA).flatMap(
	([method, definition]) =>
		definition.parameters.map((parameter) => parameterField(method, parameter)),
);

export const baileysFields: INodeProperties[] = [
	{
		displayName: 'Force Live WhatsApp Read',
		name: 'live',
		type: 'boolean',
		default: false,
		description: 'Whether to bypass the Evolution API local snapshot and query WhatsApp now',
		displayOptions: {
			show: {
				resource: [...Object.values(baileysResourceByGroup)],
				operation: [
					'communityMetadata',
					'communityFetchLinkedGroups',
					'communityRequestParticipantsList',
					'communityInviteCode',
					'communityGetInviteInfo',
					'communityFetchAllParticipating',
					'getOrderDetails',
					'getCatalog',
					'getCollections',
					'fetchPrivacySettings',
					'newsletterSubscribers',
					'newsletterMetadata',
					'newsletterFetchMessages',
					'newsletterAdminCount',
					'groupMetadata',
					'groupRequestParticipantsList',
					'groupInviteCode',
					'groupGetInviteInfo',
					'groupFetchAllParticipating',
					'getBotListV2',
					'fetchBlocklist',
					'fetchStatus',
					'fetchDisappearingDuration',
					'getBusinessProfile',
					'fetchAccountReachoutTimelock',
					'fetchNewChatMessageCap',
				],
			},
		},
	},
	{
		displayName: 'Instance Name',
		name: 'instanceName',
		type: 'string',
		default: '',
		required: true,
		description:
			'Name of the connected Evolution API instance that will perform this WhatsApp operation',
		displayOptions: {
			show: {
				resource: [...Object.values(baileysResourceByGroup)],
			},
		},
	},
	...typedParameterFields,
];
