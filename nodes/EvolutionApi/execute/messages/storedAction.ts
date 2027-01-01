import { IExecuteFunctions, NodeOperationError } from 'n8n-workflow';
import { evolutionRequest } from '../evolutionRequest';

export async function storedAction(ef: IExecuteFunctions) {
	const node = ef.getNode();
	const operation = node.parameters.operation;
	const instance = ef.getNodeParameter('storedActionInstance', 0, '') as string;
	const idValid = (id: string) => /^[A-Za-z0-9_-]{1,128}$/.test(id);
	if (typeof instance !== 'string' || !instance.trim()) throw new NodeOperationError(node, 'Instance Name is required.');
	if (node.retryOnFail === true) throw new NodeOperationError(node, 'Disable Retry On Fail before this action.');
	if (ef.getNodeParameter('storedActionConfirm', 0, false) !== true) throw new NodeOperationError(node, 'Confirm the action before sending.');
	let path: string;
	let body: Record<string, unknown>;
	if (operation === 'read-stored-messages') {
		const raw = ef.getNodeParameter('storedActionIds', 0, '') as string;
		const messageIds = typeof raw === 'string' ? raw.split(',').map(value => value.trim()) : [];
		if (messageIds.length < 1 || messageIds.length > 100 || new Set(messageIds).size !== messageIds.length || !messageIds.every(idValid)) throw new NodeOperationError(node, 'Enter 1 to 100 distinct archive message IDs.');
		body = { messageIds };
		if (ef.getNodeParameter('storedActionPerChat', 0, false) === true) body.perChat = true;
		path = 'readStoredMessages';
	} else if (operation === 'vote-stored-poll') {
		const messageId = ef.getNodeParameter('storedActionPollId', 0, '') as string;
		const raw = ef.getNodeParameter('storedActionOptions', 0, '[]');
		let options: unknown;
		try { options = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { throw new NodeOperationError(node, 'Selected options must be a JSON array.'); }
		if (typeof messageId !== 'string' || !idValid(messageId) || !Array.isArray(options) || options.length > 12 || !options.every(option => typeof option === 'string' && option.length <= 100 && /\S/.test(option) && !/[\x00-\x1f\x7f]/.test(option)) || new Set(options).size !== options.length) throw new NodeOperationError(node, 'Enter a valid archive ID and up to 12 distinct option labels.');
		if (options.length === 0 && ef.getNodeParameter('storedActionConfirmClear', 0, false) !== true) throw new NodeOperationError(node, 'Confirm clearing the vote when no options are selected.');
		body = { messageId, selectedOptions: options }; path = 'pollVoteStored';
	} else throw new NodeOperationError(node, 'Select a valid stored action.');
	const response = await evolutionRequest(ef, { method: 'POST', uri: `/baileys/messages/${path}/${encodeURIComponent(instance)}`, body, json: true }, false);
	return { json: { success: true, data: response } };
}
