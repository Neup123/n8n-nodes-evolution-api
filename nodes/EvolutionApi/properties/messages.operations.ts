import { INodeProperties } from 'n8n-workflow';

// Options for the messages-api (Messages)
export const messagesOperationsOptions: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: ['messages-api'], // Resource Value
		},
	},
	options: [
		{ name: 'Mark Archived Messages Read', action: 'Mark archived messages read', description: 'Send read receipts for eligible stored messages', value: 'read-stored-messages' },
		{ name: 'Vote on Archived Poll', action: 'Vote on archived poll', description: 'Vote on an eligible stored incoming poll', value: 'vote-stored-poll' },
		{ name: 'Get Archived Message Evidence', action: 'Get archived message evidence', description: 'Read bounded stored message identity and playback evidence', value: 'get-message-evidence' },
		{ name: 'Mark Archived Message Played', action: 'Mark archived message played', description: 'Send a played receipt for one eligible stored incoming message', value: 'mark-stored-played' },
		{ name: 'Get Default Disappearing Mode', action: 'Get default disappearing mode', description: 'Read the observed account default timer', value: 'get-default-disappearing-mode' },
		{ name: 'Get New Chat Thread Cap', action: 'Get new chat thread cap', description: 'Read observed account thread cap facts', value: 'get-new-chat-thread-cap' },
		{ name: 'Get Group Metadata Batch', action: 'Get group metadata batch', description: 'Read verified metadata for selected groups', value: 'get-group-metadata-batch' },
		{ name: 'Get Community Subgroup Counts', action: 'Get community subgroup counts', description: 'Read observed subgroup counts for a verified community', value: 'get-community-subgroup-counts' },
		{ name: 'Get Privacy Exceptions', action: 'Get privacy exceptions', description: 'Read observed account privacy exception identifiers', value: 'get-privacy-exceptions' },
		{ name: 'Get Observed Status Mutes', action: 'Get observed status mutes', description: 'Read locally observed status mute changes', value: 'get-observed-status-mutes' },
		{
			name: 'Get Interactive Response',
			action: 'Get interactive response',
			description: 'Read bounded interactive response evidence from the local message archive',
			value: 'get-interactive-response',
		},
		// Option = Send Text Message
		{
			// Send Text
			name: 'Send Text',
			action: 'Send text',
			description: 'Sends text immediately or queues it when a transient Automation Safety limit is active',
			value: 'send-text',
		},
		{
			name: 'Get Outbound Queue',
			action: 'Get outbound queue',
			description: 'Shows queued message count, estimated send times, and when the queue should be empty',
			value: 'outbound-queue',
		},
		{
			name: 'Clear Outbound Queue',
			action: 'Clear outbound queue',
			description: 'Immediately removes queued messages that have not been handed to WhatsApp',
			value: 'clear-outbound-queue',
		},

		// Option = Send Image
		{
			// Send Media
			name: 'Send Image',
			action: 'Send image',
			description: 'Sends an Image message',
			value: 'send-image',
		},

		// Option = Send Video
		{
			// Send Media
			name: 'Send Video',
			action: 'Send video',
			description: 'Send Video message',
			value: 'send-video',
		},

		// Option = Send Audio
		{
			// Send Narrated Audio
			name: 'Send Audio',
			action: 'Send audio',
			description: 'Send Audio message',
			value: 'send-audio',
		},

		// Option = Send Document
		{
			// Send Media
			name: 'Send Document',
			action: 'Send document',
			description: 'Send Video message',
			value: 'send-document',
		},

		// Option = Send Poll
		{
			// Send Poll
			name: 'Send Poll',
			action: 'Send poll',
			description: 'Sends a Poll with up to 12 options',
			value: 'send-poll',
		},

		// Option = Send Contact
		{
			name: 'Send Contact',
			action: 'Send contact',
			description: 'Sends a contact on WhatsApp',
			value: 'send-contact',
		},

		// Option = Send List
		{
			name: 'Send List',
			action: 'Send list',
			description: 'Sends an interactive list of options',
			value: 'send-list',
		},

		// Option = Send Buttons
		{
			name: 'Send Buttons',
			action: 'Send buttons',
			description: 'Sends a message with interactive buttons',
			value: 'send-buttons',
		},

		// Option = Send PIX
		{
			name: 'Send PIX',
			action: 'Send PIX',
			description: 'Sends a PIX payment button',
			value: 'send-pix',
		},

		// Option = Send Status
		{
			name: 'Send Status',
			action: 'Send status',
			description: 'Publish a Status/Stories',
			value: 'send-stories',
		},

		// Option = React Message
		{
			name: 'React Message',
			action: 'React message',
			description: 'Adds a reaction to a message',
			value: 'send-reaction',
		},
	],
	// Setting the "Send Text" option as default
	default: 'send-text',
};
