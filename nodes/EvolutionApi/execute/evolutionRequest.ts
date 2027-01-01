import { IExecuteFunctions, IRequestOptions } from 'n8n-workflow';

export async function evolutionRequest(ef: IExecuteFunctions, options: IRequestOptions, allowLive = true) {
	const credentials = await ef.getCredentials('evolutionApi');
	const serverUrl = credentials['server-url'];
	const apiKey = credentials.apikey;
	const archiveApiKey = credentials.archiveApiKey;
	const live = allowLive && ef.getNodeParameter('live', 0, false) === true;
	const query = { ...(options.qs || {}) };
	if (!allowLive) delete query.live;
	let body = options.body;
	if (!allowLive && body != null) {
		if (typeof body !== 'object' || Array.isArray(body) || ![Object.prototype, null].includes(Object.getPrototypeOf(body))) {
			throw new Error('Local-only requests require a plain object body');
		}
		body = { ...body };
		delete body.live;
	}

	const requestOptions: IRequestOptions = {
		...options,
		body,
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
