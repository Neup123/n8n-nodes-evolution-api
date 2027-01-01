import { IExecuteFunctions, IRequestOptions } from 'n8n-workflow';

export async function evolutionRequest(ef: IExecuteFunctions, options: IRequestOptions, allowLive = true) {
	const credentials = await ef.getCredentials('evolutionApi');
	const serverUrl = credentials['server-url'];
	const apiKey = credentials.apikey;
	const archiveApiKey = credentials.archiveApiKey;
	const live = allowLive && ef.getNodeParameter('live', 0, false) === true;
	const query = { ...(options.qs || {}) };
	if (!allowLive) delete query.live;

	const requestOptions: IRequestOptions = {
		...options,
		headers: {
			apikey: apiKey,
			...(archiveApiKey ? { 'x-archive-key': archiveApiKey } : {}),
			...(options.headers || {}),
		},
		uri: `${serverUrl}${options.uri}`,
		qs: live ? { ...query, live: true } : allowLive ? options.qs : query,
	};

	return await ef.helpers.request(requestOptions);
}
