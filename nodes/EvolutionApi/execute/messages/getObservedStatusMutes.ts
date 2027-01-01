import { IExecuteFunctions, NodeOperationError } from 'n8n-workflow';
import { evolutionRequest } from '../evolutionRequest';

/** Current-process observations only: missing entries are unknown, not unmuted. */
export async function getObservedStatusMutes(ef: IExecuteFunctions) {
	const instance = ef.getNodeParameter('statusMutesInstanceName', 0, '') as string;
	if (typeof instance !== 'string' || !instance.trim()) {
		throw new NodeOperationError(ef.getNode(), 'Instance Name is required.');
	}
	const response = await evolutionRequest(ef, {
		method: 'POST',
		uri: `/baileys/account/getObservedStatusMutes/${encodeURIComponent(instance)}`,
		body: {},
		json: true,
	}, false);
	return { json: { success: true, data: response } };
}
