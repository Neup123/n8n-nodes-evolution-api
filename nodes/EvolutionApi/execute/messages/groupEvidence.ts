import { IExecuteFunctions, NodeOperationError } from 'n8n-workflow';
import { evolutionRequest } from '../evolutionRequest';

export async function groupEvidence(ef: IExecuteFunctions) {
	const instance = ef.getNodeParameter('groupEvidenceInstance', 0, '') as string;
	const operation = ef.getNode().parameters.operation;
	const validJid = (value: string) => value.length <= 100 && /^[0-9]+(?:-[0-9]+)?@g\.us$/.test(value);
	if (typeof instance !== 'string' || !instance.trim()) throw new NodeOperationError(ef.getNode(), 'Instance Name is required.');
	let uri: string;
	let body: Record<string, unknown>;
	if (operation === 'get-group-metadata-batch') {
		const raw = ef.getNodeParameter('groupEvidenceJids', 0, '') as string;
		const jids = typeof raw === 'string' ? raw.split(',').map(item => item.trim()) : [];
		if (jids.length < 1 || jids.length > 20 || new Set(jids).size !== jids.length || !jids.every(validJid)) throw new NodeOperationError(ef.getNode(), 'Enter 1 to 20 distinct full group JIDs.');
		uri = 'groups/groupMetadataBatch'; body = { jids };
	} else if (operation === 'get-community-subgroup-counts') {
		const parentJid = ef.getNodeParameter('groupEvidenceParent', 0, '') as string;
		if (typeof parentJid !== 'string' || !validJid(parentJid)) throw new NodeOperationError(ef.getNode(), 'Enter a full community JID.');
		uri = 'communities/communitySubgroupCounts'; body = { parentJid };
	} else throw new NodeOperationError(ef.getNode(), 'Select a valid group evidence operation.');
	const response = await evolutionRequest(ef, { method: 'POST', uri: `/baileys/${uri}/${encodeURIComponent(instance)}`, body, json: true }, false);
	return { json: { success: true, data: response } };
}
