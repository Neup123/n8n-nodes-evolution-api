import { IExecuteFunctions, NodeOperationError } from 'n8n-workflow';
import { evolutionRequest } from '../evolutionRequest';

/** Local archive read only; never infer a payment, form answer, or delivery. */
export async function getInteractiveResponse(ef: IExecuteFunctions) {
	const instance = ef.getNodeParameter('interactiveInstanceName', 0, '') as string;
	const messageId = ef.getNodeParameter('interactiveMessageId', 0, '') as string;
	if (typeof instance !== 'string' || !instance.trim()) {
		throw new NodeOperationError(ef.getNode(), 'Instance Name is required.');
	}
	if (typeof messageId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(messageId)) {
		throw new NodeOperationError(ef.getNode(), 'Archived Message ID must be an Evolution archive ID.');
	}
	const response = await evolutionRequest(ef, {
		method: 'POST',
		uri: `/baileys/messages/getInteractiveResponse/${encodeURIComponent(instance)}`,
		body: { messageId },
		json: true,
	}, false);
	return { json: { success: true, data: response } };
}
