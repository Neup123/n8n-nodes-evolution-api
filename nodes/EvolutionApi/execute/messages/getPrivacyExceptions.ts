import { IExecuteFunctions, NodeOperationError } from 'n8n-workflow';
import { evolutionRequest } from '../evolutionRequest';

export async function getPrivacyExceptions(ef: IExecuteFunctions) {
	const instance = ef.getNodeParameter('privacyExceptionsInstanceName', 0, '') as string;
	const category = ef.getNodeParameter('privacyExceptionsCategory', 0, 'last') as string;
	if (typeof instance !== 'string' || !instance.trim()) throw new NodeOperationError(ef.getNode(), 'Instance Name is required.');
	if (!['last', 'profile', 'status', 'groupadd'].includes(category)) throw new NodeOperationError(ef.getNode(), 'Select a valid privacy category.');
	const response = await evolutionRequest(ef, {
		method: 'POST', uri: `/baileys/account/fetchPrivacyExceptions/${encodeURIComponent(instance)}`,
		body: { category }, json: true,
	}, false);
	return { json: { success: true, data: response } };
}
