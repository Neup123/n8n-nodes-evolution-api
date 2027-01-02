import { IExecuteFunctions, NodeOperationError } from 'n8n-workflow';
import { evolutionRequest } from '../evolutionRequest';

export async function accountObservation(ef: IExecuteFunctions) {
	const instance = ef.getNodeParameter('accountObservationInstance', 0, '') as string;
	const operation = ef.getNode().parameters.operation;
	if (typeof instance !== 'string' || !instance.trim()) throw new NodeOperationError(ef.getNode(), 'Instance Name is required.');
	const methods: Record<string, string> = {
		'get-default-disappearing-mode': 'fetchDefaultDisappearingMode',
		'get-new-chat-thread-cap': 'fetchNewChatThreadCap',
	};
	const method = typeof operation === 'string' && Object.prototype.hasOwnProperty.call(methods, operation) ? methods[operation] : undefined;
	if (!method) throw new NodeOperationError(ef.getNode(), 'Select a valid account observation.');
	const response = await evolutionRequest(ef, { method: 'POST', uri: `/baileys/account/${method}/${encodeURIComponent(instance)}`, body: {}, json: true }, false);
	return { json: { success: true, data: response } };
}
