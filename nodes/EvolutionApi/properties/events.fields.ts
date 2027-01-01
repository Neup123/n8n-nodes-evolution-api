import { INodeProperties } from 'n8n-workflow';

// Events Fields
export const eventsFields: INodeProperties[] = [
	// Webhook Fields
	{
		displayName: 'Instance Name',
		name: 'instanceName',
		type: 'string',
		default: '',
		required: true,
		description: 'Enter the name of the instance that will send the message',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['webhook'],
			},
		},
	},
	{
		displayName: 'What Do You Want To Do',
		name: 'resourceForWebhook',
		type: 'options',
		options: [
			{
				name: 'Set Webhook',
				value: 'setWebhook',
			},
			{
				name: 'Check Webhook',
				value: 'findWebhook',
			},
		],
		default: 'setWebhook',
		description: 'Choose between setting a new webhook or checking the webhook',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['webhook'],
			},
		},
	},
	{
		displayName: 'Enable Webhook',
		name: 'enabled',
		type: 'boolean',
		default: true,
		description: 'Whether to enable or disable integration with Webhook',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['webhook'],
				resourceForWebhook: ['setWebhook'],
			},
		},
	},
	{
		displayName: 'Webhook URL',
		name: 'webhookUrl',
		type: 'string',
		default: '',
		description: 'Enter the URL that will receive Webhook events',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['webhook'],
				resourceForWebhook: ['setWebhook'],
			},
		},
	},
	{
		displayName: 'Webhook By Events',
		name: 'webhookByEvents',
		type: 'boolean',
		default: false,
		description:
			'Whether to create a route for each event by appending the event name to the end of the URL',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['webhook'],
				resourceForWebhook: ['setWebhook'],
			},
		},
	},
	{
		displayName: 'Base64 In Webhook',
		name: 'webhookBase64',
		type: 'boolean',
		default: false,
		description: 'Whether to send media data in base64 format in the webhook',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['webhook'],
				resourceForWebhook: ['setWebhook'],
			},
		},
	},
	{
		displayName: 'Events',
		name: 'webhookEvents',
		type: 'multiOptions',
		description: 'Selected events may include account or contact information; use a trusted destination. Empty-selection behavior depends on the server.',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['webhook'],
				resourceForWebhook: ['setWebhook'],
			},
		},
		default: [],
		options: [
			{
				name: 'APPLICATION_STARTUP',
				value: 'APPLICATION_STARTUP',
			},
			{
				name: 'BLOCKLIST_SET',
				value: 'BLOCKLIST_SET',
			},
			{
				name: 'BLOCKLIST_UPDATE',
				value: 'BLOCKLIST_UPDATE',
			},
			{
				name: 'CALL',
				value: 'CALL',
			},
			{
				name: 'CHATS_DELETE',
				value: 'CHATS_DELETE',
			},
			{
				name: 'CHATS_LOCK',
				value: 'CHATS_LOCK',
			},
			{
				name: 'CHATS_SET',
				value: 'CHATS_SET',
			},
			{
				name: 'CHATS_UPDATE',
				value: 'CHATS_UPDATE',
			},
			{
				name: 'CHATS_UPSERT',
				value: 'CHATS_UPSERT',
			},
			{
				name: 'CONNECTION_UPDATE',
				value: 'CONNECTION_UPDATE',
			},
			{
				name: 'CONTACTS_SET',
				value: 'CONTACTS_SET',
			},
			{
				name: 'CONTACTS_UPDATE',
				value: 'CONTACTS_UPDATE',
			},
			{
				name: 'CONTACTS_UPSERT',
				value: 'CONTACTS_UPSERT',
			},
			{
				name: 'GROUP_JOIN_REQUEST',
				value: 'GROUP_JOIN_REQUEST',
			},
			{
				name: 'GROUP_MEMBER_TAG_UPDATE',
				value: 'GROUP_MEMBER_TAG_UPDATE',
			},
			{
				name: 'GROUP_PARTICIPANTS_UPDATE',
				value: 'GROUP_PARTICIPANTS_UPDATE',
			},
			{
				name: 'GROUP_UPDATE',
				value: 'GROUP_UPDATE',
			},
			{
				name: 'GROUPS_UPDATE',
				value: 'GROUPS_UPDATE',
			},
			{
				name: 'GROUPS_UPSERT',
				value: 'GROUPS_UPSERT',
			},
			{
				name: 'LABELS_ASSOCIATION',
				value: 'LABELS_ASSOCIATION',
			},
			{
				name: 'LABELS_EDIT',
				value: 'LABELS_EDIT',
			},
			{
				name: 'INSTANCE_CREATE',
				value: 'INSTANCE_CREATE',
			},
			{
				name: 'INSTANCE_DELETE',
				value: 'INSTANCE_DELETE',
			},
			{
				name: 'LID_MAPPING_UPDATE',
				value: 'LID_MAPPING_UPDATE',
			},
			{
				name: 'MESSAGES_DELETE',
				value: 'MESSAGES_DELETE',
			},
			{
				name: 'MESSAGES_EDITED',
				value: 'MESSAGES_EDITED',
			},
			{
				name: 'MESSAGES_MEDIA_UPDATE',
				value: 'MESSAGES_MEDIA_UPDATE',
			},
			{
				name: 'MESSAGES_REACTION',
				value: 'MESSAGES_REACTION',
			},
			{
				name: 'MESSAGING_HISTORY_STATUS',
				value: 'MESSAGING_HISTORY_STATUS',
			},
			{
				name: 'MESSAGE_CAPPING_UPDATE',
				value: 'MESSAGE_CAPPING_UPDATE',
			},
			{
				name: 'MESSAGES_SET',
				value: 'MESSAGES_SET',
			},
			{
				name: 'MESSAGE_RECEIPT_UPDATE',
				value: 'MESSAGE_RECEIPT_UPDATE',
			},
			{
				name: 'MESSAGES_UPDATE',
				value: 'MESSAGES_UPDATE',
			},
			{
				name: 'MESSAGES_UPSERT',
				value: 'MESSAGES_UPSERT',
			},
			{
				name: 'NEWSLETTER_PARTICIPANTS_UPDATE',
				value: 'NEWSLETTER_PARTICIPANTS_UPDATE',
			},
			{
				name: 'NEWSLETTER_REACTION',
				value: 'NEWSLETTER_REACTION',
			},
			{
				name: 'NEWSLETTER_SETTINGS_UPDATE',
				value: 'NEWSLETTER_SETTINGS_UPDATE',
			},
			{
				name: 'NEWSLETTER_VIEW',
				value: 'NEWSLETTER_VIEW',
			},
			{
				name: 'LOGOUT_INSTANCE',
				value: 'LOGOUT_INSTANCE',
			},
			{
				name: 'PRESENCE_UPDATE',
				value: 'PRESENCE_UPDATE',
			},
			{
				name: 'QRCODE_UPDATED',
				value: 'QRCODE_UPDATED',
			},
			{
				name: 'SEND_MESSAGE_UPDATE',
				value: 'SEND_MESSAGE_UPDATE',
			},
			{
				name: 'REMOVE_INSTANCE',
				value: 'REMOVE_INSTANCE',
			},
			{
				name: 'SEND_MESSAGE',
				value: 'SEND_MESSAGE',
			},
			{
				name: 'TYPEBOT_CHANGE_STATUS',
				value: 'TYPEBOT_CHANGE_STATUS',
			},
			{
				name: 'SETTINGS_UPDATE',
				value: 'SETTINGS_UPDATE',
			},
			{
				name: 'STATUS_INSTANCE',
				value: 'STATUS_INSTANCE',
			},
			{
				name: 'TYPEBOT_START',
				value: 'TYPEBOT_START',
			},
		],
	},

	// RabbitMQ Fields
	{
		displayName: 'Instance Name',
		name: 'instanceName',
		type: 'string',
		default: '',
		required: true,
		description: 'Enter the name of the instance that will send the message',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['rabbitmq'],
			},
		},
	},
	{
		displayName: 'What Do You Want To Do',
		name: 'resourceForRabbitMQ',
		type: 'options',
		options: [
			{
				name: 'Set RabbitMQ',
				value: 'setRabbitMQ',
			},
			{
				name: 'Check RabbitMQ',
				value: 'findRabbitMQ',
			},
		],
		default: 'setRabbitMQ',
		description: 'Choose between enabling/disabling RabbitMQ or checking RabbitMQ',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['rabbitmq'],
			},
		},
	},
	{
		displayName: 'Enable RabbitMQ',
		name: 'enabled',
		type: 'boolean',
		default: true,
		description: 'Whether to enable or disable integration with RabbitMQ',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['rabbitmq'],
				resourceForRabbitMQ: ['setRabbitMQ'],
			},
		},
	},
	{
		displayName: 'Events',
		name: 'rabbitMQEvents',
		type: 'multiOptions',
		description: 'Selected events may include account or contact information; use a trusted destination. Empty-selection behavior depends on the server.',
		displayOptions: {
			show: {
				resource: ['events-api'],
				operation: ['rabbitmq'],
				resourceForRabbitMQ: ['setRabbitMQ'],
			},
		},
		default: [],
		options: [
			{
				name: 'APPLICATION_STARTUP',
				value: 'APPLICATION_STARTUP',
			},
			{
				name: 'BLOCKLIST_SET',
				value: 'BLOCKLIST_SET',
			},
			{
				name: 'BLOCKLIST_UPDATE',
				value: 'BLOCKLIST_UPDATE',
			},
			{
				name: 'CALL',
				value: 'CALL',
			},
			{
				name: 'CHATS_DELETE',
				value: 'CHATS_DELETE',
			},
			{
				name: 'CHATS_LOCK',
				value: 'CHATS_LOCK',
			},
			{
				name: 'CHATS_SET',
				value: 'CHATS_SET',
			},
			{
				name: 'CHATS_UPDATE',
				value: 'CHATS_UPDATE',
			},
			{
				name: 'CHATS_UPSERT',
				value: 'CHATS_UPSERT',
			},
			{
				name: 'CONNECTION_UPDATE',
				value: 'CONNECTION_UPDATE',
			},
			{
				name: 'CONTACTS_SET',
				value: 'CONTACTS_SET',
			},
			{
				name: 'CONTACTS_UPDATE',
				value: 'CONTACTS_UPDATE',
			},
			{
				name: 'CONTACTS_UPSERT',
				value: 'CONTACTS_UPSERT',
			},
			{
				name: 'GROUP_JOIN_REQUEST',
				value: 'GROUP_JOIN_REQUEST',
			},
			{
				name: 'GROUP_MEMBER_TAG_UPDATE',
				value: 'GROUP_MEMBER_TAG_UPDATE',
			},
			{
				name: 'GROUP_PARTICIPANTS_UPDATE',
				value: 'GROUP_PARTICIPANTS_UPDATE',
			},
			{
				name: 'GROUP_UPDATE',
				value: 'GROUP_UPDATE',
			},
			{
				name: 'GROUPS_UPDATE',
				value: 'GROUPS_UPDATE',
			},
			{
				name: 'GROUPS_UPSERT',
				value: 'GROUPS_UPSERT',
			},
			{
				name: 'LABELS_ASSOCIATION',
				value: 'LABELS_ASSOCIATION',
			},
			{
				name: 'LABELS_EDIT',
				value: 'LABELS_EDIT',
			},
			{
				name: 'INSTANCE_CREATE',
				value: 'INSTANCE_CREATE',
			},
			{
				name: 'INSTANCE_DELETE',
				value: 'INSTANCE_DELETE',
			},
			{
				name: 'LID_MAPPING_UPDATE',
				value: 'LID_MAPPING_UPDATE',
			},
			{
				name: 'MESSAGES_DELETE',
				value: 'MESSAGES_DELETE',
			},
			{
				name: 'MESSAGES_EDITED',
				value: 'MESSAGES_EDITED',
			},
			{
				name: 'MESSAGES_MEDIA_UPDATE',
				value: 'MESSAGES_MEDIA_UPDATE',
			},
			{
				name: 'MESSAGES_REACTION',
				value: 'MESSAGES_REACTION',
			},
			{
				name: 'MESSAGING_HISTORY_STATUS',
				value: 'MESSAGING_HISTORY_STATUS',
			},
			{
				name: 'MESSAGE_CAPPING_UPDATE',
				value: 'MESSAGE_CAPPING_UPDATE',
			},
			{
				name: 'MESSAGES_SET',
				value: 'MESSAGES_SET',
			},
			{
				name: 'MESSAGE_RECEIPT_UPDATE',
				value: 'MESSAGE_RECEIPT_UPDATE',
			},
			{
				name: 'MESSAGES_UPDATE',
				value: 'MESSAGES_UPDATE',
			},
			{
				name: 'MESSAGES_UPSERT',
				value: 'MESSAGES_UPSERT',
			},
			{
				name: 'NEWSLETTER_PARTICIPANTS_UPDATE',
				value: 'NEWSLETTER_PARTICIPANTS_UPDATE',
			},
			{
				name: 'NEWSLETTER_REACTION',
				value: 'NEWSLETTER_REACTION',
			},
			{
				name: 'NEWSLETTER_SETTINGS_UPDATE',
				value: 'NEWSLETTER_SETTINGS_UPDATE',
			},
			{
				name: 'NEWSLETTER_VIEW',
				value: 'NEWSLETTER_VIEW',
			},
			{
				name: 'LOGOUT_INSTANCE',
				value: 'LOGOUT_INSTANCE',
			},
			{
				name: 'PRESENCE_UPDATE',
				value: 'PRESENCE_UPDATE',
			},
			{
				name: 'QRCODE_UPDATED',
				value: 'QRCODE_UPDATED',
			},
			{
				name: 'SEND_MESSAGE_UPDATE',
				value: 'SEND_MESSAGE_UPDATE',
			},
			{
				name: 'REMOVE_INSTANCE',
				value: 'REMOVE_INSTANCE',
			},
			{
				name: 'SEND_MESSAGE',
				value: 'SEND_MESSAGE',
			},
			{
				name: 'TYPEBOT_CHANGE_STATUS',
				value: 'TYPEBOT_CHANGE_STATUS',
			},
			{
				name: 'SETTINGS_UPDATE',
				value: 'SETTINGS_UPDATE',
			},
			{
				name: 'STATUS_INSTANCE',
				value: 'STATUS_INSTANCE',
			},
			{
				name: 'TYPEBOT_START',
				value: 'TYPEBOT_START',
			},
		],
	},
];
