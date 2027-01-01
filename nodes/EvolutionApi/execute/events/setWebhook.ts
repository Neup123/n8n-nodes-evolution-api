import {
	IExecuteFunctions,
	IRequestOptions,
	IHttpRequestMethods,
	NodeOperationError,
} from 'n8n-workflow';
import { evolutionRequest } from '../evolutionRequest';

export async function setWebhook(ef: IExecuteFunctions) {
	try {
		const instanceName = ef.getNodeParameter('instanceName', 0);
		const resourceForWebhook = ef.getNodeParameter('resourceForWebhook', 0);

		let options: IRequestOptions;

		if (resourceForWebhook === 'setWebhook') {
			const enabled = ef.getNodeParameter('enabled', 0);
			const webhookUrl = ef.getNodeParameter('webhookUrl', 0) || 'vazio';
			const webhookByEvents = ef.getNodeParameter('webhookByEvents', 0);
			const webhookBase64 = ef.getNodeParameter('webhookBase64', 0);
			const webhookEvents = ef.getNodeParameter('webhookEvents', 0) || [];
			if (enabled === true && (!Array.isArray(webhookEvents) || webhookEvents.length === 0)) throw new NodeOperationError(ef.getNode(), 'Select at least one event before enabling this integration.');
			if (enabled === true && Array.isArray(webhookEvents) && webhookEvents.includes('GROUP_UPDATE')) {
				throw new NodeOperationError(ef.getNode(), 'GROUP_UPDATE is not supported by the draft API. Select GROUPS_UPDATE explicitly and save the workflow.');
			}

			const body = {
				webhook: {
					enabled: enabled,
					url: webhookUrl,
					webhookByEvents,
					webhookBase64,
					events: enabled === false ? [] : webhookEvents,
				},
			};

			options = {
				method: 'POST' as IHttpRequestMethods,
				uri: `/webhook/set/${instanceName}`,
				body,
				json: true,
			};
		} else if (resourceForWebhook === 'findWebhook') {
			options = {
				method: 'GET' as IHttpRequestMethods,
				uri: `/webhook/find/${instanceName}`,
				json: true,
			};
		} else {
			const errorData = {
				success: false,
				error: {
					message: 'Unrecognized webhook operation',
					details: 'The requested operation is not valid for the webhook resource',
					code: 'INVALID_OPERATION',
					timestamp: new Date().toISOString(),
				},
			};
			throw new NodeOperationError(ef.getNode(), errorData.error.message, {
				message: errorData.error.message,
				description: errorData.error.details,
			});
		}

		const response = await evolutionRequest(ef, options);
		return {
			json: {
				success: true,
				data: response,
			},
		};
	} catch (error) {
		if (error instanceof NodeOperationError && (error.message.startsWith('GROUP_UPDATE') || error.message.startsWith('Select at least one event')) && !ef.continueOnFail()) throw error;
		const errorData = {
			success: false,
			error: {
				message: error.message.includes('Could not get parameter')
					? 'Invalid or missing parameters'
					: 'Error configuring webhook',
				details: error.message.includes('Could not get parameter')
					? 'Verify that all required fields were completed correctly'
					: error.message,
				code: error.code || 'UNKNOWN_ERROR',
				timestamp: new Date().toISOString(),
			},
		};

		if (!ef.continueOnFail()) {
			throw new NodeOperationError(ef.getNode(), error.message, {
				message: errorData.error.message,
				description: errorData.error.details,
			});
		}

		return {
			json: errorData,
			error: errorData,
		};
	}
}
