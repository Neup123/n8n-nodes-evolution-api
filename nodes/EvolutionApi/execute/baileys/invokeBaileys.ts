import { IExecuteFunctions, IHttpRequestMethods, IRequestOptions, NodeOperationError } from 'n8n-workflow';

import { BAILEYS_METHOD_METADATA } from '../../properties/baileys.metadata';
import { baileysParameterFieldName, isStableExplicitField } from '../../properties/baileys.fields';
import { evolutionRequest } from '../evolutionRequest';

type MethodName = keyof typeof BAILEYS_METHOD_METADATA;

function isMissing(value: unknown) {
	return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

export function normalizeStringArray(value: unknown, minLength = 0): string[] {
	const values = Array.isArray(value) ? value.flat(Infinity) : [value];
	return values.flatMap((entry) => {
		if (typeof entry !== 'string') throw new TypeError('Expected an array of strings');
		const trimmed = entry.trim();
		if (!trimmed) {
			if (minLength > 0) throw new TypeError('String array item is too short');
			return [];
		}
		let parsed: unknown;
		try {
			parsed = JSON.parse(trimmed);
		} catch {
			// n8n's multiple-values control already creates the array. Accept a
			// bracket-wrapped single value as a convenience for existing workflows.
		}
		if (Array.isArray(parsed)) return normalizeStringArray(parsed, minLength);
		if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
			return normalizeStringArray(trimmed.slice(1, -1).split(',').map((item) => item.trim().replace(/^['"]|['"]$/g, '')), minLength);
		}
		if (trimmed.length < minLength) throw new TypeError('String array item is too short');
		return trimmed;
	});
}

function parseJsonParameter(ef: IExecuteFunctions, name: string, value: unknown) {
	if (typeof value !== 'string') return value;
	try {
		return JSON.parse(value);
	} catch (error) {
		throw new NodeOperationError(ef.getNode(), `${name} must be valid JSON: ${(error as Error).message}`);
	}
}

export async function executeBaileysMethod(ef: IExecuteFunctions) {
	const savedParameters = ef.getNode().parameters as Record<string, unknown>;
	const instanceName = ef.getNodeParameter('instanceName', 0, '') as string;
	const method = savedParameters.operation as MethodName;
	if (!method || !Object.prototype.hasOwnProperty.call(BAILEYS_METHOD_METADATA, method)) {
		throw new NodeOperationError(ef.getNode(), 'Select a valid Baileys operation and save the workflow before executing it.');
	}
	if (!instanceName.trim()) {
		throw new NodeOperationError(ef.getNode(), 'Instance Name is required.');
	}
	const definition = BAILEYS_METHOD_METADATA[method];
	const body: Record<string, unknown> = {};
	const live = ef.getNodeParameter('live', 0, false) === true;

	for (const parameter of definition.parameters) {
		const fieldName = baileysParameterFieldName(method, parameter.name);
		const schema = parameter.schema as { type?: string; items?: { type?: string; minLength?: number; required?: readonly string[]; properties?: Record<string, { type?: string }>; additionalProperties?: boolean }; enum?: readonly unknown[]; minItems?: number; uniqueItems?: boolean };
		const explicit = isStableExplicitField(fieldName);
		if (explicit && !Object.prototype.hasOwnProperty.call(savedParameters, fieldName)) continue;
		const value = ef.getNodeParameter(fieldName, 0, explicit ? undefined : schema.enum?.[0]);
		if (isMissing(value)) {
			if (parameter.required) {
				throw new NodeOperationError(ef.getNode(), `${parameter.name} is required for ${method}.`);
			}
			continue;
		}
		const normalized =
			schema.type === 'array' && schema.items?.type === 'string'
				? normalizeStringArray(value, schema.items?.minLength ?? 0)
				: schema.type === 'object' || schema.type === 'array' || !schema.type
				? parseJsonParameter(ef, parameter.name, value)
				: value;
		if ((schema.type === 'string' && typeof normalized !== 'string') ||
			(schema.type === 'array' && !Array.isArray(normalized)) ||
			(schema.type === 'object' && (typeof normalized !== 'object' || normalized === null || Array.isArray(normalized))) ||
			(schema.type === 'boolean' && typeof normalized !== 'boolean') ||
			(schema.type === 'number' && (typeof normalized !== 'number' || !Number.isFinite(normalized))) ||
			(schema.type === 'integer' && (typeof normalized !== 'number' || !Number.isSafeInteger(normalized)))) {
			throw new NodeOperationError(ef.getNode(), `${parameter.name} has an invalid type.`);
		}
		if (schema.enum && !schema.enum.includes(normalized)) {
			throw new NodeOperationError(ef.getNode(), `${parameter.name} has an unsupported value.`);
		}
		if (Array.isArray(normalized) && schema.items?.type === 'object' && normalized.some((item) => item === null || typeof item !== 'object' || Array.isArray(item))) {
			throw new NodeOperationError(ef.getNode(), `${parameter.name} requires object items.`);
		}
		if (Array.isArray(normalized) && schema.items?.type === 'object' && schema.items.required && normalized.some((item) => schema.items!.required!.some((key) => !Object.prototype.hasOwnProperty.call(item, key) || item[key] === undefined || item[key] === null))) {
			throw new NodeOperationError(ef.getNode(), `${parameter.name} has an object item missing a required field.`);
		}
		if (Array.isArray(normalized) && schema.items?.type === 'object' && schema.items.properties) {
			for (const item of normalized) {
				if (schema.items.additionalProperties === false && Object.keys(item).some((key) => !Object.prototype.hasOwnProperty.call(schema.items!.properties, key))) {
					throw new NodeOperationError(ef.getNode(), `${parameter.name} has an object item with an unsupported field.`);
				}
				for (const [key, property] of Object.entries(schema.items.properties)) {
					if (Object.prototype.hasOwnProperty.call(item, key) && ['string', 'boolean'].includes(property.type ?? '') && typeof item[key] !== property.type) {
						throw new NodeOperationError(ef.getNode(), `${parameter.name} has an object item with an invalid field type.`);
					}
				}
			}
		}
		if (Array.isArray(normalized) && schema.minItems !== undefined && normalized.length < schema.minItems) {
			throw new NodeOperationError(ef.getNode(), `${parameter.name} requires at least ${schema.minItems} item(s).`);
		}
		if (Array.isArray(normalized) && schema.items?.type === 'string' && schema.uniqueItems && new Set(normalized).size !== normalized.length) {
			throw new NodeOperationError(ef.getNode(), `${parameter.name} requires unique items.`);
		}
		// An empty new options object has no effect; omit it for older servers.
		if (explicit && normalized && typeof normalized === 'object' && !Array.isArray(normalized) && Object.keys(normalized).length === 0) continue;
		body[parameter.name] = normalized;
	}
	if (live) body.live = true;

	const requestOptions: IRequestOptions = {
		method: 'POST' as IHttpRequestMethods,
		uri: `/baileys/${definition.group}/${method}/${encodeURIComponent(instanceName)}`,
		body,
		json: true,
	};

	const response = await evolutionRequest(ef, requestOptions);
	return {
		json: {
			success: true,
			data: response,
		},
	};
}
