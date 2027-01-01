import { IExecuteFunctions, NodeOperationError } from 'n8n-workflow';
import { evolutionRequest } from '../evolutionRequest';

export async function storedMessageEvidence(ef: IExecuteFunctions) {
	const instance = ef.getNodeParameter('storedEvidenceInstance', 0, '') as string;
	const messageId = ef.getNodeParameter('storedEvidenceId', 0, '') as string;
	const operation = ef.getNode().parameters.operation;
	if (typeof instance !== 'string' || !instance.trim()) throw new NodeOperationError(ef.getNode(), 'Instance Name is required.');
	if (typeof messageId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(messageId)) throw new NodeOperationError(ef.getNode(), 'Enter a valid archived message ID.');
	if (operation !== 'get-message-evidence' && operation !== 'mark-stored-played') throw new NodeOperationError(ef.getNode(), 'Select a valid stored message operation.');
	if (operation === 'mark-stored-played' && ef.getNodeParameter('confirmPlayedReceipt', 0, false) !== true) throw new NodeOperationError(ef.getNode(), 'Confirm the played receipt before sending.');
	if (operation === 'mark-stored-played' && ef.getNode().retryOnFail === true) throw new NodeOperationError(ef.getNode(), 'Disable Retry On Fail before sending a played receipt.');
	const method = operation === 'get-message-evidence' ? 'getMessageEvidence' : 'markPlayed';
	const response = await evolutionRequest(ef, { method: 'POST', uri: `/baileys/messages/${method}/${encodeURIComponent(instance)}`, body: { messageId }, json: true }, false);
	return { json: { success: true, data: response } };
}
